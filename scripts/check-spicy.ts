import { spicyQuestions } from '../src/spicy-questions.ts'

// The five image identifiers are ordered by the count of red peppers.
// These are checked against the public index only. No graphics are hosted.
export const ratingIcons = [
  '9f3fb0_29ba811645134714b262d362d06da89f~mv2.png',
  '9f3fb0_21d8cdb3a522451a96f48f48968dffd1~mv2.png',
  '9f3fb0_df79ba61810845ada5933dcddc008754~mv2.png',
  '9f3fb0_c05172193b0747a8930e51270ec53881~mv2.png',
  '9f3fb0_9e3be426eb7449089f6694f5cf02e95c~mv2.png',
]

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
  // The provider repeats the same list in several layouts. Check every copy.
  const numbered = links.slice(first)
  if (numbered.length % (2 * spicyQuestions.length) !== 0)
    throw Error('Review Spicy Questions directory length (' + numbered.length + ' links)')
  const mismatches: string[] = []
  for (let offset = 0; offset < numbered.length; offset += 2) {
    const i = first + offset
    const item = spicyQuestions[(offset / 2) % spicyQuestions.length]
    const before = html.slice(links[i - 1]?.index ?? 0, links[i].index)
    const number = [...before.matchAll(/>\s*(?:Q(?:uestion)?\s*)?#?(\d{1,3})\s*</gi)].at(-1)?.[1]
    if (offset < 2 * spicyQuestions.length) {
      const row = html.slice(links[i - 1]?.index ?? 0, links[i + 1].index)
      if (!row.includes(ratingIcons[item.chillies - 1]))
        mismatches.push('Check chilli rating for ' + item.number)
    }
    if (
      Number(number) !== item.number ||
      links[i][1] !== item.question ||
      links[i + 1][1] !== item.solution
    )
      mismatches.push(
        'Expected ' + item.number + ', found ' + number + ' ' + links[i][1] + ' ' + links[i + 1][1],
      )
  }
  if (mismatches.length)
    throw Error('Check Spicy Questions pairings. ' + mismatches.slice(0, 10).join(' / '))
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
