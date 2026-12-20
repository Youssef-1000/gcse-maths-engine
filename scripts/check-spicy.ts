// Only public link metadata. Keep educational content on the provider's site.
export async function checkSpicy(html: string, report: (ok:boolean, message:string)=>void) {
  const entries = [...html.matchAll(/<a\b[^>]*?\bhref="(https:\/\/(?:www\.1stclassmaths\.com\/_files\/ugd\/[a-z0-9_]+\.pdf|www\.youtube\.com\/watch\?v=[\w-]+))"[^>]*>/gi)]
  if (!entries.length) throw Error('Missing Spicy Questions links')
  for (let i=0; i<entries.length; i++){
    const link = entries[i]
    const url = link[1]
    const isQuestion = url.endsWith('.pdf')
    const before = html.slice(entries[i-1]?.index ?? 0,link.index)
    const markers = [...before.matchAll(/>\s*((?:Q(?:uestion)?\s*)?#?\d{1,3})\s*<|(?:alt|title)="([^"]*(?:question|spicy)[^"]{0,30})"/gi)]
      .map(m=>m[1] || m[2].slice(0,50)).slice(-4)
    const endpoint = isQuestion ? url : 'https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(url)
    try{
      const response = await fetch(endpoint,{method:isQuestion?'HEAD':'GET',signal:AbortSignal.timeout(10000)})
      let result = response.headers.get('content-type')
      if (!isQuestion && response.ok) result=(await response.json()).title
      report(response.ok, `Spicy ${i} ${markers.join(',')} | ${url} | ${response.status} ${result}`)
    }catch{report(false,'Spicy link unavailable '+url)}
    await new Promise(resolve=>setTimeout(resolve,250))
  }
}
