import { fill, glow, oval, poly, rays, ridge, sparkle, stroke, tau, vertical, wrap, type Pen, type Scene, type View } from './art.ts'

function clouds({ c, w, h, t, r }: View, top: number, spread: number, colour: string) {
  for (let i = 0; i < 13; i++) {
    const x = wrap(r() * (w + 560) + t * (4 + r() * 7), w + 560) - 280
    const y = h * (top + spread * r())
    const size = 25 + r() * 66
    c.fillStyle = colour
    c.beginPath()
    for (let j = -4; j <= 4; j++) {
      const px = x + j * size * .5
      const a = size * (.94 - Math.abs(j) * .15) * (.4 + r() * .6)
      c.moveTo(px + a, y)
      c.ellipse(px, y, a, a * .57, 0, Math.PI, tau)
    }
    c.fill()
    oval(c, x, y, size * 2.45, size * .045, colour)
  }
}

function dust({ c, w, h, r, t }: View, n: number, colour: string) {
  for (let i = 0; i < n; i++) {
    const a = r()
    const x = wrap(w * r() + 16 * Math.sin(t * .6 + i) + t * 7, w)
    const y = wrap(h * r() - (8 + a * 16) * t + 6 * Math.cos(t + i), h)
    c.globalAlpha = .65 + Math.sin(i + t * 1.8) * .35
    if (i % 6 === 0) {
      glow(c, x, y, 14, 14, '#ffe66b8a')
      sparkle(c, x, y, 4, '#fffada')
    } else oval(c, x, y, a * 2 + .6, a * 2 + .6, colour)
  }
  c.globalAlpha = 1
}

function meadowHorizon({ h, portrait }: View) {
  return h * (portrait ? .38 : .51)
}

export const meadows: Scene = {
  sky(v) {
    const { c, w, h, portrait } = v
    const x = w * .215, y = h * (portrait ? .165 : .255)
    fill(c, vertical(c, 0, meadowHorizon(v), '#178ad0', '#67ceeb', '#ffedb9'), w, h)
    rays(v, x, y, h, '#ffefae46', 19)
    glow(c, x, y, 365, 365, '#ffefaba8')
    glow(c, x, y, 192, 192, '#fff4bd')
    oval(c, x, y, 61, 61, '#ffffed')
    glow(c, x, y + 34, 250, 7, '#fffdeba6')
  },
  middle(v) {
    clouds(v, .09, .27, '#ffffff8a')
  },
  land(v) {
    const { c, w, h, r } = v
    const y = meadowHorizon(v)
    ridge(v, y - 53, 48, '#75b8bd')
    ridge(v, y - 12, 72, vertical(c, y - 74, y + 80, '#399996', '#9aca92'))
    glow(c, .21 * w, y - 60, w * .45, 136, '#fff4c2b5')
    // Sweep each hill across the frame in a different direction. Narrow
    // ribbons following the crest catch the light like contoured fields.
    const hills = [
      ['#b2d96d', '#429c69'], ['#d3e664', '#3eaa64'], ['#85cd50', '#197d58'], ['#b1da4b', '#106c55'],
    ]
    hills.forEach(([light, dark], i) => {
      const base = y + (h - y) * (.06 + i * .16)
      const wave = (x: number) => base + Math.sin(x / w * 4.7 + i * 2.5) * (h - y) * .125
      const ribbon = (offset: number) => {
        const points: number[] = []
        for (let x = 0; x < w + 9; x += 9) points.push(x, wave(x) + offset * (1.3 + Math.sin(x / w * 4.8 + i)))
        return points
      }
      poly(c, vertical(c, base - 34, base + 160, light, dark), 0, h, ...ribbon(0), w, h)
      stroke(c, '#f4ffa67a', 2, ...ribbon(2))
      for (let j = 0; j < 5; j++) stroke(c, '#fff99325', 2 + r() * 8, ...ribbon(12 + j * 7))
      for (let k = 0; k < 350; k++) {
        const x = w * r()
        oval(c, x, wave(x) + 145 * r(), 1 + r() * 4, .9, k % 3 ? '#f5fc9b75' : '#228e587a')
      }
    })
    c.save()
    c.scale(w, h)
    c.beginPath()
    c.moveTo(.54, .695)
    c.bezierCurveTo(.72, .75, .12, .76, .35, .85)
    c.bezierCurveTo(.43, .9, .32, .94, .18, 1)
    c.lineTo(.52, 1)
    c.bezierCurveTo(.67, .92, .48, .87, .4, .84)
    c.bezierCurveTo(.19, .76, .74, .75, .54, .695)
    c.fillStyle = vertical(c, .73, 1, '#fff4bc', '#fcbe61')
    c.fill()
    c.restore()
    // Tangled blades and clusters of buttercups and daisies along the path.
    for (let i = 0; i < 1700; i++) {
      const x = w * r(), edge = Math.abs(x / w - .43) * 2
      const y = h + 40 - edge * edge * r() * 192
      const a = 12 + r() ** 3 * 93
      const u = x + (r() - .5) * a
      const b = y - a
      const green = ['#166948', '#359649', '#98c73c', '#0a5946'][i % 4]
      poly(c, green, x - 4, y, x + 4, y + 7, u, b)
      if (i % 10 || y > h || r() > edge) continue
      const s = 2 + r() * 6
      for (let j = 0; j < 5; j++) {
        const angle = j * tau / 5
        oval(c, u + Math.cos(angle) * s, b + Math.sin(angle) * s, s, s * .6, i % 30 ? '#fffcec' : '#ffae42', angle)
      }
      oval(c, u, b, s * .68, s * .68, '#ffc324')
    }
    glow(c, w * .21, y, w * .42, h * .33, '#ffe96170')
  },
  front(v) { dust(v, 72, '#fff8c6') },
}

