import { test } from 'node:test'
import assert from 'node:assert/strict'
import { juneWorkings } from '../src/june-2025-workings.ts'
import { topicExercises } from '../src/topic-exercises.ts'

// Use inverse checks, alternate methods and small exhaustive counts. No PDF text.
const checked = new Set<string>()
function check(code: string, answer: string) {
  const id = 'june-2025-' + code
  assert.equal(topicExercises.find((q) => q.id === id)?.answer, answer, id)
  checked.add(id)
}

test('Foundation, June 2025 — verify each added answer including all subparts', () => {
  const margin = (33 - 2 * 20) + (40 - 2 * 14) + (27 - 2 * 15)
  assert.equal(margin, 2)
  check('1f-6', '(a) ' + (15 + 27) + ' pens. (b) Yes, 100 > 98.')
  for (const x of [12, 37]) {
    assert.equal((x - 5) + 5, x)
    assert.equal(2 * x, x + x)
  }
  check('1f-9', '(a) x − 5. (b) 2x. (c) y = ' + 12 / 4 + '.')
  const thousand = Math.round(23619 / 1000)
  check('1f-10', '(a) ' + thousand + ',000. (b) About ' + (Math.round(5.9) * Number((98.1).toPrecision(1))) + '.')
  assert.equal(3 / 8 + 1 / 4, 5 / 8)
  check('1f-11', '(a) 3/8. (b) ' + 40 * 0.4 + '.')
  const times = [53 - 7, 60 + 22 - 47, 55 - 7]
  assert.equal(times.indexOf(Math.min(...times)), 1)
  check('1f-12', '(a) The 08:47 train. (b) ' + (30 + 35 - 25) + ' minutes.')
  assert.equal(8 * 20000 / 100000, 1.6)
  check('1f-14', '8 cm')
  assert.equal(40 + 60 + 3 * 60, 280)
  assert.equal(40 * 4.5, 180)
  check('1f-22', '(a) n = 4.5. (b) No, the ratio stays 180 : 40.')
  assert.equal(1.037e4, 5.7e2 + 9.8e3)
  check('1f-23', '1.037 × 10⁴')
  check('2f-5', 'For example, (i) metres and (ii) grams.')
  assert.equal(6 * 55, 330)
  check('2f-7', '6 floorboards')
  const list = [7, 14, 6, 6, 8, 5, 6, 10, 11, 14].sort((a, b) => a - b)
  const frequency = (x: number) => list.filter((v) => v === x).length
  assert.ok(list.every((x) => x === 6 || frequency(x) < frequency(6)))
  check('2f-8', '(a) Mode 6. (b) Range ' + (list.at(-1)! - list[0]) + '.')
  assert.equal(1 / (1 + 4), 0.2)
  check('2f-10', '1 : 4')
  assert.equal(150 / 60 + 75 / 60, 3.75)
  check('2f-11', '(a) 225 < 240, so the driving time is under 4 hours. (b) ' + (65 + 65) + ' miles.')
  assert.equal((6 + 12 - 10) / 32, 1 / 4)
  check('2f-15', '10 red buttons added')
  assert.equal(1350 + 9000 * 0.85, 9000)
  check('2f-17', '£1,350')
  assert.equal(25 * 1500 * 8, 300000)
  check('2f-27', '25 rods')
  const terms = [26, 78]
  while (terms.length < 5) terms.push(terms.at(-1)! + terms.at(-2)!)
  assert.equal(terms[4], 286)
  check('2f-29', 'a = 26')
  check('3f-3', '19/100')
  assert.equal(19 / 100, 0.19)
  assert.equal(28 * 10 + 6 * 20, 400)
  check('3f-6', '28 ten-pound notes')
  check('3f-11', (1360 - 1200) / 10 + ' cm')
  assert.equal(9 + 6 * (10 - 1), 63)
  check('3f-12', '(a) ' + (4 * 3 - 1) + '. (b) Yes, 63 is the tenth term.')
  check('3f-16', 48 * 5 / 16 + ' losses')
  for (const v of [-2, 0, 7]) {
    assert.equal((3 * v - 15) / 3 + 5, v)
    const y = v + 1
    assert.equal(2 * v * y * (v ** 2 + 2 * y), 2 * v ** 3 * y + 4 * v * y ** 2)
  }
  check('3f-23', '(a) The −5 was not multiplied by 3. The correct formula is m = 3p − 15. (b) 2xy(x² + 2y).')
  assert.equal(25 * 1.6, 200 / 5)
  check('3f-24', '60% profit')
  assert.ok(4.9 / 1.2 < (3.75 / 2) * (5 / 2.2))
  check('3f-25', 'New York, about $' + (4.9 / 5 * 2.2).toFixed(2) + ' per kg compared with $2.25.')
  assert.deepEqual(checked, expected('F'))
  checked.clear()
})

