import { useEffect, useRef } from 'preact/hooks'
import { paint } from './scenes'

export type Phase = 'ready' | 'miss' | 'hit' | 'enter' | 'fall' | 'win'

// The canvas contains no text that a player needs to read.
export function Arena({ grade, motion, last, won, lost, phase }: {
  grade: number; motion: boolean; last: boolean; won: boolean; lost: boolean; phase: Phase
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const clock = useRef(0)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return
    let frame = 0, lastDraw = 0, width = 0, height = 0
    let x = 0, y = 0, tx = 0, ty = 0
    const start = performance.now()
    const playing = motion
    function draw(now: number) {
      if (playing && !document.hidden) frame = requestAnimationFrame(draw)
      if (lastDraw && now - lastDraw < (lost ? 80 : 32)) return
      const dt = lastDraw ? Math.min(80, now - lastDraw) : 0
      lastDraw = now
      if (motion) clock.current += dt * (lost ? 0.00023 : last ? 0.00121 : 0.001)
      x += (tx - x) * .075
      y += (ty - y) * .075
      const collapse = won ? phase === 'win' && motion ? Math.min(1, (now - start) / 2100) : 1 : 0
      paint(ctx!, grade, width, height, clock.current, motion ? x : 0, motion ? y : 0, collapse)
    }
    function resize() {
      cancelAnimationFrame(frame)
      width = Math.max(1, canvas.clientWidth)
      height = Math.max(1, canvas.clientHeight)
      const scale = Math.min(1.7, devicePixelRatio, Math.sqrt(2300000 / (width * height)))
      canvas.width = Math.ceil(width * scale)
      canvas.height = Math.ceil(height * scale)
      ctx!.setTransform(scale, 0, 0, scale, 0, 0)
      lastDraw = 0
      draw(performance.now())
    }
    function move(e: PointerEvent) {
      tx = e.clientX / width * 2 - 1
      ty = e.clientY / height * 2 - 1
    }
    function visible() {
      cancelAnimationFrame(frame)
      if (!document.hidden) resize()
    }
    resize()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', visible)
    if (motion) window.addEventListener('pointermove', move, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visible)
      window.removeEventListener('pointermove', move)
    }
  }, [grade, motion, last, won, lost, phase === 'win'])
  return <canvas aria-hidden="true" class="g-arena" ref={ref} />
}
