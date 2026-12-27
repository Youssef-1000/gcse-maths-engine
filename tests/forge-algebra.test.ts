import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answerValue, checkAnswer, checkModel } from '../engine/forge/algebra.ts'
import { families } from '../engine/forge/families.ts'
import type { Puzzle } from '../engine/forge/types.ts'

const tickets = families.find(f => f.id === 'tickets')!.generate(0)

// The checker must reason about the model itself, even without an answer key.
function model(...equations: string[]): Puzzle {
  return { ...tickets, equations, answers: [], mistakes: [] }
}

function accepts(puzzle: Puzzle, ...examples: string[]) {
  for (const line of examples) {
    const result = checkModel(puzzle, [line])
    assert.equal(result.ok, true, line + ' → ' + result.message)
  }
}

function rejects(puzzle: Puzzle, ...examples: string[]) {
  for (const line of examples) {
    const result = checkModel(puzzle, [line])
    assert.equal(result.ok, false, line)
    assert.ok(result.message.trim(), line)
  }
}

test('Forge accepts the story, side swaps, rearrangements, implicit products and a chosen letter', () => {
  assert.deepEqual(tickets.equations, ['3x+4=31'])
  accepts(tickets,
    '3x + 4 = 31', '31 = 4 + 3x', '3x = 27', '31 − 4 = 3x', 'x+x+x=27',
    '3(x)+4=31', '3×x+4=31', '3·x=31-4', '31−3x=4', '3x−27=0',
    '31 - 3x - 4 = 0', 'x=(31-4)÷3', '(31-4)/3=X', 'x=31/3-4/3',
    'x=27/3', '6x+8=62', '3[x + 4/3] = 31', '1/3(31−4)=x',
  )
  assert.equal(checkModel(tickets, ['3x=27']).kind, 'rearranged')
  assert.equal(checkModel(tickets, ['31=4+3x']).kind, 'model')
  assert.ok(checkModel(tickets, ['31−3n=4'], 'n').ok)
  assert.ok(checkModel(tickets, ['3T=27'], 't').ok)
  assert.equal(checkModel(tickets, ['3x=27'], 'n').kind, 'variable')
  assert.equal(checkModel(tickets, ['3n=27'], 'word').kind, 'variable')
  assert.equal(checkModel(tickets, ['3xy=27']).kind, 'variable')
})

test('Forge requires modelling evidence even if the numerical answer happens to work', () => {
  rejects(tickets,
    '9', 'x=9', '9=x', 'x=9.00', '18=2x', 'x+0=9', 'x−9=0', '2(x−9)=0', '2x+4=22',
    'x=18/2', 'x/1=9', '9=x*1', 'x=9+0', 'x+4−4=9', 'x−x+x=9',
    '31=31', '3*9+4=31', '3x+4=3x+4', '0x=0', 'x=x+1',
  )
  assert.equal(checkModel(tickets, ['2x=18']).kind, 'modelling')
  assert.equal(checkModel(tickets, ['x−x=0']).kind, 'identity')
  assert.equal(checkModel(tickets, ['x=x+1']).kind, 'impossible')
  assert.equal(checkModel(tickets, ['3x+4']).kind, 'equality')

  const winter = model('x+13=4')
  accepts(winter, 'x=4−13', '13=4−x', '4−x=13', '2x+26=8')
  rejects(winter, 'x=−9', '−9=x', 'x+9=0', 'x+0=−9', 'x+13−13=−9', 'x=-9/1', 'x=-9*1')
  accepts(model('x+7+2=2(x+2)'), '7=x+2', 'x=7−2')
  accepts(model('17+2(x-1)=37'), 'x−1=10')
  accepts(model('7(x+2)+4=123'), 'x+2=17', 'x=17−2', '7x+18=123')
})

test('Forge gives specific feedback only for the corresponding mistake', () => {
  for (const line of ['3(x+4)=31', '31 = 12+3x']) {
    const result = checkModel(tickets, [line])
    assert.equal(result.kind, 'misconception')
    assert.match(result.message, /booking fee/)
  }
  assert.equal(checkModel(tickets, ['3x+1=32']).kind, 'mismatch')
  assert.match(checkModel(tickets, ['3x-4=31']).message, /Check the left side/)
  assert.match(checkModel(tickets, ['31=3x-4']).message, /Check the right side/)
  // An authoring error must never cause incorrect feedback on a valid model.
  const dupe = { ...tickets, mistakes: [{ equation: '3x=27', feedback: 'Whoops' }] }
  accepts(dupe, '3x=27')
})