function trunk({ c, h, r }: View, x: number, lean: number, size: number, colour: string, light: string) {
  const shape = (t: number) => x + lean * t + 15 * Math.sin(6 * t + x)
  const width = (t: number) => size * (.38 + .22 * t + .7 * t ** 7)
  const edge = (d: number) => {
    const points = []
    for (let j = 0; j <= 18; j++) {
      const t = j / 18
      points.push(shape(t) + d * width(t), h * t)
    }
    return points
  }
  const back = []
  for (let j = 18; j >= 0; j--) back.push(shape(j / 18) - width(j / 18), h * j / 18)
  poly(c, colour, ...edge(1), ...back)
  stroke(c, light, size * .11, ...edge(x < 200 ? .88 : -.88))
  for (let i = 0; i < 12; i++) {
    const start = r() * .9, off = r() * 1.6 - .8
    const points = []
    for (let j = 0; j < 8; j++) {
      const t = start + j * .019
      points.push(shape(t) + width(t) * off + r() * 5, h * t)
    }
    stroke(c, i % 3 ? '#0017232b' : '#92bf8340', size * r() * .044, ...points)
  }
}

function fern(c: Pen, x: number, y: number, angle: number, size: number, colour: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  stroke(c, colour, 2, 0, 0, 0, -size)
  for (let j = 0; j < 11; j++) {
    const a = j * size / 11, b = .135 * size * Math.sin(1 + .19 * j)
    for (const s of [-1, 1]) oval(c, b * s, -a - b * .7, b * 1.38, size * .035, colour, -.58 * s)
  }
  c.restore()
}

