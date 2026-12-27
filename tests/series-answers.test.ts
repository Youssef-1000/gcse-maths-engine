import { test } from 'node:test'
import assert from 'node:assert/strict'
import { topicExercises } from '../src/topic-exercises.ts'
import { juneWorkings } from '../src/june-2025-workings.ts'
import { plots } from '../src/workings/plots.ts'
import { bars } from '../src/workings/charts.ts'

// Compact review keys for the 444 additions. Each string lists significant
// results in part order. A | separates results with explanatory text between
// them. Measurements and examples lock one accepted choice, not every answer
// Pearson accepts. These regression keys complement the original PDF review.
const byId = new Map(topicExercises.map(q => [q.id, q]))
const checked = new Set<string>()
function paper(ref: string, results: Record<number, string | number>) {
  for (const [number, expected] of Object.entries(results)) {
    const id = ref + '-' + number
    const q = byId.get(id)
    assert.ok(q?.hint && q.steps.length >= 2 && q.steps.every(s => s.trim()), id)
    assert.ok(!checked.has(id), id)
    let rest = q.answer
    for (const part of String(expected).split('|')) {
      const start = rest.indexOf(part)
      const before = rest.slice(0, start)
      const after = rest.slice(start + part.length)
      if (/^\d/.test(part)) assert.doesNotMatch(before, /[\d−.]$/, id)
      if (/\d$/.test(part)) assert.doesNotMatch(after, /^(?:\d|\.\d)/, id)
      assert.ok(start >= 0, id + ' expected ' + expected + ' in ' + q.answer)
      rest = rest.slice(start + part.length)
    }
    checked.add(id)
  }
}

