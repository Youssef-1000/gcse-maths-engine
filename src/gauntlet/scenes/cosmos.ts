import { clamp, ease, fill, glow, line, noise, oval, poly, sparkle, stroke, texture, vertical, wrap, tau, type Scene, type View, type Pen } from './art.ts'

function beyond(v: View, amber: boolean) {
  const { c, w, h, r } = v
  fill(c, vertical(c, 0, h, '#050823', '#09051c', '#06091f'), w, h)
  texture(c, w, h, (x, y, p, i) => {
    const u = x / w
    const a = x / 215, b = y / 141
    const bend = noise(a, b)
    const gas = noise(a + bend * 2, b + bend * 2) * .54 + noise(a * 2, b * 2 + bend) * .21
      + noise(a * 6 + bend, b * 6) * .15 + noise(a * 14, b * 14) * .08 + noise(a * 28, b * 28) * .02
    const mix = .5 + .5 * Math.sin(8 * u + b * .61)
    const band = .84 - u * .67 + .25 * (bend - .5)
    const dust = clamp(1 - 2.8 * Math.abs(y / h - band))
    const bright = clamp((gas - .235) * (1.1 + 1.65 * dust)) ** 1.8
    p[i] = amber ? 92 + 140 * mix : 12 + mix * 203
    p[i + 1] = amber ? 27 + 71 * mix : 149 - mix * 117 + 55 * bright
    p[i + 2] = amber ? 74 - 36 * mix : 250
    p[i + 3] = bright * (amber ? 143 : 212)
  })
  for (let j = 0; j < 1650; j++) {
    const x = r() * w
    const y = r() * h
    const a = .36 + r() ** 7 * 1.21
    const colour = j % 3 ? '#ffecd5bd' : '#9dd2ffcf'
    if (j % 26 === 0) {
      glow(c, x, y, a * 12, a * 12, amber ? '#ffb36972' : '#adc1ff6b')
      sparkle(c, x, y, 3.2 * a, '#fffce1')
    } else oval(c, x, y, a, a, colour)
  }
}

function twinkle({ c, r, w, h, t }: View) {
  for (let j = 0; j < 58; j++) {
    const x = r() * w, y = r() * h
    const a = 1 + .83 * Math.cos(t * (1.4 + r()) + j)
    sparkle(c, x, y, 2.5 * a, '#fffceb')
  }
}

function planet(v: View, x: number, y: number, size: number, ring: boolean) {
  const { c, r, t } = v
  c.save()
  c.translate(x, y)
  c.rotate(ring ? -.35 : .23)
  const colour = ring ? '#ffc482' : '#61efff'
  const palette = ring ? ['#a44b43', '#ff884b', '#ffdc9d', '#db7149'] : ['#044987', '#38bdff', '#6ffbdc', '#018bb9']
  glow(c, 0, 0, size * 1.35, size * 1.35, colour + 'd0')
  function belts(start: number, end: number) {
    for (let j = 0; j < 27; j++) {
      const a = size * (1.34 + j * .037)
      c.beginPath()
      c.ellipse(0, 0, a, a * .168, 0, start, end)
      c.strokeStyle = ['#e7916cb8', '#fbab6cf2', '#ffd5b3e1', '#fff4bdab'][j % 4]
      c.lineWidth = size * (.004 + .04 * Math.sin(j * .17) ** 2)
      if (j !== 14 && j !== 23) c.stroke()
    }
  }
  if (ring) belts(Math.PI, tau)
  c.save()
  oval(c, 0, 0, size, size, vertical(c, -size, size, ...palette))
  c.clip()
  c.scale(size, size)
  // Differential rotation across the bands, foreshortened at the limb.
  for (let j = 0; j < 31; j++) {
    const a = r() * 2 - 1
    const b = Math.sqrt(1 - a * a)
    const phase = t * (.071 + r() * .11) + 2 * j
    c.beginPath()
    for (let k = -10; k <= 10; k++) {
      const u = k / 10
      const d = Math.asin(u)
      const curve = .16 * b * Math.cos(d) + .018 * Math.sin(d * 6 - phase * 4)
      c.lineTo(b * u, a + curve)
    }
    c.strokeStyle = palette[j % 4] + 'a4'
    c.lineWidth = .01 + .13 * r() ** 2
    c.stroke()
  }
  const theta = .21 * t
  if (Math.cos(theta) > 0) {
    oval(c, .92 * Math.sin(theta), -.29, .18 * Math.cos(theta), .052, palette[0], Math.sin(-theta) * .2)
    oval(c, .92 * Math.sin(theta), -.29, .12 * Math.cos(theta), .03, palette[1])
  }
  const shade = c.createRadialGradient(-.62, -.67, .04, -.46, -.44, 1.56)
  shade.addColorStop(0, '#fffab394')
  shade.addColorStop(.21, '#ffffed00')
  shade.addColorStop(.55, '#24102b79')
  shade.addColorStop(.75, '#080723dc')
  shade.addColorStop(1, '#080923')
  oval(c, 0, 0, 1, 1, shade)
  c.restore()
  c.strokeStyle = line(c, -size, -size, size, size, '#fffcd2', colour, '#57497544')
  c.lineWidth = 2
  c.stroke()
  if (ring) belts(0, Math.PI)
  c.restore()
}

