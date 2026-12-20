// Only public link metadata. Keep educational content on the provider's site.
export function spicyLinks(html: string) {
  const links = []
  for (const match of html.matchAll(/<a\b([^>]*?\bhref="([^"]+)"[^>]*)>([\s\S]*?)<\/a>/gi)) {
    const url = match[2].replaceAll('&amp;', '&')
    if (!/^https:\/\/(?:www\.1stclassmaths\.com|[a-z]+\.wixstatic\.com|youtu\.be|www\.youtube\.com)\//i.test(url)) continue
    const label = match[3].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
    if (/\.pdf|youtu|spic|question|solution|video/i.test(url+' '+label) || /^#?\d+$/.test(label)) {
      links.push({label: label.slice(0,45), url})
    }
  }
  return links
}