test('verified results across all 30 papers, including drawings and multi-part questions', () => {
  paper('june-2025-1f', {
    7: '8, 3|£9.60|40p', 20: '0.4|150', 21: '2, −2, −4, −4, −2, 2|Upward|−0.5, −4.25',
    25: '−(3/4)x + 3',
  })
  paper('june-2025-2f', {
    9: 180-85-30, 13: 'n³|k = 6', 14: '60°|165°|No', 22: '6 bags|7 bags', 24: '10,000', 25: 405*6-2060,
  })
  paper('june-2025-3f', {
    9: '−2, 1|1, 2|5, 0', 13: 360-120-90-45, 14: '115°|30 km', 15: '87/200|12%',
    20: '0.2650780261|0.27', 21: 'y⁸|e⁶|3x³ + 5x|n² + 3n − 10', 27: 630, 29: 44.9,
  })
  paper('june-2025-1h', {
    7: '6 − 3m|x ≥ 10|2.5 < y < 4', 8: 'AA|6 cm', 9: '90° anticlockwise|−1, 0|1, 0|3, 0|1, 2',
    12: '10 m/s²|acceleration|220 m', 15: 130/400,
  })
  paper('june-2025-2h', { 15: 'Open|2, 1|2, 3|4, 1|y < 3x − 2', 19: '17°', 22: '0, −2|5|0, 3|0, −7' })
  paper('june-2025-3h', {
    10: 12.6, 11: 'n = 2|16m⁸', 13: 'E, C, B, H', 18: '9, 5, 4|11, 7, 15|32|17|47/67', 20: '57°',
  })

  paper('november-2024-1f', {
    1: 25/100, 2: 2*10, 3: 15*10, 4: 9*3, 6: 500-30-10*45, 7: '9.5|Acute|32°',
    8: '3, 1|3, −4|0, 2', 9: '11|3/10|5/9|1.25 : 1', 10: '1, 0|1, −1|3, −2|4, 0|y = 1',
    11: '110, 70, 100, 280|90, 80, 50, 220|200, 150, 150, 500|1/5', 13: '8|Subtract 3',
    14: '5 cm|126 cm²', 15: '3(2a + 5)|y = 2', 16: '£15.50', 17: 'No|2 litres', 18: 682,
    19: '75|increases', 20: '2⅓|2¼', 21: '180 − 4e', 22: '10 minutes|Overestimate', 23: '55°',
  })
  paper('november-2024-2f', {
    1: '17/100', 3: '0.05, 0.5, 0.507, 0.57', 5: 3, 6: 10, 7: '12|6|¼', 8: 'No|6 ÷ 2 = 3',
    9: '3 : 5', 10: '120 cm', 11: '6xy|5d − 3e', 12: '£15', 13: 'AC = AB|isosceles',
    14: '2 km|3 pm, 5|5 pm, 5|6:30 pm, 0', 15: 3.5, 16: 'Box B', 17: '265.05|8,000',
    18: 'Enlargement|2|0, 0', 19: '5w(3w − 1)|Open at −2|closed at 4', 22: 'Zurich',
    24: '5, 0, −3, −4, −3, 0, 5|Upward', 25: 'Yes|11.84%|10.77%', 26: '240 cm²',
  })
  paper('november-2024-3f', {
    1: 700, 3: '2 and 8', 4: '−7, −3, 0, 4, 6', 5: 1.5, 8: '49.90|30|417.31|771.45', 9: 118,
    10: '19|08:11', 11: '16 km|48 miles', 13: 300, 14: 324, 15: '9.9|No|10', 16: '2×3²×7|42',
    17: '130, 12|150, 28|170, 30|190, 22|210, 8', 18: '340,200|8.026 × 10⁻¹', 19: 'bisects ABC',
    20: '0.3|0.7|0.49', 21: '45.6%', 22: 'A|higher median|wider range', 23: '10.2 ≤ t < 10.3',
    24: '14.3 cm', 25: '14x⁵y⁶|m⁻⁶', 26: '£247.40', 27: '−2x + 3',
  })
  paper('november-2024-1h', {
    8: '4.5 m', 9: '8, 25, 34, 42, 74|Yes|30%', 10: '10|1/8',
    11: 'swapped|2(m − 1)(m + 1)|(a + b)(x − y)', 13: 'x = 7', 16: '3√5|(32 − 9√3)/11',
    17: '100°', 19: 0.204, 20: 'y + (√3)x = 4',
  })
  paper('november-2024-2h', {
    9: '80°|90°', 10: '−2.5|−6', 11: 'Enlargement|2/3|−4, −2', 12: 5.9, 13: 'No|49|square-root',
    14: 180, 15: '5n² + 2n − 4|1.2', 16: '2.8|1.4', 17: '2/y|k = 2', 19: '60|1 significant',
    20: 10.8, 21: '−6|3.5',
  })
  paper('november-2024-3h', {
    7: '10.2 ≤ t < 10.3', 10: '£55', 11: '304°', 13: '18.9 cm²', 16: '7, 3.5', 17: '56.0 cm²',
    19: '6 cm', 21: 'Reflection|x-axis|90, 3', 23: '3p, −9p² − 7|0, −7',
  })

  paper('june-2024-1f', {
    2: '30%', 3: 'Reflex', 5: 8, 6: '£1.50', 8: '50°|around a point', 9: '16|19|10',
    11: '3|32|30 ÷ (3 + 2) − 4 = 2', 12: '6 cm', 13: '1|2/3', 15: '64|36|11 minutes faster',
    17: 3.5, 21: '2 2/15|1 11/24', 22: 'Yes|75 > 68|improves', 23: '10, 11, 13, 14, 16, 17|5/9',
    24: '€40|Underestimate', 25: '1.5x + 3|5x + 1', 26: '7.5%', 28: 'x ≤ −4',
  })
  paper('june-2024-2f', {
    3: 0.31, 4: 35, 5: 2, 6: '10|2 full squares and three quarters|18', 7: '8.7 cm|67°|hexagon',
    8: '2, 1|0, −2|−4, 2', 9: '£379.86', 10: 'HHH, HHT, HTH, HTT, THH, THT, TTH, TTT',
    11: 'No|1/4', 12: '280 g', 13: '6cd|−5', 14: '12 km/h|Yes|five minutes', 16: '170 g|35 ounces',
    17: 'inside the circle|nearer C', 18: '£12', 19: '0.5170189759|0.52', 21: '2×3²×5|36',
    22: '4 hours', 23: 70, 24: '6, 2, 0, 0, 2, 6|0.5|−1.6|2.6', 25: 'Yes|7 : 7 : 7',
    26: 'AD ∥ BC|trapezium', 28: '100 < w ≤ 150|152 g',
  })
  paper('june-2024-3f', {
    1: '23/100', 2: '8 m', 3: 30, 4: '3a', 6: '32 km|2.5 cm', 7: 'Bus|5', 8: 'No|2030',
    9: '£498|£2', 11: '6 hours', 12: '23, 29 and 31', 13: '33, 27, 34, 94|35, 45, 33, 113|68, 72, 67, 207',
    15: '15% of 88', 16: 'm⁴|5x + 2y', 17: '180 g|300 g|75 g', 18: '−4, −2|−2, −2|−1, −4|−5, −4|y = 3',
    20: '1 : 3', 22: 21, 23: '53,000|0.000074|3.42×10⁷', 26: '2 g/cm³',
    27: '0.6, 0.4|0.55, 0.45|0.33', 28: '63 minutes', 29: '15|h = 3p + 5',
  })
  paper('june-2024-1h', {
    8: '2.8 kg', 10: '3|−4', 11: '90° clockwise|−4, 1', 12: 'H|F|J', 13: '2, 3.5, 4.4, 2, 0.8|67/150',
    14: '6x³ − 23x² − 38x + 15', 15: '15π cm²', 19: '2 : 5', 20: '35/6', 21: '2.5 cm',
    22: 'sine cycle|210°, 330°', 23: 'k = −5',
  })
  paper('june-2024-2h', {
    8: '35 m', 9: '7.25|No|7.3495', 10: 1.25, 11: '7, 28, 43, 54, 60|Rising|3.6 kg|9 parcels',
    14: '−2.5 m/s²|79 m', 16: '−5 < x < 3/4', 17: '12 : 15 : 5', 18: '5/28', 19: '[(8k + 10)b − a]/18|No',
  })
  paper('june-2024-3h', {
    8: '5|8', 10: '8x/3 + 4x/3 = 4x', 11: '25, 35, 40, 47, 62|Sunday|higher|more spread',
    14: '£4,400', 15: '(a − 3)/5|(3k − 1)(k + 4)|(2 − x)/x', 16: '−6|4|1/3', 17: '1.331 m',
    18: '52.5 cm²', 20: '3.5|−0.5|8', 21: '3 < π < 2√3',
  })

  paper('november-2023-1f', {
    3: '12a', 4: '40°', 5: 60, 6: '2,300 ml', 8: '11|7|6|Castle|11, 7, 6', 9: '9/22|7/11|0',
    10: 'Yes|150 g', 11: 'base 6|height 9', 12: '26|13|−11', 13: '23p',
    14: '−2, −9|0, −1|2, 7', 15: '£450', 16: 'passes by 3', 17: '3⅗', 18: 15.12,
    19: '1 and 1/25|2⁶', 20: '2²×3×13|26', 21: '3.5 cm|falls by 2.5 cm to 1 cm',
    22: 'perpendicular|P|90°', 23: '144°', 24: '2,400 g',
  })
  paper('november-2023-2f', {
    1: '3 and 6', 2: '9/10', 3: '700 cm', 4: 4**2, 6: '£12.50', 8: 'Yes|£11.50',
    9: 'WP, WS, WC, BP, BS, BC, GP, GS, GC', 10: '3 : 5', 11: 'Unlikely|Evens', 12: '111 miles',
    14: '£6.95', 15: '£60.48', 16: '24 people', 17: '0 2 8|2 2 3 7 8|0 0 3 4 6 8|1 7',
    18: '1.882086168|1.88', 19: '78°', 20: '4, 0, −2, −2, 0, 4|0.5, −2.25', 21: 'Reflection|y = −x',
    22: '13y − 1|3x(2x + 5)|(f − 11)/3', 23: '35%', 25: 'x = 11', 26: '£21', 28: '65 minutes', 29: '32.2 cm',
  })
  paper('november-2023-3f', {
    1: 0.35, 2: '8,100', 3: '−6', 4: '2/7', 5: 0.9, 6: 'Two symbols|Year 8 by 9', 7: 144,
    8: 'Subtract 6|73|12|odd', 9: '5 complete weeks', 10: 'Pentagon|112.5 cm', 12: '10:55', 13: '20h³|7y',
    14: '6/11, 0.558, 0.56, 57%, 7/12', 15: '64|57|7|36|25|11|57/64', 19: '8 cm by 7 cm',
    20: '4.68 × 10⁵|0.0005037', 22: '24.6°C|No|25°C|30°C', 23: 'Open at −3|closed at 4|4',
    24: '4 packs|5 boxes', 25: 20, 26: '7 hours 56 minutes', 27: '864 cm²|36 cm²', 29: '15.6 cm',
  })
  paper('november-2023-1h', {
    8: '£1,100', 9: '1.25x|1.25', 11: '300, 780, 900, 1,200, 1,300|60 days', 12: '−2x/3 − 1',
    13: '187.5 cm³', 15: '25 m/s', 16: '4.5 million|Yes|5%', 18: '1/3', 19: '18°|162°|−20',
    21: '13|7.2, 10.8|−7.2, −10.8', 22: '3 + √2',
  })
  paper('november-2023-2h', {
    8: '1.85 ≤ x < 1.95', 9: 'x³ + 8x² + x − 42', 10: '0.13|0.94, 0.06|0.73, 0.27|0.9649',
    11: 'D, A, B, C', 13: '723/9,990|241/3,330', 14: 0.48, 15: '3|4.5|1.4|18.5 s',
    16: '56.0 cm²', 17: 'between 1 and 2|6/(x² + 2)|1.4496', 18: 'equal and parallel|parallelogram',
    19: '17|(x + 1)/2', 20: '(6x + 37)/(6x − 42)', 21: 98,
  })
  paper('november-2023-3h', {
    10: '5(k − p)/2', 11: '12 m²', 13: '0.075|60 cm|35 cm|Outdoor|greater',
    15: 'SAS', 16: '1/120', 17: '(x − 4)² − 13|4, −13|0.449|−1.59|2/3',
    18: '7, −10|7, −4|4, −4|−7, 9', 19: '2.03 × 10³ cm³', 20: '4, 6|2, 6|−2, −4|6, −4',
    21: '27°', 22: 'Yes|exceeds £8.20', 23: '3 : 5', 24: '12.2°',
  })

  paper('june-2023-1f', {
    1: 0.38, 2: '3/10', 3: 0.5, 4: '−4', 7: '2, 4 and 5', 8: '310°|50°|acute',
    9: '5, 2|4, −2|1, 3|0, −4', 10: 'Yes|60p', 11: '248|£11,000|Overestimate', 12: 7,
    13: '5a|19 − 2b + 5c|2(4d − 3)', 14: '27%|2/7|No|100', 16: '750 g', 17: '27.5%',
    18: '5b + 28c', 19: '8n − 13', 20: 56.4, 21: '4⅞', 22: '125 cm³',
    23: '2.5, 8|7.5, 24|12.5, 13|17.5, 11|22.5, 4', 24: '3, 5, 7|1, 9|4|2, 6, 8, 10|7/10',
    25: 'Positive|3.5 months', 26: '£1,200', 27: '3 N/cm²', 29: 4**(-6+9-1),
  })
  paper('june-2023-2f', {
    2: '7/10', 3: '900 cm', 4: '12t', 5: 100, 6: '0|½', 7: '9.3 cm|106°|Isosceles',
    8: '96 km', 9: '28|4 : 9', 10: '£6|14:00', 11: '1,060 kg|140 kg', 12: 'Rising diagonal|y-axis',
    13: 800, 14: 864, 15: 'spinner', 16: '98 km', 17: 540, 18: '£45|9p',
    19: '150|45, 105|90|65, 25|30%', 20: '1.76527923|1.6', 21: '2²×3×5', 22: 'No|16 red',
    23: '4|Closed at −4|open at 1|g < 25', 24: 1.25, 25: '168 kg', 26: '12.65 ≤ d < 12.75',
    27: 'Rachel|£2,596', 28: 'B, D, E, C, A',
  })
  paper('june-2023-3f', {
    1: '3,107', 2: '30%', 3: '4m', 4: '4 kg', 5: '−5, −2, 3, 7, 9', 6: '14 cm²|18 cm',
    7: 'Evens|Certain|0.6', 9: '6|8|7|9|1|5', 10: 'Yes|11:55', 12: 'Merit|24',
    13: '30 minutes|10 miles|13:30, 35|15:00, 35|16:00, 0|35 mph', 14: '1.3p', 15: 175,
    16: '90° anticlockwise|0, 0', 17: '5.5 cm|065°', 18: 'x = 4', 19: 'y = 2.5',
    20: 'm⁶|x¹³|4p³ + 12p²', 21: '11,533 g|More|12,211 g', 22: 'AD = CD|isosceles',
    24: '63|15,876', 25: '65 days', 26: '1, −3|−0.7|2.7', 27: '648 g',
    28: '1 : 50|56,250×10⁻³, 0.005625×10⁵, 5,625, 5.625×10⁴',
  })
  paper('june-2023-1h', {
    10: '140°', 11: '3x⁷y²', 12: '31/36', 13: 'y = 80', 14: '4⁻²|5', 15: 'k = 3',
    16: '10√2 cm', 18: '30p/kg|54p/kg', 19: 'x = 7', 20: '(5x − 2)²|x ≥ 2/5|55',
    21: '71°', 23: '(10√3 + 27)/39', 24: '−5/2 < x < 4/3',
  })
  paper('june-2023-2h', {
    10: '1/16|n > 60', 11: '−2|1.5', 12: '40.2 cm', 13: '58.5°', 14: '(x + 2)/(2x + 1)|≠ 3|≠ −1/2',
    15: 'n² + 3n − 1', 16: '1.2|120 students', 18: '17 : 20', 19: '46.989°', 20: '(3a + 2b)/5',
    21: '−3, −4|−2, −3|−1, −3|0, −4|0, 0|1, 1|2, 1|3, 0',
    22: '1 − (4/5)ⁿ − (1/5)ⁿ', 24: '4(2 + √2)a²',
  })
  paper('june-2023-3h', {
    9: '56%', 10: '3.1 cm', 11: '169, 174, 177, 180, 186|taller|same IQR',
    12: 'x³ − 3x² − 13x + 15', 13: '(n + 1)²', 14: '19.9 cm²', 15: '(a − b)(a + b)|(2²⁰ − 1)(2²⁰ + 1)',
    16: '6, −2|8, 4|4, 4', 17: '18 m/s|2.5 seconds', 18: '98.8 cm²', 19: '0, 1',
    20: '61/495', 21: '−3/2|−2', 22: 'b = 3a', 23: 'No|−25/3, 0', 24: '(5x² − 23x + 50)/(9x² − 3x)',
  })
  const prior = new Set(juneWorkings.map(([paper, n]) => 'june-2025-' + paper.toLowerCase() + '-' + n))
  const batch = topicExercises.filter(q => q.hint && !prior.has(q.id))
  assert.equal(checked.size, 444)
  assert.deepEqual(checked, new Set(batch.map(q => q.id)))
  assert.equal(batch.filter(q => q.lastPage > q.firstPage).length, 20)
})

