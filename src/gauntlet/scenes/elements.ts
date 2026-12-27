import { clamp, fill, glow, line, noise, oval, poly, ridge, sparkle, stroke, texture, vertical, wrap, type Scene, type View } from './art.ts'

function tower({ c, r, h }: View, x: number, y: number, width: number, near: boolean) {
  const rim = ['#52efff', '#ff64ce', '#8e88ff'][Math.floor(r() * 3)]
  const side = width * .27
  const bottom = .86 * h
  c.fillStyle = vertical(c, y - 31, bottom, near ? '#11143e' : '#332c70', '#060a28')
  c.fillRect(x, y, width, bottom - y)
  c.fillRect(x + width * .2, y - 21, width * .62, 22)
  c.fillStyle = '#08072e9b'
  c.fillRect(x, y, side, bottom - y)
  const mast = x + width * .59
  stroke(c, '#282655', 3, mast, y - 19, mast, y - 62)
  stroke(c, rim, 1.5, mast, y - 42, mast, y - 62)
  glow(c, mast, y - 62, 18, 19, '#ff397cce')
  oval(c, mast, y - 62, 2, 2, '#fff0d6')
  stroke(c, rim, 2, x + width, y + 3, x + side, y + 3, x + side, bottom)
  const pitch = near ? 11 : 7
  for (let j = 0; j < (bottom - y) / pitch - 1; j++) {
    for (let k = pitch / 2; k < width - pitch; k += pitch) {
      if (r() < .46) continue
      c.fillStyle = r() < .075 ? '#fff1ab' : rim + (r() > .83 ? 'af' : '41')
      c.fillRect(x + k, y + 9 + j * pitch, pitch * .6, pitch * .4)
    }
  }
  if (near) {
    const sign = y + 54
    stroke(c, rim + '61', 9, x + side, y, x + side, bottom)
    glow(c, x + side, sign + 25, 82, 155, rim + '68')
    c.fillStyle = '#0a0c2e'
    c.fillRect(x + side, sign, 55, 119)
    c.strokeStyle = rim
    c.lineWidth = 2
    c.strokeRect(x + side, sign, 55, 119)
    c.font = 'bold 34px Georgia, serif'
    c.fillStyle = rim
    c.textAlign = 'center'
    c.fillText(['π', '∞', 'Σ', '△'][Math.floor(r() * 4)], x + side + 27, sign + 46)
    for (let j = 0; j < 5; j++) c.fillRect(x + side + 10, sign + 63 + j * 9, 36 - j * 3, 3)
  }
}

function motorway(v: View, u: number) {
  return v.h * (.76 + Math.sin(u * 3.4 - .9) * .049)
}

function rain({ c, w, h, r, t }: View, wind: number) {
  for (let i = 0; i < 123; i++) {
    const a = 9 + 21 * r()
    const x = wrap(w * r() - t * a * wind * 18, w + 110) - 30
    const y = wrap(h * r() + t * a * 18, h + 40) - 40
    stroke(c, i % 4 === 0 ? '#dafaff49' : '#80bafb38', 1.2, x, y, x - a * wind, y + a)
  }
}

