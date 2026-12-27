// Run separately from the lightweight tests. Only production modules and
// the independent checks are imported. All samples are reproducible offline.
import { families } from '../engine/forge/families.ts'
import { verifySeed } from '../tests/forge-checks.ts'

// Give every family the same baseline coverage. Sample one high-variety
// family per difficulty more deeply to exercise over 100,000 distinct stories.
const deeper = new Set(['target', 'packs', 'arena'])
let total = 0
const distinct = new Set<string>()
let illustrated = 0
let misconceptions = 0
let equalities = 0
console.log('Family | Difficulty | Samples | Distinct stories | With diagrams')
for (const family of families) {
  const samples = deeper.has(family.id) ? 40960 : 4096
  const stories = new Set<string>()
  let diagrams = 0
  for (let seed = 0; seed < samples; seed++) {
    const q = verifySeed(family, seed)
    stories.add(q.story)
    total++
    if (q.picture) diagrams++
    misconceptions += q.mistakes?.length ?? 0
    equalities += q.steps.join('').split('=').length - 1
  }
  for (const story of stories) distinct.add(story)
  illustrated += diagrams
  console.log([family.id, family.difficulty, samples, stories.size, diagrams].join(' | '))
}
console.log('Verified', total, 'instances from', families.length, 'families and', distinct.size, 'distinct stories.')
console.log('Checked', illustrated, 'illustrated puzzles and', misconceptions, 'misconception examples.')
console.log('Verified', equalities, 'equalities in the worked steps.')
