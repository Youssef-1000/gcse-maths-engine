import assert from 'node:assert/strict'
import test from 'node:test'
import { families } from '../engine/forge/families.ts'
import { solveTip } from '../engine/forge/solve-tips.ts'

test('every Equation Forge family has a distinct solving prompt without numerical spoilers', () => {
  const seen = new Set<string>()
  for (const family of families) {
    const puzzle = family.generate(0)
    const tip = solveTip(puzzle)
    assert.ok(tip.trim() && tip.length <= 130, family.id)
    assert.doesNotMatch(tip, /[\d=]/, family.id)
    assert.ok(!puzzle.hints.includes(tip), family.id)
    assert.ok(!seen.has(tip), family.id)
    seen.add(tip)
  }
})
