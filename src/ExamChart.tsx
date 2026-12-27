import { ExamDiagram } from './ExamDiagram'
import { bars, boxes } from './workings/charts'

export function ExamChart({ id }: { id: string }) {
  const box = boxes[id]
  if (box) {
    const [min, low, median, high, max] = box
    const x = (n: number) => 20 + 280 * (n - min) / (max - min)
    return (
      <svg class="exam-sketch" role="img" width="320" viewBox="0 -6 320 94"
        aria-label={'Box plot. Minimum, lower quartile, median, upper quartile and maximum are ' + box.join(', ')}>
        <g stroke="var(--teal)" stroke-width="2">
          <path d={`M20 20v30m0 -15H${x(low)} M300 20v30m0 -15H${x(high)}`} />
          <rect x={x(low)} y="12" width={x(high) - x(low)} height="46" fill="var(--teal)" fill-opacity="0.12" />
          <path d={`M${x(median)} 12v46`} />
        </g>
        {box.map(n => <text key={n} x={x(n)} y={n === high && x(max) - x(high) < 34 ? 7 : 77} text-anchor="middle">{n}</text>)}
      </svg>
    )
  }
  const chart = bars[id]
  if (!chart) return <ExamDiagram id={id} />
  const { heights } = chart
  const edges = 'edges' in chart ? chart.edges : null
  const scale = 134 / Math.max(...heights)
  const x = (i: number) => 16 + 288 * (edges
    ? (edges[i] - edges[0]) / (edges[edges.length - 1] - edges[0])
    : i / heights.length)
  const inset = edges ? 0 : 12
  const title = edges ? 'Frequency density' : 'Frequency'
  const labels = 'categories' in chart ? chart.categories : heights.map((_, i) => chart.edges[i] + '–' + chart.edges[i + 1])
  return (
    <svg class="exam-sketch" role="img" width="320" viewBox={edges ? '0 0 320 232' : '0 0 320 212'}
      aria-label={title + ('axis' in chart ? ' by ' + chart.axis : '') + '. ' + labels.map((name, i) => name + ' has height ' + heights[i]).join('. ')}>
      <text x="16" y="13">{title}</text>
      <path d="M16 24V178H304" fill="none" stroke="var(--body)" />
      {heights.map((height, i) => {
        const mid = (x(i) + x(i + 1)) / 2
        return (
          <g key={labels[i]} text-anchor="middle">
            <rect x={x(i) + inset} y={178 - height * scale} width={x(i + 1) - x(i) - inset * 2}
              height={height * scale} fill="var(--teal)" fill-opacity="0.2" stroke="var(--teal)" stroke-width="2" />
            <text x={mid} y={171 - height * scale}>{height}</text>
            {!edges && <text x={mid} y="198">{labels[i]}</text>}
          </g>
        )
      })}
      {'axis' in chart && <text x="160" y="221" text-anchor="middle">{chart.axis}</text>}
      {edges?.map((edge, i) => <text key={edge} x={x(i)} y="198" text-anchor="middle">{edge}</text>)}
    </svg>
  )
}
