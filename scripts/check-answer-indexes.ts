// Check link metadata only. No exam materials are downloaded or stored.
async function index(url: string) {
  const response = await fetch(url, {signal: AbortSignal.timeout(25000)})
  if (!response.ok) throw Error(`HTTP ${response.status} at ${url}`)
  const html = await response.text()
  const links = new Set<string>()
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    const href = new URL(match[1].replaceAll('&amp;', '&'),response.url)
    if (href.protocol === 'https:') links.add(href.href)
  }
  return [...links]
}

const pmt = 'https://www.physicsandmathstutor.com/past-papers/gcse-maths/'

const directories = await index(pmt)
for(const section of ['aqa-paper-1','ocr-paper-4','edexcel-igcse-a-paper-1','edexcel-igcse-b-paper-1','papers.php']) {
  const url = section === 'papers.php' ? 'https://old.mathsgenie.co.uk/papers.php' : pmt + section + '/'
  if(section!=='papers.php' && !directories.includes(url)) throw Error('Missing index '+section)
  const links = await index(url)
  const files = links.filter(link => /\.pdf|\/download\//i.test(link))
  const samples = files.filter(link=> /202[45]|[0-9]ans\./i.test(link))
  console.log(`::notice::${section} – ${files.length} PDF links – ${(samples.length?samples:files).slice(0,10).join(' ').replaceAll('%','%25')}`)
}
