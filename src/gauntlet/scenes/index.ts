import { seed, type Pen, type Scene, type View } from './art.ts'
import { meadows, forest, ocean, mountains } from './earth.ts'
import { city, storm, volcano } from './elements.ts'
import { space, singularity } from './cosmos.ts'

const stages: Scene[] = [meadows, forest, ocean, mountains, city, storm, volcano, space, singularity]

type Cache = { scene: Scene; width: number; height: number; sky: HTMLCanvasElement; land?: HTMLCanvasElement }
// Retain only the current scene per canvas. A one-off sharing render must
// neither evict the live game nor leave all previous grades in memory.
const layers = new WeakMap<object, Cache>()

function bake(view: View, width: number, height: number, render: (v: View) => void) {
  const tile = document.createElement('canvas')
  tile.width = width
  tile.height = height
  const c = tile.getContext('2d')!
  c.scale(width / view.w, height / view.h)
  render({ ...view, c, t: 0, win: 0, r: seed(613) })
  return tile
}

export function paint(ctx: Pen, grade: number, w: number, h: number, time: number, x: number, y: number, victory: number) {
  if (!(w > 0 && h > 0)) return
  const scene = stages[grade - 1] ?? stages[0]
  // Bound even a single-pixel resize frame during device rotation.
  const scale = Math.max(Math.max(w, h) / 3200, Math.min(w / 680, h / 760))
  const v: View = { c: ctx, w: w / scale, h: h / scale, portrait: w < h, t: time, win: victory, r: seed(998) }
  const transform = ctx.getTransform()
  const pixels = Math.min(Math.hypot(transform.a, transform.b), Math.sqrt(1_650_000 / (w * h)))
  const width = Math.max(1, Math.ceil(w * pixels))
  const height = Math.max(1, Math.ceil(h * pixels))
  let cache = layers.get(ctx.canvas)
  if (!cache || cache.scene !== scene || cache.width !== width || cache.height !== height) {
    if (cache) {
      cache.sky.width = 0
      if (cache.land) cache.land.width = 0
    }
    cache = { scene, width, height, sky: bake(v, width, height, scene.sky) }
    if (scene.land) cache.land = bake(v, width, height, scene.land)
    layers.set(ctx.canvas, cache)
  }
  ctx.save()
  ctx.scale(scale, scale)
  ctx.save()
  function depth(d: number) {
    ctx.translate(x * d - d, y * d - d)
    ctx.scale(1 + 2 * d / v.w, 1 + 2 * d / v.h)
  }
  depth(4)
  ctx.drawImage(cache.sky, 0, 0, v.w, v.h)
  scene.middle?.(v, cache.sky)
  ctx.restore()
  if (cache.land) {
    ctx.save()
    depth(12)
    if (scene.composite) scene.composite(v, cache.land)
    else ctx.drawImage(cache.land, 0, 0, v.w, v.h)
    ctx.restore()
  }
  if (scene.front) {
    ctx.save()
    depth(18)
    v.r = seed(742)
    scene.front(v)
    ctx.restore()
  }
  ctx.restore()
}
