import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateKeyPairSync } from 'node:crypto'
import { deliver, message } from '../scripts/daily-report.ts'

const row = (values: number[], name = '') => ({
  metricValues: values.map(n => ({ value: String(n) })), dimensionValues: [{ value: name }],
})
const current = { rows: [row([100, 32, 140, 250, 0.72, 9000])], metadata: { timeZone: 'Europe/London' } }

test('analytics compares the same weekday and groups private paths without sharing them', () => {
  const previous = { rows: [row([80, 0, 100, 210, 0.68, 7000])] }
  const pages = { rows: [row([3], '/topics/a/'), row([4], '/topics/b'), row([9], '/secret')] }
  const report = message('2026-03-29', current, previous, pages, { rows: [row([25], 'Direct')] })
  const text = JSON.stringify(report)
  assert.match(text, /100 \(\+25%\)/)
  assert.match(text, /72.0% \(\+4 pp\)/)
  assert.match(text, /90 sec/)
  assert.match(text, /Topics · 7/)
  assert.match(text, /Direct · 25/)
  assert.doesNotMatch(text, /secret|Infinity|NaN/)
  assert.deepEqual(report.allowed_mentions.parse, [])
  assert.match(message('2026-03-29', {}, {}, {}, {}).embeds[0].description, /no data/)
})

test('daily workflow requests read-only access and sends only aggregate data to Discord', async t => {
  const privateKey = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey
  const env = {
    GA4_PROPERTY_ID: '123',
    GA4_SERVICE_ACCOUNT_JSON: JSON.stringify({
      type: 'service_account', client_email: 'mock@example.com',
      private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }),
    }),
    DISCORD_WEBHOOK_URL: 'https://discord.com/api/webhooks/123/mock',
  }
  const calls: string[] = []
  let reject = false
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push(url)
    if (url === 'https://oauth2.googleapis.com/token') {
      const jwt = (init.body as URLSearchParams).get('assertion')!
      const claims = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString())
      assert.equal(claims.scope, 'https://www.googleapis.com/auth/analytics.readonly')
      return Response.json({ access_token: 'mock-token' })
    }
    const body = JSON.parse(String(init.body))
    if (url.startsWith('https://analyticsdata.googleapis.com/')) {
      assert.equal(body.dimensionFilter.filter.fieldName, 'hostName')
      return Response.json(current)
    }
    assert.equal(url, env.DISCORD_WEBHOOK_URL + '?wait=true')
    assert.doesNotMatch(JSON.stringify(init.headers), /mock-token/)
    assert.match(body.embeds[0].title, /SpawnPoint Maths/)
    if (reject) throw Error(url)
    return Response.json({})
  })
  await deliver(env)
  assert.equal(calls.length, 6)
  reject = true
  await assert.rejects(deliver(env), { message: 'Discord connection failed' })
  await assert.rejects(deliver({ ...env, DISCORD_WEBHOOK_URL: 'https://example.com' }), /DISCORD_WEBHOOK_URL/)
})