export const city: Scene = {
  sky(v) {
    const { c, w, h, r } = v
    fill(c, vertical(c, 0, h, '#10144a', '#7728a5', '#fc6195', '#181550', '#041339'), w, h)
    for (let i = 0; i < 230; i++) oval(c, r() * w, r() * h * .49, 1.1, 1.1, '#e1ecff70')
    const x = .235 * w, y = .199 * h
    glow(c, x, y, 234, 237, '#ff4068bb')
    c.save()
    c.beginPath()
    c.arc(x, y, 94, 0, 2 * Math.PI)
    c.clip()
    c.fillStyle = vertical(c, y - 94, y + 94, '#ffed91', '#ff9258', '#ff3b9a')
    c.fillRect(x - 95, y - 95, 190, 96)
    for (let j = 0; j < 9; j++) c.fillRect(x - 94, y + j * 11, 188, 10 - j)
    c.restore()
    for (let i = 0; i < 68; i++) {
      const px = r() * w, py = h * (.31 + r() * .24)
      c.fillStyle = '#53177080'
      c.fillRect(px, py, 22 + r() * 62, h * .37)
      stroke(c, '#ffa2fb98', 1.4, px, py - 21, px, py + 75)
    }
    for (let i = 0; i < 21; i++) tower(v, i / 21 * w - 24, (.28 + r() * .28) * h, 47 + r() * 48, false)
    glow(c, .5 * w, h * .53, w * .53, .34 * h, '#c53ed598')
    tower(v, w * .758, .195 * h, 103, true)
    tower(v, w - 73, .36 * h, 126, true)
    tower(v, w * .108, .39 * h, 107, true)
    tower(v, -44, .175 * h, 125, true)
    const points = []
    for (let j = 0; j <= 100; j++) points.push(w * j / 100, motorway(v, j / 100))
    stroke(c, '#050823', 46, ...points)
    stroke(c, '#14d4ff63', 26, ...points)
    stroke(c, '#13163c', 19, ...points)
    stroke(c, '#e2daff6a', 1, ...points)
    c.fillStyle = vertical(c, h * .83, h, '#151653', '#040427')
    c.fillRect(0, h * .83, w, h * .17)
    for (let i = 0; i < 21; i++) {
      const px = r() * w, hue = i % 3 ? '#fb37bd' : '#37caff'
      glow(c, px, h * .86, 41, h * .18, hue + '4a')
      for (let j = 0; j < 54; j++) {
        const a = r()
        c.fillStyle = hue + (r() > .35 ? '77' : '27')
        c.fillRect(px + r() * 22 - 11, h * (.83 + a * .17), 3 + a * r() * 73, .8 + r() * 2)
      }
    }
  },
  middle(v) {
    const { c, w, t, r } = v
    for (let j = 0; j < 14; j++) {
      const dir = j % 2 ? 1 : -1
      const x = wrap(w * r() + t * 141 * dir, w + 162) - 81
      const y = motorway(v, x / w) + dir * 6
      const end = x - dir * (20 + 51 * r())
      const colour = j % 2 ? '#f93686' : '#5fe6ff'
      const tail = line(c, x, y, end, y, colour, colour + '00')
      stroke(c, tail, 3, x, y, end, motorway(v, end / w) + dir * 6)
      glow(c, x, y, 31, 14, colour)
      oval(c, x, y, 4, 2, '#ffffff')
    }
  },
  front(v) { rain(v, .27) },
}

// A domain-warped turbulence field gives both the thunderhead and ash plume
// detail at several scales, without using full-frame filters in motion.
function vapour(v: View, volcanic: boolean) {
  const { c, w, h } = v
  texture(c, w, h * .79, (x, y, p, i) => {
    const a = x / 148 + 5.3, b = y / 99
    const warp = noise(a, b)
    const f = .48 * noise(a + warp, b - warp) + .28 * noise(2 * a + warp, 2 * b)
      + .14 * noise(4 * a, 4 * b) + .07 * noise(8 * a, 8 * b) + .03 * noise(17 * a, 17 * b)
    const u = clamp((f - .28) * 2.4)
    const light = clamp(y / h + .5)
    p[i] = volcanic ? 220 * u : 15 + u * 100
    p[i + 1] = volcanic ? 23 + 49 * u : 15 + 130 * u
    p[i + 2] = volcanic ? 29 + 23 * u : 49 + 180 * u
    p[i + 3] = 237 * light
  })
}

function bolt(v: View, x: number, y: number, length: number, weight: number) {
  const { c, r } = v
  let px = x
  const points = [x, y]
  for (let j = 1; j <= 33; j++) {
    px += (r() - .56) * length * .09
    const py = y + j * length / 33
    points.push(px, py)
    if (r() < .16) {
      let u = px
      const branch = [px, py]
      for (let k = 1; k < 10; k++) {
        u += (r() - .31) * 25
        branch.push(u, py + k * 8)
      }
      stroke(c, '#bbe7ffc1', .85, ...branch)
    }
  }
  for (const [i, colour] of ['#5863ff21', '#726bff53', '#97c9ffba', '#e9fcff'].entries()) {
    stroke(c, colour, weight * [29, 11, 5, 1.9][i], ...points)
  }
}