test('Forge handles percentages, unit conversions, denominators and fractional results exactly', () => {
  accepts(model('0.75x=30'), '.75x=30', 'x−25%x=30', '75%x=30', '75x/100=30', '3x=120',
    '75x=3000', 'x=30÷.75', 'x=30/(3/4)')
  accepts(model('(13+19+x)/3=18'), '13+19+x=3*18', 'x=54−32')
  accepts(model('x-x/3-x/4=75'), '12x−4x−3x=900', '5x=900', 'x=900/5')
  const ratio = model('4x/3−x=35')
  rejects(ratio, 'x=105', 'x=105*1', '1x=105', 'x=105÷1')
  accepts(ratio, '4x−3x=105', 'x=35×3')
  const taps = model('x/4+x/5=1')
  accepts(taps, '9x=20', '5x+4x=20', 'x=(4×5)/(4+5)', 'x=20/(4+5)', 'x×(1/4+1/5)=1')
  rejects(taps, 'x=20/9', '20/9=x', 'x=(−20)/(−9)', 'x=20.0/9')
  assert.ok(checkAnswer('20/9', '20/9'))
  assert.ok(checkAnswer('(40÷9)/2', '20/9'))
  assert.ok(checkAnswer('0.1+0.2', '.3'))
  assert.ok(checkAnswer('4×(-3)', '−12'))
  assert.ok(checkAnswer('−2²', '-4'))
  assert.ok(checkAnswer('(-2)^2', '4'))
  assert.ok(checkAnswer('2^3/4', '2'))
  assert.ok(checkAnswer('1/2(3+5)', '4'))
  assert.ok(!checkAnswer('0.333333333333', '1/3'))
  assert.ok(!checkAnswer('1/0', '0'))
  assert.ok(!checkAnswer('x-x+9', '9'))
  assert.ok(!checkAnswer('3=3', '3'))
})

test('Forge protects quadratic roots and only uses domain-specific rewrites supplied by the author', () => {
  const shape = model('x(x+4)=12')
  accepts(shape, 'x²+4x=12', 'x^2+4x−12=0', '(x−2)(x+6)=0', '12−x²=4x', '2x²+8x=24')
  rejects(shape, 'x=2', 'x=−6', 'x²+4=12', 'x(x+3)=10', 'x²=4', 'x²+4x=11.99999999999')
  assert.equal(checkModel(shape, ['x=2']).kind, 'missing')
  assert.equal(checkModel(tickets, ['x²=81']).kind, 'extra')
  assert.equal(checkModel(tickets, ['(x−9)²=0']).kind, 'modelling')
  assert.equal(checkModel(shape, ['(x²+4x−12)/(x+6)=0']).kind, 'domain')
  const square = model('(x+8)^2=9x^2')
  accepts(square, 'x²+16x+64=9x²', 'x²−2x−8=0')
  rejects(square, 'x+8=3x', 'x²+64=9x²', 'x=4')
  const positive = { ...square, alternatives: ['x+8=3x'] }
  accepts(positive, 'x+8=3x', '2x=8', '3x−x=8')
  rejects(positive, 'x=4', 'x=−2', 'x+8=−3x')
})

test('Forge checks two independent equations in either order, keeping both conditions visible', () => {
  const pair = model('x+y=7', '2x+3y=18')
  for (const lines of [
    ['7=x+y', '18=3y+2x'], ['18−3y=2x', 'x=7−y'], ['x+1.5y=9', '2y+2x=14'],
  ]) assert.ok(checkModel(pair, lines).ok)
  assert.equal(checkModel(pair, ['x+y=7']).kind, 'count')
  assert.equal(checkModel(pair, ['x+y=7', '2y+2x=14']).kind, 'dependent')
  assert.equal(checkModel(pair, ['x=3', 'y=4']).kind, 'modelling')
  assert.equal(checkModel(pair, ['x=3', 'y=5']).kind, 'system')
  assert.equal(checkModel(pair, ['x+y=7', 'y=4']).kind, 'modelling')
  assert.equal(checkModel(pair, ['x+y=7', 'xy=12']).kind, 'degree')
  assert.equal(checkModel(pair, ['x+y=7', 'y²=16']).kind, 'degree')
})

