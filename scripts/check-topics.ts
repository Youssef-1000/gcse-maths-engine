// Only inspect directory labels and links. Educational material stays on Maths Genie.
const root = 'https://old-asset.mathsgenie.co.uk/resources/'

function label(cell: string) {
  return cell.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ').trim()
}

export function checkTopics(html: string, report: (pass: boolean, text: string) => void) {
  const lists = new Map<string, string[]>()
  for (const [row] of html.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
    const cells = Array.from(row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi), m => m[1])
    const files = Array.from(row.matchAll(/href\s*=\s*["']([^"']+\.pdf)["']/gi), m => m[1])
    if (!files.length) continue
    const code = label(cells[0])
    const grade = code.slice(0,1)
    const name = label(cells[1])
    if (!lists.has(grade)) lists.set(grade, [])
    const paths = files.filter(path => !path.endsWith('-ws.pdf')).map(url => url.replace(root, '').replace(/\.pdf$/, ''))
    const titles = paths.length === 2 ? '' : cells.map(label).join(' / ')
    lists.get(grade)!.push([code, name, ...paths, titles].join(' | '))
  }
  for (const [key, entries] of lists) {
    report(true, `Grade ${key} (${entries.length} entries) ${entries.join(' ;; ')}`)
  }
  if (lists.size !== 8 || !html.match(/Grade\s+8\/9/i)) throw Error('Review Maths Genie grade headings')
}
