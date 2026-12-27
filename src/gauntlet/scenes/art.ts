// Design coordinates. The short edge stays large enough for detailed scenery
// in both portrait and landscape, independently of the canvas pixel ratio.
export type Pen = CanvasRenderingContext2D
export type Ink = string | CanvasGradient
export type View = { c: Pen; w: number; h: number; portrait: boolean; t: number; win: number; r: () => number }
export type Scene = {
  sky(v: View): void
  middle?(v: View, sky: HTMLCanvasElement): void
  land?(v: View): void
  composite?(v: View, image: HTMLCanvasElement): void
  front?(v: View): void
}

export const tau = 2 * Math.PI
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const wrap = (x: number, length: number) => x - length * Math.floor(x / length)
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))

export function seed(n: number) {
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}

function stops(g: CanvasGradient, colours: string[]) {
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour))
  return g
}

export function line(c: Pen, x: number, y: number, u: number, v: number, ...colours: string[]) {
  return stops(c.createLinearGradient(x, y, u, v), colours)
}

export function vertical(c: Pen, y: number, v: number, ...colours: string[]) {
  return line(c, 0, y, 0, v, ...colours)
}

export function fill(c: Pen, colour: Ink, w: number, h: number) {
  c.fillStyle = colour
  c.fillRect(0, 0, w, h)
}

export function oval(c: Pen, x: number, y: number, a: number, b: number, colour: Ink, theta = 0) {
  c.beginPath()
  c.ellipse(x, y, a, b, theta, 0, tau)
  c.fillStyle = colour
  c.fill()
}

export function glow(c: Pen, x: number, y: number, a: number, b: number, colour: string) {
  c.save()
  c.translate(x, y)
  c.scale(a, b)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, colour)
  g.addColorStop(1, colour.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

function trace(c: Pen, points: number[]) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
}

export function poly(c: Pen, colour: Ink, ...points: number[]) {
  trace(c, points)
  c.fillStyle = colour
  c.fill()
}

export function stroke(c: Pen, colour: Ink, width: number, ...points: number[]) {
  trace(c, points)
  c.strokeStyle = colour
  c.lineWidth = width
  c.stroke()
}

export function sparkle(c: Pen, x: number, y: number, s: number, colour: string) {
  poly(c, colour, x - s, y, x - s * .13, y - s * .16, x, y - s * 1.5, x + s * .13, y - s * .16,
    x + s, y, x + s * .13, y + s * .16, x, y + s * 1.5, x - s * .13, y + s * .16)
}

export function rays({ c, r }: View, x: number, y: number, end: number, colour: string, count: number) {
  const shaft = vertical(c, y, end, colour, colour.slice(0, 7) + '00')
  for (let i = 0; i < count; i++) {
    const target = x + (r() - .45) * (end - y) * 2.8
    poly(c, shaft, x, y, target, end, target + 9 + r() ** 3 * 140, end)
  }
}

export function ridge({ c, w, h, r }: View, base: number, height: number, colour: Ink) {
  const points = [0, h]
  const phase = r() * 8
  for (let x = 0; x <= w + 8; x += 8) {
    const y = Math.sin(x / 113 + phase) + .36 * Math.sin(x / 42 + phase) + .23 * r()
    points.push(x, base + height * y)
  }
  poly(c, colour, ...points, w, h)
}

// A repeatable, smooth value field for distant cloud banks, gas and stardust.
// Only sampled as the static sky is painted, never inside the animation loop.
const random = seed(8352)
const grid = Float32Array.from({ length: 65536 }, random)
export function noise(x: number, y: number) {
  const i = Math.floor(x)
  const j = Math.floor(y)
  const a = i + j * 256
  const dx = ease(x - i)
  const dy = ease(y - j)
  return (grid[a & 65535] * (1 - dx) + grid[(a + 1) & 65535] * dx) * (1 - dy)
    + (grid[(a + 256) & 65535] * (1 - dx) + grid[(a + 257) & 65535] * dx) * dy
}

// Low-resolution procedural colour field. Higher-frequency details use
// full-resolution vectors on top. Keep CPU pixel operations off the game canvas.
export function texture(c: Pen, w: number, h: number, fn: (x: number, y: number, pixels: Uint8ClampedArray, index: number) => void) {
  const tile = document.createElement('canvas')
  const scale = Math.min(.48, 500 / Math.max(w, h))
  tile.width = Math.ceil(w * scale)
  tile.height = Math.ceil(h * scale)
  const g = tile.getContext('2d')!
  const image = g.createImageData(tile.width, tile.height)
  let index = 0
  for (let j = 0; j < tile.height; j++) {
    for (let i = 0; i < tile.width; i++) {
      fn(i / scale, j / scale, image.data, index)
      index += 4
    }
  }
  g.putImageData(image, 0, 0)
  c.drawImage(tile, 0, 0, w, h)
  tile.width = 0
}
