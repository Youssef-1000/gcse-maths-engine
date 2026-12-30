import { bank, type Card } from '../../engine/scroll/bank'
import type { Draw } from '../../engine/scroll/model'
import { facts } from '../../engine/scroll/recall'
import { Diagram } from '../gauntlet/Diagram'

function Plot({ graph: g }: { graph: NonNullable<Card['graph']> }) {
  const pts = g.flat
    ? [
        [0, 0],
        [2, g.rise],
        [2 + g.run, g.rise],
        [5 + g.run, g.rise + 2],
      ]
    : [
        [0, 1],
        [g.run, 1 + g.rise],
      ]
  const x = (n: number) => 42 + n * 31,
    y = (n: number) => 149 - 15 * n
  const line = pts.map(([a, b]) => x(a) + ',' + y(b)).join(' ')
  return (
    <svg
      class="sr-plot"
      viewBox="0 0 320 190"
      role="img"
      aria-label={
        (g.flat ? 'Time in minutes, distance in kilometres' : 'x, y') +
        '. Line through ' +
        pts.map((a) => '(' + a.join(', ') + ')').join(', ')
      }
    >
      <g font-size="13" fill="currentColor" text-anchor="middle" font-weight="650">
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i}>
            <path d={'M42 ' + y(i) + 'H290 M' + x(i) + ' 29V149'} stroke="currentColor" opacity=".16" />
            <text x={x(i)} y="164">
              {i}
            </text>
            <text x="28" y={y(i) + 4}>
              {i}
            </text>
          </g>
        ))}
        <path d="M42 24V149H298" stroke="currentColor" stroke-width="1.5" fill="none" />
        <text x={g.flat ? 68 : 42} y="15">
          {g.flat ? 'Distance (km)' : 'y'}
        </text>
        <text x="166" y="182">
          {g.flat ? 'Time (minutes)' : 'x'}
        </text>
      </g>
      {g.flat && <polygon points={line + ' ' + x(5 + g.run) + ',149'} fill="var(--teal)" opacity=".1" />}
      <polyline points={line} stroke="var(--teal)" stroke-width="3.5" fill="none" />
      {pts.map(([a, b]) => (
        <circle
          key={a}
          cx={x(a)}
          cy={y(b)}
          r="4"
          fill="var(--teal)"
          stroke="var(--surface)"
          stroke-width="1.2"
        />
      ))}
    </svg>
  )
}

function Symbols({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\^\([^()]+\)|\^[0-9?]+)/)
        .map((part, i) => (i % 2 ? <sup key={i}>{part.slice(1).replace(/[()]/g, '')}</sup> : part))}
    </>
  )
}

function Scatter({ x, y }: NonNullable<Card['scatter']>) {
  const points = [
    [65, 98], [80, 84], [92, 92], [105, 73], [127, 82], [136, 55],
    [150, 64], [166, 46], [187, 55], [194, 30], [217, 37], [237, 20],
  ]
  return (
    <svg class="sr-plot" viewBox="0 0 290 143" role="img" aria-label={x + ' and ' + y + ' showing positive correlation'}>
      <path d="M49 35H250 M49 65H250 M49 95H250 M99 10V119 M149 10V119 M199 10V119 M249 10V119" stroke="currentColor" opacity=".2" />
      <path d="M49 8V119H256" fill="none" stroke="currentColor" stroke-width="1.75" />
      {points.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.8" fill="var(--teal)" stroke="var(--surface)" stroke-width=".8" />)}
      <g fill="currentColor" font-size="13" font-weight="680" text-anchor="middle">
        <text x="151" y="137">{x[0].toUpperCase() + x.slice(1)}</text>
        <text transform="translate(34 66) rotate(-90)">{y[0].toUpperCase() + y.slice(1)}</text>
      </g>
    </svg>
  )
}

export function question(draw: Draw, recall: boolean) {
  const fact = recall ? facts.find(f => f.id === draw.id)! : undefined
  const item = recall ? undefined : bank.find(f => f.id === draw.id)!
  const card = fact ?? item!.make(draw.seed)
  return { card, fact, item, code: fact?.code ?? item!.code }
}

export function Visual({ card, hideDiagram, preview }: {
  card: Card; hideDiagram?: boolean; preview?: boolean
}) {
  return (
    <>
      <div class="sr-silk" aria-hidden="true">
        <div class="sr-reflection" />
        <div class="sr-reflection" />
      </div>
      {card.scatter && <Scatter {...card.scatter} />}
      {card.graph && <Plot graph={card.graph} />}
      {card.diagram && !hideDiagram && <Diagram diagram={card.diagram} preview={preview} />}
      {!preview && card.formula && <div class="sr-maths"><Symbols text={card.formula} /></div>}
    </>
  )
}
