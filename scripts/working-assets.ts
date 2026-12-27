import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'
import type { Explanation, Exercise } from '../src/exercise-catalogue.ts'
import { topicExercises } from '../src/topic-exercises.ts'

type Paper = Record<number, Explanation>
type Row = [number, number, number, string, boolean]
type Reference = Pick<Exercise, 'session' | 'paper'> & { file: string; rows: Row[] }

// This runs once in the client build. Keep the data in the static HTML for
// readers without JavaScript, and keep it out of the initial script bundle.
export function workingAssets(): Plugin {
  return {
    name: 'paper-workings',
    apply: 'build',
    load(id) {
      if (!id.endsWith('/src/exercise-catalogue.ts')) return
      const groups = new Map<string, typeof topicExercises>()
      for (const q of topicExercises) {
        const key = q.id.slice(0, q.id.lastIndexOf('-'))
        const entries = groups.get(key) ?? []
        entries.push(q)
        groups.set(key, entries)
      }
      const index: Reference[] = []
      for (const [key, entries] of groups) {
        const { session, paper } = entries[0]
        const data: Paper = {}
        const rows: Row[] = []
        for (const { number, firstPage, lastPage, topic, hint, steps, answer } of entries) {
          if (data[number]) throw Error('Duplicate question in ' + key)
          data[number] = { hint, steps, answer }
          rows.push([number, firstPage, lastPage, topic, Boolean(hint)])
        }
        const source = JSON.stringify(data)
        const digest = createHash('sha256').update(source).digest('hex').slice(0, 12)
        const file = 'assets/working-' + key + '-' + digest + '.json'
        this.emitFile({ type: 'asset', fileName: file, source })
        index.push({ session, paper, file, rows })
      }
      return `export const catalogue = ${JSON.stringify(index)}.flatMap(({session, paper, file, rows}) =>
        rows.map(([number, firstPage, lastPage, topic, hasHint]) => ({
          id: (session.replace(' ', '-') + '-' + paper + '-' + number).toLowerCase(),
          tier: paper[1] === 'F' ? 'Foundation' : 'Higher',
          session, paper, number, firstPage, lastPage, topic, file, hasHint
        })))`
    },
  }
}
