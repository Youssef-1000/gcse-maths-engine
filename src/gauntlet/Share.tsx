import { useState } from 'preact/hooks'
import { Copy, Download, Link, Share2, Smartphone } from 'lucide-preact'
import { paint } from './scenes'
import { challengeNumber, duration, elapsed, gameURL, lives, pattern, reached, shareText, title, worlds, type Run } from './run'

async function imageCard(run: Run, date: string, streak: number, story: boolean) {
  const canvas = document.createElement('canvas')
  const h = story ? 1920 : 1080
  canvas.width = 1080
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  await document.fonts.ready
  const grade = reached(run)
  // Compose the scene between the title and score, especially the black
  // hole and planets that otherwise sit behind the heading in portrait.
  const artTop = story ? 352 : 140
  const artHeight = story ? h - artTop : 660
  ctx.fillStyle = '#07152b'
  ctx.fillRect(0, 0, 1080, h)
  ctx.save()
  ctx.translate(0, artTop)
  paint(ctx, grade, 1080, artHeight, 5, 0, 0, 0)
  ctx.restore()
  const shade = ctx.createLinearGradient(0, artTop, 0, artTop + artHeight)
  shade.addColorStop(0, '#07152b')
  shade.addColorStop(.17, '#07152b08')
  shade.addColorStop(.41, '#07152b03')
  shade.addColorStop(1, '#07152b')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, 1080, h)
  ctx.textAlign = 'center'
  function text(s: string, y: number, size: number, weight = 750, color = '#fff') {
    ctx.fillStyle = color
    ctx.font = weight + ' ' + size + 'px "DM Sans", sans-serif'
    ctx.fillText(s, 540, y, 960)
  }
  const header = story ? 205 : 63
  ctx.shadowColor = '#040e23c9'
  ctx.shadowBlur = 12
  text('SPAWNPOINT MATHS    /    DAILY #' + challengeNumber(date), header, 33, 780, '#baffec')
  ctx.save()
  ctx.translate(540, header + 106)
  ctx.transform(1, 0, -.12, 1, 0, 0)
  ctx.font = '1000 94px "DM Sans", sans-serif'
  ctx.letterSpacing = '-3px'
  const left = 'GRADE 9 '
  const right = 'GAUNTLET'
  ctx.textAlign = 'left'
  const start = -(ctx.measureText(left).width + ctx.measureText(right).width) / 2
  ctx.fillStyle = '#ffda66'
  ctx.fillText(left, start, 0)
  ctx.fillStyle = '#ffffff'
  ctx.fillText(right, start + ctx.measureText(left).width, 0)
  ctx.restore()
  text(worlds[grade - 1], header + 164, 40)
  const top = story ? 1030 : 502
  ctx.shadowBlur = 0
  ctx.fillStyle = '#091932f5'
  ctx.beginPath()
  ctx.roundRect(54, top, 972, 398, 48)
  ctx.fill()
  ctx.strokeStyle = '#9bceff57'
  ctx.lineWidth = 3
  ctx.stroke()
  text(title(run), top + 94, 72, 870, '#ffdc87')
  const colours: Record<string, string> = { '🟩': '#51e1a6', '🟨': '#f5dc57', '🟧': '#ff953e', '🟥': '#ff586c', '⬛': '#35405d' }
  pattern(run).forEach((p, i) => {
    ctx.fillStyle = colours[p]
    ctx.beginPath()
    const x = 145 + i * 89
    ctx.roundRect(x, top + 132, 78, 78, 14)
    ctx.fill()
    ctx.fillStyle = p === '⬛' ? '#b7c8dc' : '#08152a'
    ctx.font = '850 42px "DM Sans", sans-serif'
    ctx.fillText(String(i + 1), x + 39, top + 186)
  })
  text(run.cleared + '/9 completed    ·    ' + lives(run) + (lives(run) === 1 ? ' life left' : ' lives left'), top + 292, 45)
  text(duration(elapsed(run)) + '    ·    ' + streak + '-day streak', top + 352, 36, 640, '#a0f4e3')
  const footer = top + (story ? 522 : 470)
  ctx.shadowBlur = 14
  ctx.shadowColor = '#040e23'
  text('Can you beat me?', footer, 43)
  text('spawnpointmaths.com/gauntlet', footer + 57, 34, 610, '#c6e8ff')
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw Error('Image export unavailable')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = 'grade-9-gauntlet-' + date + (story ? '-story' : '') + '.png'
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}

type Props = { date: string; run: Run; streak: number }
export function Share({ date, run, streak }: Props) {
  const result = shareText(date, run, streak)
  const [notice, setNotice] = useState('')
  const [manual, setManual] = useState('')
  const [busy, setBusy] = useState(false)
  async function copy(text: string) {
    setManual('')
    try {
      await navigator.clipboard.writeText(text)
      setNotice(text === result ? 'Result copied' : 'Challenge link copied')
    } catch {
      setNotice('Select and copy the text below.')
      setManual(text)
    }
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text: result })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    await copy(result)
  }
  async function download(story: boolean) {
    setBusy(true)
    setManual('')
    try {
      await imageCard(run, date, streak, story)
      setNotice(story ? 'Story image ready · 1080 × 1920' : 'Square image ready · 1080 × 1080')
    } catch { setNotice('Couldn’t save the image. Try copying your result.') }
    finally { setBusy(false) }
  }
  return (
    <div class="g-share">
      <button class="g-primary" onClick={share}><Share2 size={18} /> Share results</button>
      <button class="g-secondary" onClick={() => copy(result)}><Copy size={17} /> Copy results</button>
      <button class="g-secondary" onClick={() => copy(gameURL)}><Link size={17} /> Challenge a friend</button>
      <button class="g-secondary" disabled={busy} onClick={() => download(false)}><Download size={17} /> Save image</button>
      <button class="g-secondary" disabled={busy} onClick={() => download(true)}><Smartphone size={17} /> Instagram Story</button>
      <span role="status">{notice}</span>
      {manual && <textarea aria-label="Copy manually" readOnly rows={7} onFocus={e => e.currentTarget.select()} value={manual} />}
    </div>
  )
}
