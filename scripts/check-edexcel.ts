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

import { execFileSync } from 'node:child_process'
// A one-off independent classification review. Only proposed topic tags leave
// the runner, never documents, assessment text or answers.
const month = process.argv[2]
const pages = new Set<string>()
for (const url of await index(pmtIndex)) {
  if (url.startsWith(pmtIndex) && /\/edexcel-paper-[123]\/$/.test(url)) {
    for(const href of await index(url)) pages.add(href)
  }
}
const host='https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/Edexcel/Paper-'
for(const year of (month==='June' ? [2017,2018,2019,2022] : [2017,2018,2019,2020,2021,2022,2023,2024])){
  const report=[]
  for(const tier of ['F','H']){
    for(const number of [1,2,3]){
      const id=number+tier
      const url=host+id+'/QP/'+month+'%20'+year+'%20QP.pdf'
      if(!pages.has(url)){report.push(id+' unlisted');continue}
      try {
        const response=await fetch(url,{redirect:'error', signal:AbortSignal.timeout(30000)})
        if(response.status===429)process.exit(1)
        if(!response.ok||!response.headers.get('content-type')?.includes('pdf')) throw Error('unavailable')
        const input=Buffer.from(await response.arrayBuffer())
        const data=execFileSync('pdftotext',['-layout','-','-'], {input,timeout:15000})
        const code=data.toString().slice(0,3000).replaceAll(/\s/g,'').includes('1MA1/'+id)
        const tags=execFileSync('python3',['scripts/skill-review.py'],{input:data,timeout:5000}).toString().trim()
        report.push(id+(code?' ':'? ')+tags)
      } catch { report.push(id+' check') }
      await delay(600)
    }
  }
  console.log('::notice::'+month+year+' '+report.join(' | ').replaceAll('%','%25'))
}