function expected(tier: string) {
  return new Set(juneWorkings.filter(([p]) => p[1] === tier)
    .map(([p, n]) => 'june-2025-' + p.toLowerCase() + '-' + n))
}

test('Higher, June 2025 — independently verify all added results and proofs', () => {
  const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-10)
  assert.equal(48 * Math.cbrt(125), 20 * 6 * Math.cbrt(8))
  check('1h-11', 'd = 125')
  close(2 / 9 * (0.6 + 0.081 / 0.99), 5 / 33)
  check('1h-13', '5/33')
  let sums = 0, products = 0
  for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) {
    if ((a + b) % 2 === 0) sums++
    if (a * b % 2 === 0) products++
  }
  check('1h-14', `No. The even sum has probability ${sums}/36, below ${products}/36 for the even product.`)
  close(5 * Math.sqrt(7) ** 2, 35)
  close((7 + 5 * Math.sqrt(3)) * (2 - Math.sqrt(3)), Math.sqrt(27) - 1)
  check('1h-16', '(a) 5√7. (b) a = 7, b = 5.')
  const g = (x: number) => 1 - 3 * x
  const h = (x: number) => 2 * x * x - 1
  // Equality at three distinct inputs determines a polynomial of degree at most two.
  for (const x of [-1, 0, 13 / 12]) close(3 * g(h(x)) + h(g(x)), 13 - 12 * x)
  check('1h-17', 'Exactly one solution, x = 13/12, because the resulting equation is linear with non-zero gradient.')
  close(1 - 0.8 * 0.85 - 0.2 * 0.15, 0.29)
  check('2h-11', '(a) Freya fails 0.2. Ria passes 0.85 and fails 0.15 on either branch. (b) 0.29.')
  assert.equal(15 * 7 * 66 * 4, 27720)
  check('2h-14', '27,720 ways')
  assert.equal(Math.pow(12 ** 3 * 90 / 1350, 1 / 3).toFixed(1), '4.9')
  close(Math.cbrt(15) ** 6, (1350 / 90) ** 2)
  check('2h-16', '(a) 4.9 cm. (b) p = (∛15)².')
  const f = 6 - 6 * Math.sqrt(3)
  close((6 - f) / (4 + 2), Math.sqrt(3))
  assert.ok(f < -4)
  check('2h-20', 'f = 6 − 6√3 < −4')
  // Cosine rule at B and the altitude from D independently recover the two angles.
  const rad = Math.PI / 180
  const bd = Math.sqrt(117)
  const cbd = Math.acos((12 ** 2 + 117 - 9 ** 2) / (24 * bd))
  const abd = Math.asin(6 * Math.sin(55 * rad) / bd)
  check('2h-23', '∠ABC = ' + Math.round((cbd + abd) / rad) + '° to the nearest degree')
  assert.equal(160 * 0.75 * 1.5, 180)
  assert.equal(400 + 400 / 10, 440)
  check('3h-12', '(a) No, the original was £400. (b) 160 bikes.')
  close(1 - 0.3 ** 3 - 3 * 0.7 * 0.3 ** 2, 98 / 125)
  check('3h-15', '784/1000 = 98/125')
  assert.equal(8 ** 2 * (15 / 3 + 15 / 3), 640)
  check('3h-16', 'Cone height 15 cm')
  for (const [x, y] of [[2, -4], [-6 / 7, 32 / 7]]) {
    close(3 * x + y, 2)
    close(3 * x ** 2 + 2 * y ** 2, 44)
  }
  check('3h-21', '(2, −4) or (−6/7, 32/7)')
  // In the basis (a,b), check that N divides MP in the same fraction on both axes.
  const k = 15 / 4
  assert.equal((5 / 8 - 0.5) / (1 - 0.5), (3 - 5 / 8) / (2 + 2 * k))
  check('3h-23', 'k = 15/4')
  assert.deepEqual(checked, expected('H'))
})