function asteroid(v: View, i: number) {
  const { w, h, c, t, r } = v
  const size = 5 + r() ** 3 * 43
  const x = wrap(r() * w - t * (2 + size * .29), w + 138) - 69
  const y = h * (.76 + .11 * Math.sin(x / 156) + .17 * r())
  c.save()
  c.translate(x, y)
  c.rotate(t * .14 + i)
  c.scale(size, size * .87)
  const points = []
  for (let j = 0; j < 8; j++) {
    const theta = j * tau / 8
    const length = r() * .48 + .66
    points.push(Math.cos(theta) * length, Math.sin(theta) * length)
  }
  poly(c, '#31254c', ...points)
  for (let j = 0; j < 16; j += 2) {
    const k = (j + 2) % 16
    poly(c, ['#615075', '#41385d', '#201730', '#312349', '#82789e', '#e3b2a1', '#9786a7', '#4b4c6a'][j / 2],
      .24, -.36, points[j], points[j + 1], points[k], points[k + 1])
  }
  c.restore()
}

export const space: Scene = {
  sky(v) { beyond(v, false) },
  middle(v) {
    const { c, w, h, t, portrait } = v
    twinkle(v)
    planet(v, w * (portrait ? .38 : .18), h * (portrait ? .192 : .33), portrait ? 112 : 116, true)
    planet(v, w * .877, h * (portrait ? .11 : .48), portrait ? 53 : 96, false)
    for (let j = 0; j < 3; j++) {
      const age = wrap(t + 4.7 * j, 11)
      if (age > 1.22) continue
      const x = w * (.12 + j * .3) + 486 * age
      const y = h * (.47 + j * .19) - age * 271
      const a = x - 172, b = y + 96
      c.globalAlpha = Math.sin(age / 1.22 * Math.PI)
      stroke(c, line(c, x, y, a, b, '#eaffff', '#84cdff00'), 2.1, x, y, a, b)
      glow(c, x, y, 21, 21, '#90aaff')
      sparkle(c, x, y, 4, '#ffffff')
    }
    c.globalAlpha = 1
  },
  front(v) {
    for (let j = 0; j < 16; j++) asteroid(v, j)
  },
}

function focus({ w, h, portrait }: View) {
  return { x: w * (portrait ? .5 : .189), y: h * (portrait ? .192 : .37), radius: portrait ? 98 : 118 }
}

function accretion(c: Pen, radius: number, tilt: number, start: number, end: number, colour: string, thickness: number) {
  c.beginPath()
  c.ellipse(0, 0, radius, radius * tilt, 0, start, end)
  c.strokeStyle = colour
  c.lineWidth = thickness
  c.stroke()
}

function horizon(v: View) {
  const { c, r } = v
  const { x, y, radius } = focus(v)
  c.translate(x, y)
  c.rotate(-.255)
  c.scale(radius, radius)
  glow(c, 0, 0, 4.2, 4.2, '#c9502061')
  glow(c, 0, 0, 6, 1.15, '#f3540acf')
  glow(c, 0, 0, 2, 2, '#ffb02d')
  // Lens the background stars around the upper and lower photon arcs.
  for (let j = 0; j < 220; j++) {
    const a = r() * tau
    const b = 1.17 + r() ** 2 * 2
    accretion(c, b, .85, a, a + .04 + .36 * r(), '#ffc68463', .002 + r() * .005)
  }
  const palette = ['#ffb62d73', '#ff501441', '#ffa933bb', '#fff6b675', '#f34a1d6e']
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 154; i++) {
    const rad = 1 + .43 * r() ** 2
    const angle = -Math.PI + r() * .6
    accretion(c, rad * 1.22, .824, angle, -.59 * r(), palette[i % 5], .002 + .009 * r())
    if (i % 3 === 0) accretion(c, 1 + (rad - 1) * .54, 1, 0, Math.PI, palette[i % 5], .004)
  }
  c.globalCompositeOperation = 'source-over'
  oval(c, 0, 0, 1, 1, '#020107')
  accretion(c, .994, 1, 0, tau, '#fff6c1', .018)
  accretion(c, .961, 1, 0, tau, '#f15e155a', .009)
  glow(c, 0, .28, 4.4, .44, '#ee5b00bd')
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 270; i++) {
    const a = 1.02 + 3.84 * r() ** 2
    const tilt = .067 + .089 * r()
    accretion(c, a, tilt, 0, Math.PI, palette[i % 5], r() * .017 + .002)
    if (a > 1.56) {
      // The far side of the disc bends upwards behind the horizon.
      // Keep successive streams tangent where the curved lens meets the plane.
      const top = 1.05 + .084 * (a - 1.56)
      c.beginPath()
      c.moveTo(-a, 0)
      for (const sign of [-1, 1]) {
        if (sign > 0) c.moveTo(a, 0)
        c.bezierCurveTo(sign * a, -.08, sign * 1.52, -.11, sign * 1.24, -.35)
        c.bezierCurveTo(sign * 1.05, -.68, sign * .83, -top, 0, -top)
      }
      c.strokeStyle = i % 2 ? '#f7772020' : '#ffa82d20'
      c.lineWidth = .006
      c.stroke()
    }
  }
  for (const side of [-1, 1]) {
    glow(c, side * 1.16, .08, .73, .41, '#ffbd4ad9')
    glow(c, side * 1.16, .08, 3.12, .031, '#fffbb0')
  }
}

