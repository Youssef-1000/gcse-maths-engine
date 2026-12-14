const source = 'https://www.1stclassmaths.com/topic-frequencies'
const response = await fetch(source, { signal: AbortSignal.timeout(25000) })
if (!response.ok) throw Error('Frequency source returned HTTP ' + response.status)
const html = await response.text()
if (!html.includes('Topic Appearance') || !html.includes('copyrightnotice')) throw Error('Review frequency reference')
const rights = await fetch('https://www.1stclassmaths.com/copyrightnotice')
const notice = (await rights.text()).replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ')
console.log('::notice::Usage terms '+notice.slice(0,3650).replaceAll('%','%25'))