export const forest: Scene = {
  sky(v) {
    const { c, w, h, r } = v
    fill(c, vertical(c, 0, h, '#245e51', '#8dc470', '#12766b', '#03464d', '#042636'), w, h)
    for (let i = 0; i < 45; i++) {
      const x = w * r()
      const a = r() * 48 + 11
      poly(c, '#03505e26', x, 0, x + a, 0, x + a * 2.5, h, x - a * 1.4, h)
      poly(c, '#15574d2e', x, h * .6, x, h * .46, x - 120, h * .3)
    }
    for (let i = 0; i < 10; i++) trunk(v, w * r(), (r() - .5) * 140, 52, '#10444870', '#a8dd8b48')
    const source = w * .28
    rays(v, source, -15, h, '#fff9bd4f', 29)
    glow(c, source, h * .16, 300, 385, '#fff595dc')
    glow(c, source, h * .15, 94, 94, '#fffeda')
    for (let i = 0; i < 340; i++) {
      const x = w * r(), y = h * (.55 + r() * .4)
      fern(c, x, y, (r() - .5) * 3, 32 + r() * 61, '#073a423f')
    }
    ridge(v, .77 * h, 75, '#062b35')
  },
  middle(v) {
    const { w, t, h } = v
    rays(v, w * .28 + Math.sin(t * .3) * 24, h * .12, h * .76, '#fff59342', 11)
    dust(v, 95, '#dcff74')
  },
  land(v) {
    const { c, w, h, r } = v
    for (const side of [-1, 1]) {
      c.save()
      if (side === -1) { c.translate(w, 0); c.scale(-1, 1) }
      const top = side === 1 ? .23 : .12
      trunk(v, 86, -86, 93, '#073039', '#67904c')
      trunk(v, -12, 32, 132, '#041c2b', '#0c6254')
      c.fillStyle = '#072f31'
      c.beginPath()
      c.moveTo(20, top * h)
      c.quadraticCurveTo(170, top * h + 17, w * .44, -30)
      c.quadraticCurveTo(152, top * h + 26, 13, top * h + 67)
      c.fill()
      for (let i = 0; i < 870; i++) {
        const a = r(), x = a * .71 * w
        const y = r() * h * (top + .07) * Math.max(.17, (1 - 1.62 * a))
        const b = r() * 24 + 6
        const light = y > (1 - a * 1.62) * top * h * .72
        const colours = light ? ['#5b9544', '#b6d952', '#309649', '#2c7531'] : ['#08523b', '#063939', '#13643c', '#0f633e']
        oval(c, x, y, b, b * .47, colours[i % 4], r() * tau)
      }
      for (let j = 0; j < 44; j++) {
        const x = r() * w * .55
        fern(c, x, h + 51 - (.53 - x / w) * 260 * r(), r() * 2 - .8, 84 + 142 * r(), ['#105744', '#083435', '#318644', '#062627'][j % 4])
      }
      c.restore()
    }
  },
  front(v) {
    const { c, r, w, h, t } = v
    // The thin branches respond more to the breeze than the trunks.
    for (const side of [-1, 1]) {
      c.save()
      c.translate(side < 0 ? w : 0, side < 0 ? 138 : 212)
      c.scale(side, 1)
      c.rotate(.033 * Math.sin(.88 * t + side))
      const points = [0, 0]
      for (let j = 0; j < 11; j++) {
        const x = 14 * j + 23, y = 12 - (j - 3) ** 2 * 1.2
        points.push(x, y)
        const a = .81 + Math.sin(t * 1.1 + j) * .14
        oval(c, x + 7, y + 9, 18, 7, '#215831', a)
        oval(c, x + 7, y - 11, 16, 8, j < 6 ? '#306734' : '#70a530', -a)
      }
      stroke(c, '#123d25', 3, ...points)
      c.restore()
    }
    for (let i = 0; i < 23; i++) {
      const x = r() * w + Math.sin(.79 * t + i) * 53
      const y = wrap(h * r() + (20 + 20 * r()) * t, h + 60) - 30
      oval(c, x, y, 5 + r() * 8, 1 + Math.abs(3.2 * Math.cos(t + x)), ['#f1cb46', '#a5dc4e', '#79b331'][i % 3], i + .4 * t)
    }
    for (const side of [0, 1]) {
      for (let i = 0; i < 9; i++) {
        const x = Math.abs(side * w - 208 * r())
        fern(c, x, h + 68, 1 - 2 * r() + .06 * Math.sin(t * 1.1 + i), 120 + r() * 122, '#041d27')
      }
    }
  },
}
function coral(c: Pen, x: number, y: number, angle: number, size: number, colour: string, depth: number, r: () => number) {
  const u = x + Math.sin(angle) * size, v = y - Math.cos(angle) * size
  stroke(c, colour, 1 + .26 * size, x, y, u, v)
  stroke(c, '#ffefbf52', size * .06, x - 1, y - 1, u - 1, v - 1)
  if (depth > 0) {
    for (const i of [-1, 1]) coral(c, u, v, angle * .72 + i * r(), size * (.58 + r() * .33), colour, depth - 1, r)
  } else oval(c, u, v, 2, 2, '#fff2cc90')
}

function fish(c: Pen, x: number, y: number, size: number, t: number, opposite: boolean, colour: string) {
  c.save()
  c.translate(x, y)
  c.scale(opposite ? -size : size, size)
  const tail = -.94 + .25 * Math.sin(6 * t)
  poly(c, colour, -.3, 0, tail, -.37, tail + .1, 0, tail, .37)
  poly(c, colour, .42, 0, -.34, -.52, -.24, 0, -.34, .52)
  oval(c, 0, 0, .64, .31, colour)
  if (size > 14) {
    oval(c, .32, -.07, .049, .049, '#071738')
    poly(c, '#ffefce', -.23, -.28, -.02, -.325, -.13, .305)
    poly(c, '#ffefce', .11, -.296, .23, -.29, .22, .29)
  }
  c.restore()
}