function blast(v: View) {
  const { w, h, c, t, win, r } = v
  const { x, y } = focus(v)
  const burst = ease((win - .35) / .64)
  if (!burst) return
  const size = Math.hypot(w, h)
  c.save()
  c.translate(x, y)
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = ease(burst * 3)
  glow(c, 0, 0, size * burst, size * burst, '#ff841c8c')
  glow(c, 0, 0, w * .74, h * .11, '#ffd45a95')
  for (let i = 0; i < 110; i++) {
    const a = i * 2.4 + t * .025
    const end = size * (.21 + r() * .86) * burst
    const u = Math.cos(a), b = Math.sin(a)
    const light = line(c, 0, 0, u * end, b * end, '#ffca682f', '#ffb92a00')
    poly(c, light, 0, 0, u * end, b * end, (u + b * .043) * end, (b - u * .043) * end)
    const px = u * end + b * 17 * Math.sin(t + i), py = b * end + u * 17 * Math.cos(t + i)
    stroke(c, '#ffe29b7a', 1.4, px, py, px - u * (1 - burst) * 114, py - b * (1 - burst) * 114)
    sparkle(c, px, py, 1 + 4 * r(), '#fff9cb')
  }
  for (let j = 1; j <= 4; j++) {
    const a = 106 + 27 * j + .009 * size * Math.cos(t * .35 + j)
    accretion(c, a * burst, 1, 0, tau, '#ffcb5c7c', j === 2 ? 3 : 1)
  }
  glow(c, 0, 0, 193, 193, '#ffb633')
  oval(c, 0, 0, 66, 66, '#fffacb')
  c.globalAlpha = 1 - burst
  accretion(c, .98 * burst * size, 1, 0, tau, '#ffdb91', 14)
  c.restore()
}

export const singularity: Scene = {
  sky(v) { beyond(v, true) },
  middle(v) { twinkle(v) },
  land: horizon,
  composite(v, image) {
    const { c, w, h, win } = v
    const { x, y } = focus(v)
    const a = 1 - ease(win / .43)
    if (a <= 0) return
    c.translate(x, y)
    c.scale(a, a)
    c.drawImage(image, -x, -y, w, h)
  },
  front(v) {
    const { c, w, h, t, r, win } = v
    const { x, y, radius } = focus(v)
    if (win < .43) {
      const a = 1 - ease(win / .43)
      c.save()
      c.translate(x, y)
      c.rotate(-.255)
      c.scale(a * radius, a * radius)
      for (let j = 0; j < 37; j++) {
        const d = 1.22 + 2.2 * r()
        const theta = wrap(j + t * (2.1 / d), Math.PI)
        accretion(c, d, .089 + r() * .043, theta, Math.min(theta + .32, Math.PI), '#fff3bbad', .007)
      }
      c.restore()
    }
    const symbols = ['π', '∑', '≈', '∞', 'θ', '√', 'x²', 'Δ', '∫', 'λ', '÷']
    const collapse = ease(win / .37)
    const release = ease((win - .34) / .66)
    for (let i = 0; i < 32; i++) {
      const u = w * r() - x, b = h * r() - y
      const distance = Math.hypot(u, b)
      if (distance < radius * 1.64) continue
      const extent = distance * (1 - collapse + release)
      const angle = Math.atan2(b, u) + .083 * Math.sin(t * .39 + i) + .74 * collapse
      const px = x + Math.cos(angle) * extent, py = y + Math.sin(angle) * extent
      const size = 15 + Math.floor(24 * r())
      c.globalAlpha = (.37 + r() * .5) * (1 - collapse + release)
      glow(c, px, py, size, size, '#ec961c45')
      c.font = 'italic ' + size + 'px Georgia, serif'
      c.fillStyle = '#ffdb81'
      c.fillText(symbols[i % symbols.length], px, py)
    }
    c.globalAlpha = 1
    blast(v)
  },
}