test('Forge refuses malformed input and arithmetic outside the supported language', () => {
  rejects(tickets, '', '4=', '=4', '3x+4==31', '3x=27=27', '+', '3x+', '31=3(x+4',
    '3(x]+4=31', '()=1', '3x--4=31', '3x++4=31', '3*x**2=27', '3x/−1=−27',
    '3x=2 7', 'x3=27', '3x=27..', '3x=2.7.0', 'x²²=9', 'x^=9', 'x^2^3=9',
    '3x+4=Infinity', '3x=NaN', '3x=2.7e1', 'globalThis.alert(1)=x', '3x=27;{}',
    'x=__proto__', 'x=constructor()', 'x=<script>', 'x=9\u200b')
  for (const [line, kind] of [
    ['(3x+4)/0=31', 'division'], ['x/(4−4)=9', 'division'], ['x/(x−x+1)=9', 'domain'],
    ['3x/x=3', 'domain'], ['x=0^0', 'domain'], ['x^0=1', 'degree'], ['x³=729', 'degree'],
    ['x^9999999999=9', 'degree'], ['x*x*x=729', 'degree'], ['x=' + '9'.repeat(16), 'limit'],
    ['x=' + '('.repeat(13) + '9' + ')'.repeat(13), 'limit'], ['x=' + '1+'.repeat(43) + '1', 'limit'],
    ['x=(((99999999999999^4)^4)^4)', 'limit'], ['x=' + '('.repeat(100_000), 'limit'],
  ]) assert.equal(checkModel(tickets, [line]).kind, kind, line.slice(0, 60))
})

test('Forge recognises independently expanded and rearranged models over signed integer inputs', () => {
  for (const a of [2, 3, 5, 7]) for (let b = -12; b <= 12; b++) for (const x of [-7, -1, 0, 3, 9]) {
    const c = a * (x + b)
    const p = model(a + '(x+(' + b + '))=' + c)
    accepts(p, a + 'x+(' + a*b + ')=' + c, c + '−(' + a*b + ')=' + a + 'x')
    rejects(p, a + 'x+(' + a*b + ')=' + (c+1), 'x=' + x)
    const quadratic = model('x(x+(' + b + '))=' + x*(x+b))
    accepts(quadratic, '(x−(' + x + '))(x+(' + (x+b) + '))=0')
    rejects(quadratic, '(x−(' + x + '))(x+(' + (x+b+1) + '))=0')
  }
})

test('Forge identifies invalid numerical input separately from the sign of a valid value', () => {
  for (const s of ['', 'x', '9=9', '2+', '1/(3−3)', '1 2', '1e100', '3^300'])
    assert.equal(answerValue(s), 'invalid', s)
  for (const s of ['−1', '1−2', '−2²', '3÷(−4)', '(2−5)/8'])
    assert.equal(answerValue(s), 'negative', s)
  for (const s of ['0', '−0', '2', '0.1+0.2−0.3', '(-2)²', '20/9'])
    assert.equal(answerValue(s), 'nonnegative', s)
})

test('Forge handles a sequence of conversions without giving credit for cancelling decorations', () => {
  accepts(model('20/100*x=4.8'), 'x=4.8/20*100')
  accepts(model('30/100*x=30'), 'x=30/30*100', 'x=30*100/30')
  accepts(model('x/10+x/14=1'), '6x=35', '12x=70', '24x=140', 'x=10*14/(10+14)')
  rejects(model('x/10+x/14=1'), 'x=35/6', 'x=1*(35/6)')
  accepts(model('x-x/4-x/8=200'), '20x=6400')
  accepts(model('0.8x=124'), 'x=124/80*100')
  accepts(model('4x/3−x=35'), 'x=35*3/(4−3)')
  accepts(model('x-x/3-x/4=75'), 'x=75/5*12')
  accepts(model('1.03*1.01*x=936.27'), 'x=936.27/1.01/1.03')
  rejects(model('x/4+x/5=1'), 'x=1*(20/9)', 'x=(20/9)*1')
  rejects(model('2+1.5x=3+1.3x'), 'x=1*(5)', 'x=5*1')
  rejects(model('(102+117+x)/3=110'), 'x=111/3*3', 'x=3*(111/3)')
  rejects(model('10/100*x=3'), 'x=30*3/3', 'x=3*30/3')
  rejects(tickets, 'x=9*3/3', 'x=3*9/3')
})