export const ocean: Scene = {
  sky(v) {
    const { c, w, h, r } = v
    fill(c, vertical(c, 0, h, '#61f0ef', '#119dcb', '#075393', '#0a326a', '#041437'), w, h)
    for (let i = 0; i < 950; i++) {
      const x = w * r(), y = r() ** 2 * h * .13
      oval(c, x, y, r() * 64 + 6, r() ** 3 * 3 + .6, i % 2 ? '#05689d4c' : '#cafff93b')
    }
    rays(v, w * .23, 0, h * 1.1, '#aaffec3c', 34)
    glow(c, w * .23, 6, w * .3, h * .46, '#cbfff4dc')
    glow(c, w * .23, 15, 98, 79, '#f2fff9')
    ridge(v, .77 * h, 124, '#09265c80')
    for (let i = 0; i < 450; i++) oval(c, r() * w, r() * h, 1.2, 1.2, '#d7fff959')
    for (let i = 0; i < 78; i++) {
      const x = w * r()
      fish(c, x, (.4 + .11 * Math.sin(x / 142) + r() * .1) * h, 3 + r() * 7, i, false, '#10326878')
    }
  },
  middle(v) {
    const { c, w, h, t, r } = v
    rays(v, .22 * w + Math.sin(.6 * t) * 28, 12, h * .76, '#c6fff92b', 14)
    for (let i = 0; i < 34; i++) {
      const a = w * r(), y = h * .13 * r()
      const x = a + 19 * Math.sin(t + i)
      c.beginPath()
      c.moveTo(x - 106, y)
      c.bezierCurveTo(x - 34, y - 14 * Math.sin(i + .86 * t), x + 24, y + 11 * Math.cos(i + t), x + 86, y - 7)
      c.strokeStyle = '#d7fefb61'
      c.lineWidth = r() * 3.5 + .4
      c.stroke()
    }
    for (let i = 0; i < 22; i++) {
      const a = i < 9
      const x = wrap(r() * w + (a ? 64 : -37) * t, w + 160) - 80
      const y = (.14 + (a ? 0 : .36) + r() * .13) * h + 15 * Math.sin(t * .81 + i)
      fish(c, x, y, 14 + r() ** 2 * 24, t + i, !a, a && i % 3 ? '#073d68' : i % 2 ? '#ff8b38' : '#ffca69')
    }
  },
  land(v) {
    const { w, h, c, r } = v
    c.lineCap = 'round'
    for (const side of [0, 1]) {
      c.save()
      if (side) { c.translate(w, 0); c.scale(-1, 1) }
      for (let i = 0; i < 22; i++) {
        const x = r() * w * .61
        const y = h * (.67 + .31 * x / (.61 * w) + .17 * r())
        coral(c, x, y, r() - .28, 17 + r() * 47, ['#10858f', '#0e697e', '#086386'][i % 3], 5, r)
        oval(c, x, y + 120, 97, 158, '#06264d')
      }
      for (let i = 0; i < 12; i++) {
        const x = w * i * .041
        const y = h * (.79 + r() * .14 + .013 * i)
        oval(c, x, y + 72, 131, 135, '#051a36')
        coral(c, x, y + 15, r() - .6, 14 + 38 * r(), ['#ee5680', '#ff9662', '#eb5877', '#27abac'][i % 4], 5, r)
      }
      c.restore()
    }
    ridge(v, .974 * h, 44, '#03152e')
  },
  front({ c, w, h, r, t }) {
    for (let i = 0; i < 30; i++) {
      const x = (i % 2 ? 0 : w) + (r() - .5) * 432
      const a = 38 + r() * 213
      const bend = 25 * Math.sin(t * 1.4 + i)
      c.beginPath()
      c.moveTo(x - 12, h)
      c.quadraticCurveTo(x - bend, h - a * .71, x + bend, h - a)
      c.quadraticCurveTo(x + 24 - bend, h - a * .39, x + 12, h)
      c.fillStyle = i % 2 ? '#0d615f' : '#061d3a'
      c.fill()
    }
    for (let i = 0; i < 34; i++) {
      const x = r() * w + Math.sin(t + i) * 19
      const a = 2 + r() ** 3 * 11
      const y = wrap(h * r() - (24 + a * 4) * t, h + 40) - 20
      c.beginPath()
      c.arc(x, y, a, 0, tau)
      c.strokeStyle = '#bcfafe6e'
      c.lineWidth = 1.5
      c.stroke()
      oval(c, x - .38 * a, y - .5 * a, .31 * a, .14 * a, '#f0ffffb0', -.72)
    }
  },
}

