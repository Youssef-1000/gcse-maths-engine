import { sign } from 'node:crypto'

const tokenUrl = 'https://oauth2.googleapis.com/token'
const metrics = ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagementRate', 'userEngagementDuration']
const sections = new Map([
  ['', 'Home'], ['dashboard', 'Dashboard'], ['scroll-revision', 'Scroll Revision'],
  ['scroll-revision/formula-recall', 'Formula Recall'], ['scroll-revision/plan', 'Revision plan'],
  ['topics', 'Topics'], ['daily-warm-up', 'Daily warm-up'], ['past-papers', 'Past papers'],
  ['gauntlet', 'Grade 9 Gauntlet'], ['connections', 'Maths Connections'],
  ['equation-forge', 'Equation Forge'], ['recommended-websites', 'Recommended websites'],
  ['grade-boundaries', 'Grade boundaries'],
])

type Report = {
  metadata?: { timeZone?: string; subjectToThresholding?: boolean }
  rows?: { dimensionValues?: { value: string }[]; metricValues: { value: string }[] }[]
  rowCount?: number
}

// Only fixed destinations and status codes. A fetch error can include the webhook URL.
async function post(service: string, url: string, body: string | URLSearchParams, token?: string) {
  const response = await fetch(url, {
    method: 'POST', body, redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: {
      ...(typeof body === 'string' && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: 'Bearer ' + token }),
    },
  }).catch(() => { throw Error(service + ' connection failed') })
  if (!response.ok) throw Error(service + ' returned HTTP ' + response.status)
  return response
}

async function accessToken(json: string) {
  let assertion: string
  try {
    const account = JSON.parse(json)
    if (account.type !== 'service_account' || !account.client_email) throw Error()
    const now = Math.floor(Date.now() / 1000)
    const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')
    const data = encode({ alg: 'RS256', typ: 'JWT' }) + '.' + encode({
      iss: account.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: tokenUrl, iat: now, exp: now + 3600,
    })
    assertion = data + '.' + sign('RSA-SHA256', Buffer.from(data), account.private_key).toString('base64url')
  } catch {
    throw Error('Check GA4_SERVICE_ACCOUNT_JSON')
  }
  const response = await post('Google OAuth', tokenUrl, new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion,
  }))
  const { access_token } = await response.json()
  if (!access_token) throw Error('Google did not issue an access token')
  return access_token as string
}

const count = (n: number) => Math.round(n).toLocaleString('en-GB')
const signed = (n: number) => (n > 0 ? '+' : '') + n
function leaders(report: Report, pages: boolean) {
  const totals = new Map<string, number>()
  for (const row of report.rows ?? []) {
    const key = row.dimensionValues![0].value
    const path = key.replace(/^\/+|\/+$/g, '')
    // Keep arbitrary page paths and query strings out of Discord.
    const label = pages
      ? sections.get(path) ?? (path.startsWith('topics/') ? 'Topics' : 'Other pages')
      : /^[A-Za-z -]{1,40}$/.test(key) ? key : 'Other'
    totals.set(label, (totals.get(label) ?? 0) + Number(row.metricValues[0].value))
  }
  return [...totals].sort((a,b) => b[1] - a[1]).slice(0,3)
    .map(([name, value]) => name + ' · ' + count(value)).join('\n') || 'No data'
}

export function message(day: string, current: Report, previous: Report, pages: Report, channels: Report) {
  const fields: { name: string; value: string; inline: boolean }[] = []
  const add = (name: string, value: string) => fields.push({ name, value, inline: true })
  const values = (report: Report) => report.rows?.[0]?.metricValues.map(m => Number(m.value))
  const now = values(current)
  const prior = values(previous)
  let description = 'GA4 returned no data for the site. Check tracking and processing before assuming zero traffic.'
  if (now) {
    description = 'Changes compare with the same weekday last week. Figures may still update.'
    const labels = ['Active users', 'New users', 'Sessions', 'Page views']
    labels.forEach((label, i) => {
      const delta = prior?.[i] ? ' (' + signed(Math.round(100 * (now[i] / prior[i] - 1))) + '%)' : ''
      add(label, count(now[i]) + delta)
    })
    const points = prior?.[2] ? ' (' + signed(Math.round(1000 * (now[4] - prior[4])) / 10) + ' pp)' : ''
    add('Engagement rate', now[2] ? (100 * now[4]).toFixed(1) + '%' + points : '—')
    add('Engaged time per active user', now[0] ? count(now[5] / now[0]) + ' sec' : '—')
    add('Top sections by views', leaders(pages, true))
    add('Channels by sessions', leaders(channels, false))
  }
  if ([current, previous, pages, channels].some(r => r.metadata?.subjectToThresholding))
    description += ' GA4 privacy thresholds may hide some data.'
  return { allowed_mentions: { parse: [] }, embeds: [{
    title: 'SpawnPoint Maths · ' + day, description, fields, color: 0x008978,
    footer: { text: 'Google Analytics 4 · ' + current.metadata?.timeZone },
  }] }
}

export async function deliver(env: NodeJS.ProcessEnv) {
  const property = env.GA4_PROPERTY_ID?.trim()
  const webhook = env.DISCORD_WEBHOOK_URL?.trim()
  if (!property || !/^\d+$/.test(property)) throw Error('Set a numeric GA4_PROPERTY_ID')
  if (!webhook || !/^https:\/\/discord\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_.-]+$/.test(webhook))
    throw Error('Check DISCORD_WEBHOOK_URL')
  const token = await accessToken(env.GA4_SERVICE_ACCOUNT_JSON ?? '')
  async function query(date: string, names: string[], dimension?: string): Promise<Report> {
    const url = 'https://analyticsdata.googleapis.com/v1beta/properties/' + property + ':runReport'
    const response = await post('Analytics Data API', url, JSON.stringify({
      dateRanges: [{ startDate: date, endDate: date }],
      metrics: names.map(name => ({ name })),
      dimensions: dimension ? [{ name: dimension }] : [],
      dimensionFilter: { filter: { fieldName: 'hostName', inListFilter: {
        values: ['spawnpointmaths.com', 'www.spawnpointmaths.com'], caseSensitive: false,
      } } },
      limit: '250000',
    }), token)
    const report: Report = await response.json()
    if ((report.rowCount ?? 0) > (report.rows?.length ?? 0)) throw Error('Incomplete GA4 report')
    return report
  }
  const current = await query('yesterday', metrics)
  const timeZone = current.metadata?.timeZone
  if (!timeZone) throw Error('Missing GA4 timezone')
  const today = new Date().toLocaleDateString('sv-SE', { timeZone })
  const ago = (days: number) => new Date(Date.parse(today) - days * 86400000).toISOString().slice(0, 10)
  const previous = await query(ago(8), metrics)
  const pages = await query(ago(1), ['screenPageViews'], 'pagePath')
  const channels = await query(ago(1), ['sessions'], 'sessionDefaultChannelGroup')
  await post('Discord', webhook + '?wait=true', JSON.stringify(message(ago(1), current, previous, pages, channels)))
}

if (import.meta.main) {
  deliver(process.env).catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