test('calculator results, finance, bounds and iterative approximations', () => {
  function contains(id: string, value: string) {
    assert.ok(byId.get(id)!.answer.includes(value), id + ' expected ' + value)
  }
  for (const [id, value] of [
    ['june-2025-3f-20', (4210 - 2953) / (982 + 3760)],
    ['june-2024-2f-19', Math.sqrt(35.2 + 1.7**3) / (4.6**2 - 8.91)],
    ['november-2023-2f-18', 1660 / 882],
    ['june-2023-2f-20', (25 - Math.sqrt(43.87)) / 10.41],
  ] as const) {
    // Use ten significant figures, suppressing trailing zeros as on a calculator.
    contains(id, String(Number(value.toPrecision(10))))
  }
  const growth = (start: number, rate: number) => Math.round(start * (1 + rate)**2)
  contains('june-2023-2f-27', (growth(160000, .015) - growth(150000, .04)).toLocaleString('en-GB'))
  for (const ratio of [432.5/7.4, 437.5/7.2])
    contains('november-2024-2h-19', String(Number(ratio.toPrecision(1))))
  const update = (x: number) => 6 / (x*x + 2)
  contains('november-2023-2h-17', update(update(1.45)).toFixed(4))
  const degrees = 180 / Math.PI
  contains('june-2023-2h-19', (degrees * Math.asin(9.25/12.65)).toFixed(3))
  contains('june-2023-2h-13', (110 - degrees * Math.asin(15*Math.sin(70/degrees)/18)).toFixed(1))
  const top = 3 * 6/10
  // Direct frustum formula instead of subtracting curved cone areas.
  contains('june-2023-3h-18', (Math.PI * ((3 + top)*4 + top**2 + 9)).toFixed(1))
})