export const storm: Scene = {
  sky(v) {
    const { c, h, w, r } = v
    fill(c, vertical(c, 0, h, '#060921', '#403875', '#88bdff', '#080826'), w, h)
    vapour(v, false)
    glow(c, w * .21, h * .31, 278, 235, '#6666ffba')
    glow(c, w * .73, h * .46, 297, 460, '#95a8fe84')
    for (let i = 0; i < 10; i++) glow(c, r() * w, r() * h * .14, 217, 115, '#080c27c7')
    bolt(v, w * .184, h * .11, h * .66, 1.42)
    bolt(v, w * .87, h * .22, h * .55, .8)
  },
  middle(v) {
    const { c, w, h, t } = v
    // A soft pulse around the fork instead of whole-screen flashes.
    const pulse = (.5 + .5 * Math.sin(t * 1.49)) ** 7
    c.globalAlpha = .1 + .85 * pulse
    glow(c, w * .84, h * .171, 151, 92, '#968dff89')
    bolt(v, w * .84, h * .137, h * .48, .96)
    c.globalAlpha = .09 + .65 * (1 - pulse)
    bolt(v, w * .24, h * .16, h * .36, .76)
    c.globalAlpha = 1
  },
  land(v) {
    const { c, w, h, r } = v
    ridge(v, .71 * h, 37, '#171e4f')
    ridge(v, .71 * h, 86, '#101537')
    c.fillStyle = vertical(c, .76 * h, h, '#354b85', '#060d28')
    c.fillRect(0, h * .76, w, h * .24)
    for (let i = 0; i < 415; i++) {
      const x = r() * w, y = (.76 + r() * .24) * h
      oval(c, x, y, 3 + r() * 29, r() * 1.9, i % 5 ? '#080d2c75' : '#b2c7ff75')
    }
    ridge(v, .994 * h, 74, '#080e2a')
  },
  front(v) {
    const { c, w, h, t, r } = v
    rain(v, 1.39)
    for (let j = 0; j < 28; j++) {
      const x = wrap(r() * w - t * (94 + 127 * r()), w + 45) - 45
      const y = h * r() + Math.sin(t + j) * 18
      glow(c, x, y, 21, 8, '#795afd99')
      sparkle(c, x, y, 1 + 3 * r(), '#dcf9ff')
    }
  },
}

function eruption(v: View) {
  const { w, h, portrait } = v
  return { x: .194 * w, y: (portrait ? .217 : .318) * h }
}

