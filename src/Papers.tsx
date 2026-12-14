import { useState } from 'preact/hooks'
import type { Level } from '../engine/index.ts'
import { External } from './Learning'
import { resources, type Board } from './resources'

const boards = {
  AQA: { code: '8300', calculator: [2, 3], nonCalculator: [1] },
  'Pearson Edexcel': { code: '1MA1', calculator: [2, 3], nonCalculator: [1] },
  OCR: { code: 'J560', calculator: [1, 3], nonCalculator: [2] },
}
const years = ['2024', '2023', '2022', '2019', '2018']

export function Papers({ level }: { level: Level }) {
  const [board, setBoard] = useState('All boards')
  const [higher, setHigher] = useState(level >= 2)
  const [year, setYear] = useState(years[0])
  const [type, setType] = useState('All papers')
  const tier = higher ? 'Higher' : 'Foundation'
  const papers = resources.filter(
    (r) => r.type === 'papers' && (board === 'All boards' || board === r.provider),
  )
  return (
    <>
      <h1>Exam practice</h1>
      <p>Choose a summer series to see which paper codes to look for in the official archives.</p>
      <div class="filters">
        <label>
          Exam board
          <select value={board} onChange={(e) => setBoard(e.currentTarget.value)}>
            {['All boards', ...Object.keys(boards)].map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Exam tier
          <select value={tier} onChange={(e) => setHigher(e.currentTarget.value === 'Higher')}>
            <option>Foundation</option>
            <option>Higher</option>
          </select>
        </label>
        <label>
          Year
          <select value={year} onChange={(e) => setYear(e.currentTarget.value)}>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </label>
        <label>
          Paper type
          <select value={type} onChange={(e) => setType(e.currentTarget.value)}>
            <option>All papers</option>
            <option>Calculator</option>
            <option>Non-calculator</option>
          </select>
        </label>
      </div>
      <div class="cards" aria-live="polite">
        {papers.map((resource) => {
          const name = resource.provider as Board
          const spec = boards[name]
          return (
            <section key={name} class="panel archive">
              <h2>{name}</h2>
              <p>
                June {year} · {tier} · {spec.code}
              </p>
              {['Non-calculator', 'Calculator']
                .filter((label) => type === 'All papers' || type === label)
                .map((label) => (
                  <div key={label}>
                    <strong>{label}</strong>
                    <p>
                      {(label === 'Calculator' ? spec.calculator : spec.nonCalculator)
                        .map((n) => {
                          if (name === 'OCR') return 'J560/0' + (n + (higher ? 3 : 0))
                          const suffix = n + (higher ? 'H' : 'F')
                          return name === 'AQA' ? '8300/' + suffix : '1MA1/' + suffix
                        })
                        .join(' and ')}
                    </p>
                  </div>
                ))}
              <External resource={resource} />
            </section>
          )
        })}
        {!papers.length && <p>No verified archive available for this board.</p>}
      </div>
      <section class="panel notes">
        <h2>How to use these codes</h2>
        <p>
          Open the board’s website, choose GCSE Mathematics and look for the June {year} question paper
          and mark scheme with the same code. Set the filters again on the board’s site. Archives change
          and some papers need school access.
        </p>
        <p>
          The tier here is a suggestion. Check with your teacher if you’re unsure which exam you’re
          taking.
        </p>
      </section>
    </>
  )
}