test('inverse checks for algebra, counting and probability', () => {
  for (const root of [8, -0.5]) assert.equal((root + 2)**2, (root - 4)*(3*root + 1))
  for (const x of [3, 5, 6, 9]) {
    const counters = Array.from({ length: 3*x }, (_, i) => i < x ? 0 : i < x + 5 ? 1 : 2)
    let matching = 0
    for (const [i, colour] of counters.entries())
      for (const [j, other] of counters.entries()) if (i !== j && colour === other) matching++
    assert.equal(matching / (counters.length * (counters.length - 1)), (5*x*x - 23*x + 50)/(9*x*x - 3*x))
    assert.equal((x - 1)*(x + 3)*(x - 5), x**3 - 3*x*x - 13*x + 15)
  }
  assert.equal(87*94 + 87*6 + 13*73, 9649)
  assert.equal(9 + 5 + 4 + 11 + 7 + 15 + 32 + 17, 100)
  assert.equal((15 + 32) / (9 + 11 + 15 + 32), 47/67)
  assert.equal(3 * (241/3330), 723/3330)
  assert.equal((10000 - 10) * (241/3330), 723)
  assert.equal((1000 - 10) * (61/495), 122)
})

test('diagrams have valid references, scales, labelled axes and points inside the plot', () => {
  for (const [id, chart] of Object.entries(plots)) {
    assert.ok(byId.get(id)?.hint && chart.label, id)
    const { x: [left, right], y: [bottom, top] } = chart
    assert.ok((chart.labels || left <= 0) && right >= 0 && bottom <= 0 && top >= 0, id)
    for (const [x, y] of [...chart.paths.flat(), ...(chart.dots ?? [])])
      assert.ok(x >= left && x <= right && y >= bottom && y <= top, id)
  }
  for (const [id, b, c] of [
    ['june-2025-1f-21', 1, -4], ['november-2024-2f-24', 0, -4],
    ['june-2024-2f-24', -1, 0], ['november-2023-2f-20', -1, -2], ['june-2023-3f-26', -2, -2],
  ] as const) {
    for (const [x, y] of plots[id].paths[0])
      assert.ok(Math.abs((x + b/2)**2 - b*b/4 + c - y) < 1e-10)
  }
  for (const [x, y] of plots['june-2024-1h-23'].dots!) {
    assert.equal(x*x + y*y, 125)
    assert.equal(3*x - y, 5)
  }
  for (const [x, y] of plots['june-2025-2h-22'].paths[0])
    assert.ok(Math.abs(x*x + (y + 2)**2 - 25) < 1e-10)
  for (const [x, y] of plots['june-2024-1h-22'].dots!)
    assert.ok(Math.abs(Math.sin(x * Math.PI / 180) - y) < 1e-10)
})

test('areas of the histogram bars recover the original frequencies', () => {
  const frequencies: Record<string, number[]> = {
    'june-2025-1h-15': [30, 100, 120, 150],
    'november-2024-2h-16': [11, 14, 15, 14, 6],
    'june-2024-1h-13': [20, 70, 22, 30, 8],
    'november-2023-2h-15': [3, 10, 15, 9, 7],
    'june-2023-2h-16': [32, 36, 28, 24],
  }
  for (const [id, chart] of Object.entries(bars)) {
    assert.ok(byId.has(id))
    if ('edges' in chart) {
      assert.equal(chart.edges.length, chart.heights.length + 1)
      assert.deepEqual(chart.heights.map((h, i) => h * (chart.edges[i+1] - chart.edges[i])), frequencies[id])
    } else assert.equal(chart.heights.length, chart.categories.length)
  }
})
