// Check link metadata only. No exam materials are downloaded or stored.
async function index(url: string) {
  const response = await fetch(url, {signal: AbortSignal.timeout(25000)})
  if (!response.ok) throw Error(`HTTP ${response.status} at ${url}`)
  const html = await response.text()
  const links = new Set<string>()
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    const href = new URL(match[1].replaceAll('&amp;', '&'),response.url)
    if (href.protocol === 'https:' && !href.search) links.add(href.href)
  }
  return [...links]
}

const pmt = 'https://www.physicsandmathstutor.com/past-papers/gcse-maths/'
const genie = 'https://old.mathsgenie.co.uk/gcse.php'
for (const url of [pmt,genie]) {
  const links = await index(url)
  const papers = links.filter(link => link.startsWith(pmt) || (link.includes('mathsgenie.co.uk') && /papers\.php/i.test(link)))
  console.log(`::notice::${url} – ${papers.join(' ')}`)
}
