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
  // The provider repeats the same list in several layouts. Check every copy.
  const numbered = links.slice(first)
  if (numbered.length % (2 * spicyQuestions.length) !== 0)
    throw Error('Review Spicy Questions directory length (' + numbered.length + ' links)')
  const ratings = spicyQuestions.map(({number},index)=>{
    const i=first+index*2
    const row = html.slice(links[i-1].index,links[i+1].index)
    const icons=[...row.matchAll(/<img\b[^>]*>/gi)].map(([tag])=>tag.match(/alt="([^"]*)"/i)?.[1] || tag.match(/media\/([^/"]+)/i)?.[1]?.slice(0,16))
    const labels=[...row.matchAll(/>([^<>]{0,24})</g)].map(m=>m[1].trim()).filter(Boolean)
    return [number,icons,labels,(row.match(/<svg\b/gi)||[]).length,(row.match(/🌶/g)||[]).length,(row.match(/chill?i/gi)||[]).length]
  })
  for(let i=0;i<ratings.length;i+=10)console.log('::notice::Spicy difficulty labels '+JSON.stringify(ratings.slice(i,i+10)))
  const mismatches: string[] = []
  for (let offset = 0; offset < numbered.length; offset += 2) {
    const i = first + offset
    const item = spicyQuestions[(offset / 2) % spicyQuestions.length]
    const before = html.slice(links[i - 1]?.index ?? 0, links[i].index)
    const number = [...before.matchAll(/>\s*(?:Q(?:uestion)?\s*)?#?(\d{1,3})\s*</gi)].at(-1)?.[1]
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
