import { setTimeout as delay } from 'node:timers/promises'
import { genieIndex, pmtIndex } from '../src/model-answers.ts'

// Check link metadata only. No exam materials are downloaded or stored.
async function index(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(25000) })
  if (!response.ok) throw Error(`HTTP ${response.status} at ${url}`)
  const html = await response.text()
  const links = new Set<string>()
  for (const match of html.matchAll(/href\s*=\s*["']([^"'#]+)["']/gi)) {
    const href = new URL(match[1].replaceAll('&amp;', '&'), response.url)
    if (href.protocol === 'https:') links.add(href.href)
  }
  return links
}

const genie = await index(genieIndex)
const reports:string[]=[]
for(const url of await index(pmtIndex)) {
 if(!url.startsWith(pmtIndex)||!url.match(/\/edexcel-paper-[123]\/$/))continue
 const links=[...await index(url)].filter(l=>/\/(MS|QP)\//.test(l)&&/201[789]|202[0-5]/.test(l))
 const label = (l:string)=>decodeURIComponent(l).split('/Past-Papers/').at(-1)!.replace(/^Edexcel\/Paper-(..)\/(MS|QP)\/(June|November) 20(\d\d) \2.pdf$/,'$1$2$3$4').replace('November','N').replace('June','J')
 reports.push(links.map(label).join(' '))
 console.log('::notice::'+links[0].replaceAll('%','%25')+' '+links.length+' '+reports.at(-1))
}
console.log('::notice::Genie '+[...genie].filter(x=>/ans\.pdf$/i.test(x)&&/nov|2017/.test(x)).map(x=>x.split('/').at(-1)).join(' '))
