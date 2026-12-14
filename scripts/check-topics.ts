// Check the public directory only. Do not download or store educational material.
function label(cell: string) {
  return cell.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ').trim()
}

export function checkTopics(html: string, directory: string, report: (pass: boolean, text: string) => void) {
  const lists = new Map<string, string[]>()
  const links = Array.from(html.matchAll(/href\s*=\s*["']([^"']+\.pdf)["']/gi), m => m[1])
  const rows = Array.from(html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi))
  const headings = Array.from(html.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/gi), m => label(m[1]))
  const gradeMarkers = Array.from(html.matchAll(/(?:id|name)=["']([^"']*grade[^"']*|[1-9])["']/gi),m=>m[1])
  report(true, `Maths Genie – ${links.length} PDF links and ${rows.length} rows. Headings ${headings.join(' / ').slice(0,300)}. Grade anchors ${gradeMarkers.join(' ')}. Sample ${links.slice(0,4).join(' ')}`)
  let grade = ''
  for (const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>|<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/gi)) {
    const cells = Array.from(row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi), (m) => label(m[1]))
    const heading = label(row).match(/^grade\s*([1-9])/i)
    if (heading) grade = heading[1]
    const paths = Array.from(row.matchAll(/href\s*=\s*["']([^"']+\.pdf)["']/gi), (m) => new URL(m[1], directory))
    if (!paths.length) continue
    if (!lists.has(grade)) lists.set(grade, [])
    const name = cells.find(Boolean) ?? ''
    const urls = paths.map((url) => url.origin === new URL(directory).origin ? url.pathname : url.href)
    lists.get(grade)!.push([name, ...urls].join(' | '))
  }
  for (const [key, entries] of lists) {
    report(true, `Grade ${key} (${entries.length} entries)\n${entries.join(' ;; ')}`)
  }
  if (lists.size !== 9 || lists.has('')) throw Error('Review Maths Genie grade headings and booklet links')
}
