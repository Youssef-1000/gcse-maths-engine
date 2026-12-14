// Verify the public attribution page and identify the published data sources.
const source = 'https://www.1stclassmaths.com/topic-frequencies'
const response = await fetch(source, { signal: AbortSignal.timeout(25000) })
if (!response.ok) throw Error('Frequency source returned HTTP ' + response.status)
const html = await response.text()
const links = [...new Set(Array.from(html.matchAll(/(?:href|src)="(https:[^"]+)"/gi), m=>m[1]))]
const visible = html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')
const report = (label:string, message:string) => console.log('::notice::'+label+' '+message.slice(0,2300).replaceAll('%','%25'))
report('Page', visible.slice(0,1000)+' '+visible.slice(-500))
report('Sources',links.filter(x=>/frequenc|statics.*pdf|\.pdf|\.xlsx|terms|copyright|wixstatic.com\/html|docs.google|sheets|usage/i.test(x)).join(' '))
report('Page elements', [...html.matchAll(/(?:<iframe|<img )[^>]+>/gi)].map(m=>m[0].match(/(?:alt|title)="([^"]+)"/)?.[1] || m[0].slice(0,80)).join(' '))
