import { plots, range, type Point, type Sketch } from './workings/plots'
import { ExamChart } from './ExamChart'

function ticks(a: number, b: number, step: number) {
  return range(0, Math.floor((b - a) / step)).map(i => a + i * step)
}

const reciprocal: Point[] = range(4, 64).map((i) => [i / 16, 16 / i])
const sketches: Record<string, Sketch> = {
  'june-2024-3f-19': {
    label: 'A straight line from (−2, −8) to (3, 7) crossing the y-axis at −2.',
    x: [-4, 4],
    y: [-9, 8],
    paths: [
      [
        [-2, -8],
        [3, 7],
      ],
    ],
    dots: [
      [-2, -8],
      [0, -2],
      [3, 7],
    ],
  },
  'june-2025-2f-28': {
    label: 'A U-shaped curve with its lowest point at (0, 2).',
    x: [-4, 4],
    y: [-1, 7],
    paths: [range(-40, 40).map((i) => [i / 20, 2 + (i / 20) ** 2])],
    dots: [
      [-1, 3],
      [0, 2],
      [1, 3],
    ],
  },
  'november-2021-3f-28': {
    label: 'A reciprocal curve in the first and third quadrants approaching both axes.',
    x: [-4, 4],
    y: [-4, 4],
    paths: [reciprocal, reciprocal.map(([x, y]) => [-x, -y])],
  },
  'june-2023-1f-28': {
    label: 'Two straight lines crossing at (6, −2).',
    x: [-1, 10],
    y: [-6, 4],
    paths: [
      [
        [-1, 1.5],
        [10, -4],
      ],
      [
        [4, -5],
        [10, 4],
      ],
    ],
    dots: [[6, -2]],
  },
  'june-2024-2h-13': {
    label: 'The shaded quadrilateral is bounded by the four solid lines, including x = 2 and y = −3.',
    x: [-4, 4],
    y: [-4, 4],
    closed: true,
    paths: [
      [
        [-2, -3],
        [2, -3],
        [2, 0],
        [4 / 7, 15 / 7],
      ],
    ],
  },
  'june-2024-3h-12': {
    label: 'An enlarged triangle below and to the left of the origin, opposite the smaller original.',
    x: [-7, 4],
    y: [-7, 4],
    closed: true,
    paths: [
      [
        [-2, -4],
        [-2, -6],
        [-6, -4],
      ],
      [
        [1, 2],
        [1, 3],
        [3, 2],
      ],
    ],
  },
}

export function ExamSketch({ id }: { id: string }) {
  const sketch = sketches[id] ?? plots[id]
  if (!sketch) return <ExamChart id={id} />
  const {
    x: [left, right],
    y: [bottom, top],
    label,
    paths,
    closed,
    dots,
  } = sketch
  const unit = Math.min(28, 280 / (right - left), 282 / (top - bottom))
  const sx = sketch.chart ? 264 / (right - left) : unit
  const sy = sketch.chart ? 176 / (top - bottom) : unit
  const [xt, yt] = sketch.ticks ?? [1, 1]
  const pad = sketch.chart ? 30 : 24
  const width = (right - left) * sx + 2 * pad
  const height = (top - bottom) * sy + 2 * pad + (sketch.labels ? 13 : 0)
  const X = (x: number) => pad + (x - left) * sx
  const Y = (y: number) => pad + (top - y) * sy
  return (
    <svg
      role="img"
      aria-label={label}
      class="exam-sketch"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
    >
      {ticks(left, right, xt).map((x) => (
        <g key={x}>
          <line
            x1={X(x)}
            x2={X(x)}
            y1={Y(bottom)}
            y2={Y(top)}
            stroke={x === (sketch.labels ? left : 0) ? 'var(--body)' : 'var(--line)'}
          />
          <text x={X(x)} y={Y(bottom) + 14} text-anchor="middle">
            {x}
          </text>
        </g>
      ))}
      {ticks(bottom, top, yt).map((y) => (
        <g key={y}>
          <line
            y1={Y(y)}
            y2={Y(y)}
            x1={X(left)}
            x2={X(right)}
            stroke={y === 0 ? 'var(--body)' : 'var(--line)'}
          />
          <text y={Y(y) + 4} x={X(left) - 6} text-anchor="end">
            {y}
          </text>
        </g>
      ))}
      {sketch.labels ? (
        <>
          <text x={width / 2} y={height - 7} text-anchor="middle">{sketch.labels[0]}</text>
          <text x={pad} y="16">{sketch.labels[1]}</text>
        </>
      ) : (
        <>
          <text x={X(right) + 6} y={Y(0) + 4}>x</text>
          <text x={X(0)} y={Y(top) - 7} text-anchor="middle">y</text>
        </>
      )}
      {paths.map((points, i) => (
        <path
          key={i}
          d={'M' + points.map(([x, y]) => X(x) + ' ' + Y(y)).join(' L') + (closed ? ' Z' : '')}
          fill={closed ? 'var(--teal)' : 'none'}
          fill-opacity={0.15}
          stroke={i ? 'var(--ink)' : 'var(--teal)'}
          stroke-width={2.5}
          stroke-dasharray={i || sketch.strict ? '6 3' : undefined}
        />
      ))}
      {dots?.map(([x, y]) => (
        <circle key={x + '/' + y} cx={X(x)} cy={Y(y)} r={4} fill="var(--ink)" />
      ))}
    </svg>
  )
}