export const volcano: Scene = {
  sky(v) {
    const { c, w, h } = v
    const { x, y } = eruption(v)
    fill(c, vertical(c, 0, h, '#280c29', '#c43212', '#e37a19', '#160d1f'), w, h)
    vapour(v, true)
    glow(c, x, y - 34, 313, 230, '#ff5410cd')
    glow(c, x, y, 166, 152, '#ffb011dd')
    glow(c, w * .83, h * .35, 321, 240, '#ff500498')
    ridge(v, h * .51, 122, '#581933')
    ridge(v, h * .57, 141, '#451026')
    const mountain = [x - y * 2, h, x - 284, y + 190, x - 126, y + 51, x - 68, y - 14, x - 28, y,
      x + 42, y - 3, x + 83, y - 17, x + 148, y + 65, x + 259, y + 165, x + 490, y + 260, x + 883, h]
    poly(c, vertical(c, y, h, '#40101e', '#180f24', '#130c1f'), ...mountain)
    c.save()
    c.clip()
    for (let i = 0; i < 95; i++) {
      const dir = v.r() * 3.4 - 1.7
      const px = x + dir * 46
      poly(c, i % 4 ? '#91241a76' : '#18071bc2', px, y, px + dir * 383, y + 313, px + dir * 530, y + 537)
    }
    c.restore()
    glow(c, x, y, 190, 83, '#ff5011f2')
    oval(c, x, y, 78, 7, '#fff18b')
    ridge(v, h * .78, 74, '#120d20')
    c.fillStyle = vertical(c, h * .84, h, '#ff9d24', '#f83b0e', '#ffaf3d')
    c.fillRect(0, h * .84, w, h * .16)
    for (let i = 0; i < 630; i++) {
      const px = w * v.r(), py = h * (.84 + .16 * v.r()), a = v.r() * 90
      poly(c, ['#581526', '#270c1d', '#a32116', '#ffec55'][i % 4],
        px, py, px + a * .42, py - 2, px + a, py, px + a * .67, py + v.r() * 6)
    }
    ridge(v, .995 * h, 54, '#120919')
  },
  middle(v, sky) {
    const { c, w, h, t, r } = v
    const { x, y } = eruption(v)
    // Sample narrow bands of the cached landscape with a travelling offset.
    // Hot air bends the image near the vent without distorting the HUD.
    const sx = sky.width / w, sy = sky.height / h
    c.globalAlpha = .68
    for (let i = 0; i < 32; i++) {
      const top = y + 29 - i * 5
      const reach = 128 - i * 2.4
      const dx = (1 - i / 32) * (3 * Math.sin(4 * t + .7 * i) + 2 * Math.cos(7 * t + i))
      c.drawImage(sky, (x - reach + dx) * sx, top * sy, reach * 2 * sx, 5 * sy,
        x - reach, top, reach * 2, 5.2)
    }
    c.globalAlpha = 1
    c.lineJoin = 'round'
    const end = h * .74
    const flow = vertical(c, y, end, '#ffb307', '#ff450b', '#fc350182', '#ff160000')
    const sparks = vertical(c, y, end, '#fffc80', '#ffbf18', '#ff660000')
    const halo = vertical(c, y, end, '#ff31055b', '#ff310558', '#ff310500')
    for (let j = 0; j < 7; j++) {
      const points: number[] = []
      const dir = (j - 3) * .43
      for (let i = 0; i < 42; i++) {
        const depth = i / 41
        const reach = 20 + depth * Math.min(415, end - y)
        points.push(x + dir * reach + r() * 11 + 12 * Math.sin(17 * depth + j), y + depth * (end - y))
      }
      stroke(c, halo, 13, ...points)
      stroke(c, flow, j % 2 ? 4.5 : 2.6, ...points)
      c.setLineDash([17, 47])
      c.lineDashOffset = -t * (13 + j)
      stroke(c, sparks, 2, ...points)
      c.setLineDash([])
    }
    const hot = 1 + Math.cos(t * 2.2) * .19
    glow(c, x, y, 94, hot * 81, '#ffdc5a')
    // Arc of ejecta.
    for (let i = 0; i < 57; i++) {
      const a = wrap(t * .49 + r(), 1)
      const u = x + a * (r() - .5) * 424
      const b = y - 4 * a * (1 - a) * (37 + r() * 124) * hot + 78 * a * a
      stroke(c, '#ff731c', 3, u, b, u - (u - x) * .04, b + (1 - 2 * a) * 13)
      oval(c, u, b, 1.7, 2.4, '#fff284')
    }
    for (let i = 0; i < 14; i++) {
      const a = i / 14
      glow(c, x + Math.sin(t * 3 - i) * 7, y - a * 153, 79 - 38 * a, 12, '#ffc01b42')
    }
  },
  front({ c, w, h, t, r }) {
    for (let i = 0; i < 69; i++) {
      const x = wrap(w * r() + 21 * Math.sin(t * 1.2 + i) + t * 23, w)
      const y = wrap(h * r() - (55 + r() * 73) * t, h)
      if (i % 3 === 0) glow(c, x, y, 14, 17, '#ff5409b9')
      oval(c, x, y, r() * 2 + .8, r() * 4 + 1.4, i % 3 ? '#ffad31' : '#ffe168', .23 + Math.sin(t + i) * .6)
    }
  },
}