function peak(v: View, x: number, y: number, size: number, light: string, dark: string) {
  const { c, r } = v
  c.save()
  c.translate(x, y)
  c.scale(size, size)
  // Two jagged faces share the same central arête.
  const crest = [0, 0]
  for (let i = 1; i < 16; i++) crest.push(.015 * i + .053 * (r() - .5), i / 15)
  for (const side of [-1, 1]) {
    const edge = [0, 0]
    for (let i = 1; i <= 42; i++) edge.push(side * (i / 35 + (r() - .5) * .056), i / 42)
    const back = []
    for (let i = crest.length - 2; i >= 0; i -= 2) back.push(crest[i], crest[i + 1])
    poly(c, side === 1 ? dark : light, ...edge, ...back)
    c.save()
    c.clip()
    for (let j = 0; j < 66; j++) {
      const a = r() * .66
      const b = (r() - .15) * a * side
      const end = a + .04 + .23 * r()
      const slope = side * (r() * 1.3 + .18)
      const colour = side === 1 ? '#b7d6fd71' : '#9c92b45e'
      poly(c, colour, b, a, b + (end - a) * slope, end, b + .18 * slope, end + .16)
    }
    const snow = [0, 0]
    for (let j = 0; j < 25; j++) {
      const px = j / 29 - .2, py = .17 + r() ** 2 * .24
      snow.push(side * (px + py * .65), py)
    }
    poly(c, side < 0 ? '#fff7edcd' : '#d7e6ff96', ...snow, side * .6, 0)
    c.restore()
  }
  c.restore()
}

export const mountains: Scene = {
  sky(v) {
    const { c, w, h, portrait } = v
    const base = h * (portrait ? .145 : .21)
    fill(c, vertical(c, 0, h * .76, '#4d60a0', '#bcacde', '#ffcaad', '#aec6e8'), w, h)
    glow(c, w * .8, base, 316, 258, '#ffd5abf0')
    oval(c, w * .8, base, 53, 53, '#fff3da')
    clouds(v, .07, .27, '#ffefe76e')
    ridge(v, base * 2, 76, '#b39bba')
    for (let i = 0; i < 7; i++) peak(v, i / 6 * w, base + 120 + v.r() * 108, h * .61, '#d5c9d2', '#7b8fbd')
    peak(v, w * .84, base + 79, h * .73, '#e5c4c6', '#637fb5')
    peak(v, w * .175, base, h * .78, '#ffe1cc', '#5574a9')
    fill(c, vertical(c, h * .28, h * .63, '#d5ebff00', '#aacde5'), w, h)
  },
  middle({ c, r, w, h, t }) {
    for (let j = 0; j < 9; j++)
      glow(c, wrap(j * w / 4 + t * (8 + j), w + 550) - 275, (.39 + .25 * r()) * h, 292, 55, '#f8f6ff90')
    for (let j = 0; j < 7; j++) {
      const x = wrap(.71 * w + t * 24 - Math.abs(3 - j) * 37, w + 140) - 42
      const y = h * .2 + j * 13 + Math.cos(t * .72) * 14
      const wing = 7 * Math.sin(t * 3.1 + j)
      stroke(c, '#313e68', 2, x - 10, y + wing, x - 4, y - 1, x, y + 3, x + 6, y - 1, x + 11, y + wing)
    }
  },
  land(v) {
    const { c, r, w, h } = v
    for (let i = 0; i < 4; i++) {
      const colour = ['#6b8dbc', '#406898', '#1d4571', '#112947'][i]
      const points = [0, h]
      for (let x = 0; x < w + 12; x += 10) {
        const y = h * (.58 + .11 * i + .115 * Math.sin(4.4 * x / w + i * 1.8)) + r() * 7
        points.push(x, y)
        const a = (12 + 6 * i * i) * (.2 + r())
        for (let j = 0; j < 5; j++) {
          const b = a * (.072 + j * .037)
          const apex = y - a + .16 * j * a
          poly(c, colour, x, apex, x - b, apex + .41 * a, x + b, apex + .41 * a)
          if (i > 0) poly(c, '#f2e8ff73', x, apex, x - b, apex + .41 * a, x - b * .27, apex + .31 * a)
        }
      }
      poly(c, colour, ...points, w, h)
    }
  },
  front({ c, r, w, h, t }) {
    for (let i = 0; i < 126; i++) {
      const a = r() ** 2
      const x = wrap(w * r() + t * 21 + Math.cos(t * .83 + i) * 17, w)
      const y = wrap(h * r() + t * (22 + a * 48), h)
      oval(c, x, y, 1 + a * 2.8, 1 + a * 3.1, '#f6faffbb')
    }
  },
}
