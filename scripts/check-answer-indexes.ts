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
const reports = new Map<string, string[]>()
for (const url of directories.filter(url=> /\/(aqa|ocr|edexcel-igcse-[ab])-paper-\d\/$/.test(url) && url.startsWith(pmt))) {
  const links = await index(url)
  const group = url.split('/').at(-2)!.split('-paper-')[0]
  if(!reports.has(group))reports.set(group,[])
  const items=reports.get(group)!
  const relevant=links.filter(x=> /\/MA\/|model.answers|solution|worked/i.test(x))
  const june=links.map(x=>decodeURIComponent(x)).filter(x=>x.includes('/June ') && /201[89]|202[2-5]/.test(x))
  const files=june.map(x=>x.split('/Past-Papers/').at(-1)!)
  items.push(url.split('/').at(-2)!+' '+relevant.length+' answers '+(relevant[0]||'-')+' '+files.map(f=>f.replace(/^.*?Paper-/,'').replace(/\/(\w+)\/June 20(\d\d)(.*?) \1.pdf/,'-$1$2$3')).join(' '))
}
for (const [k,values] of reports) console.log('::notice::'+k+' '+values.join(' | ').replaceAll('%','%25'))
const links=await index('https://old.mathsgenie.co.uk/papers.php')
console.log('::notice::Genie '+links.filter(x=>/ans\.pdf/i.test(x)&&!/nov|jan|2020|2021/i.test(x)).map(x=>x.replace('https://old-asset.mathsgenie.co.uk/papers/','')).join(' '))
