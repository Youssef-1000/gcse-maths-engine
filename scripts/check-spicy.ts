import { spicyQuestions } from '../src/spicy-questions.ts'

// Verify the number printed before each PDF and its adjacent video.
// Ignore unnumbered introductory links at the start of the directory.
export function checkSpicy(html: string) {
  const links = [
    ...html.matchAll(
      /<a\b[^>]*?\bhref="(https:\/\/(?:www\.1stclassmaths\.com\/_files\/ugd\/[a-z0-9_]+\.pdf|www\.youtube\.com\/watch\?v=[\w-]+))"[^>]*>/gi,
    ),
  ]
  const first = links.findIndex((m) => m[1] === spicyQuestions[0].question)
  if (first < 0) throw Error('Missing first numbered Spicy Question')
  const extra = links.slice(first + spicyQuestions.length * 2)
  if (extra.length) {
    const unexpected = extra.map((link, i) => {
      const before = html.slice(links[first + spicyQuestions.length * 2 + i - 1].index, link.index)
      const label = [...before.matchAll(/>\s*(?:Q(?:uestion)?\s*)?#?(\d{1,3})\s*</gi)].at(-1)?.[1]
      return [label, link[1]]
    })
    throw Error(
      'Review ' + extra.length + ' additional Spicy Questions links ' + JSON.stringify(unexpected),
    )
  }
  if (links.length - first < spicyQuestions.length * 2)
    throw Error(
      'Only ' +
        (links.length - first) +
        ' numbered links from ' +
        links.length +
        ' Spicy Questions links',
    )
  for (const [index, item] of spicyQuestions.entries()) {
    const i = first + 2 * index
    const before = html.slice(links[i - 1]?.index ?? 0, links[i].index)
    const number = [...before.matchAll(/>\s*(?:Q(?:uestion)?\s*)?#?(\d{1,3})\s*</gi)].at(-1)?.[1]
    if (
      Number(number) !== item.number ||
      links[i][1] !== item.question ||
      links[i + 1][1] !== item.solution
    )
      throw Error(
        'Check 1st Class Maths question and video pairing at ' +
          item.number +
          ' (directory number ' +
          number +
          ')',
      )
  }
}

export async function checkSpicyDestinations() {
  const errors: string[] = []
  for (const { number, question, solution } of spicyQuestions) {
    const pdf = await fetch(question, { method: 'HEAD', signal: AbortSignal.timeout(15000) })
    if (!pdf.ok || !pdf.headers.get('content-type')?.startsWith('application/pdf'))
      throw Error('Check Spicy Questions PDF ' + number)
    const video = await fetch(
      'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(solution),
      { signal: AbortSignal.timeout(15000) },
    )
    if (!video.ok) throw Error('Check Spicy Questions video ' + number + ' (HTTP ' + video.status + ')')
    const { title } = await video.json()
    const label = title.match(/Spicy Questions?\s*#?(\d+)\b/i)
    if (Number(label?.[1]) !== number) errors.push('Video ' + number + ' – ' + title)
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
  if (errors.length) throw Error(errors.join(', '))
}
