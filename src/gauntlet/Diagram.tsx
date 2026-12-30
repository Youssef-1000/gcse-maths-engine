import { ThemeButton } from '../SiteControls'
import { Bike, X, ZoomIn } from 'lucide-preact'
import { useRef } from 'preact/hooks'
import type { DiagramData } from '../../engine/gauntlet/types'

const blue = 'var(--diagram-blue)', teal = 'var(--diagram-teal)', gold = 'var(--diagram-gold)'
const shape = { stroke: blue, 'stroke-width': 2, fill: 'var(--diagram-fill)' }
const radians = (n: number) => n * Math.PI / 180

function drawing(d: DiagramData) {
  switch (d.kind) {
    case 'strip': {
      const width = 264 / d.total
      return {
        label: `Strip of ${d.total} equal parts with ${d.filled} shaded.`,
        height: 68,
        art: Array.from({ length: d.total }, (_, i) =>
          <rect key={i} x={18 + i * width} y="14" width={width - 3} height="40" rx="3"
            fill={i < d.filled ? teal : 'none'} stroke={i < d.filled ? teal : blue} stroke-width="1.5" />),
      }
    }
    case 'pictogram':
      return {
        label: `Top row of ${d.icons} bike symbols. One symbol represents ${d.value} bikes.`,
        height: 94,
        art: <>
          {Array.from({ length: d.icons }, (_, i) =>
            <Bike key={i} x={150 - d.icons * 16 + i * 32} y={8} width={30} height={30} color={teal} />)}
          <path d="M58 48H242" stroke={blue} opacity=".35" />
          <Bike x={85} y={55} width={30} height={30} color={teal} />
          <text x="170" y="76">= {d.value} bikes</text>
        </>,
      }
    case 'angle': {
      const point = (r: number, degrees: number) =>
        [150 + r * Math.cos(radians(degrees)), 110 - r * Math.sin(radians(degrees))] as const
      const [x, y] = point(70, d.degrees / 2)
      const [a, b] = point(62, (180 + d.degrees) / 2)
      return {
        label: `Adjacent angles of ${d.degrees}° and an unknown angle on a straight line.`,
        height: 124,
        art: <>
          <path d={`M18 110H282M150 110L${point(94, d.degrees)}`} {...shape} fill="none" />
          <path d="M112 110A38 38 0 0 1 188 110" stroke={teal} fill="none" stroke-width="1.6" />
          <text x={x} y={y + 5}>{d.degrees}°</text>
          <text x={a} y={b + 5} fill={gold}>?</text>
        </>,
      }
    }
    case 'rectangle':
      return {
        label: `Rectangle ${d.width} by ${d.height}.`,
        height: 125,
        art: <>
          <rect x="60" y="12" width="157" height="80" {...shape} />
          <text x="139" y="115">{d.width}</text>
          <text x="251" y="57">{d.height}</text>
        </>,
      }
    case 'bars':
      return {
        label: `Books read by classes A, B and C respectively: ${d.counts.join(', ')}. Each interval represents ${d.step}.`,
        height: 144,
        art: <>
          {Array.from({ length: 9 }, (_, i) => <g key={i}>
            <path d={`M65 ${116 - i * 13}h173`} stroke={blue} opacity={i === 0 ? 1 : .35} />
            <text x="48" y={120 - i * 13} font-size="12">{i * d.step}</text>
          </g>)}
          {d.counts.map((n, i) => <g key={i}>
            <rect x={79 + i * 57} y={116 - 13 * n / d.step} width="30" height={13 * n / d.step} fill={teal} />
            <text x={94 + i * 57} y="136">{'ABC'[i]}</text>
          </g>)}
          <text transform="translate(21 64) rotate(-90)" font-size="14">Books</text>
        </>,
      }
    case 'corner': {
      const x = 236 - 172 * d.cutWidth / d.width
      const y = 16 + 86 * d.cutHeight / d.height
      return {
        label: `A shaded rectangle ${d.width} by ${d.height} with a ${d.cutWidth} by ${d.cutHeight} rectangle cut out at the top right.`,
        height: 132,
        art: <>
          <path d="M64 16H236V102" stroke={blue} stroke-dasharray="4 4" fill="none" />
          <path d={`M64 16H${x}V${y}H236V102H64Z`} {...shape} />
          <text x="150" y="124">{d.width}</text><text x="40" y="64">{d.height}</text>
          <text x={(236 + x) / 2} y={y + 19}>{d.cutWidth}</text>
          <text x={x - 14} y={13 + y / 2}>{d.cutHeight}</text>
        </>,
      }
    }
    case 'table':
      return {
        label: d.rows.map(row => row.join(', ')).join('. ') + '.',
        height: d.rows.length * 30 + 16,
        art: d.rows.map((row, i) => <g key={i}>
          {row.map((cell, j) => {
            const w = 166 / (row.length - 1)
            const x = j === 0 ? 9 : 115 + (j - 1) * w
            const width = j === 0 ? 106 : w
            return <g key={j}>
              <rect x={x} y={8 + i * 30} width={width} height="30"
                fill={i === 0 || j === 0 ? 'var(--diagram-fill)' : 'var(--canvas)'} stroke="#6b93af" />
              <text x={x + width / 2} y={28 + i * 30} fill={cell === '?' ? gold : 'currentColor'}>{cell}</text>
            </g>
          })}
        </g>),
      }
    case 'triangle': {
      const width = d.angle === '60°' ? 56 : 162
      const left = 150 - width / 2, right = 150 + width / 2
      const angle = radians(Number.parseInt(d.angle ?? '0'))
      const labels = [d.base && 'base ' + d.base, d.height && 'vertical side ' + (d.height === '?' ? 'unknown' : d.height),
        'hypotenuse ' + (d.hypotenuse === '?' ? 'unknown' : d.hypotenuse), d.angle && 'left angle ' + d.angle]
      return {
        label: 'Right-angled triangle, ' + labels.filter(Boolean).join(', ') + '.',
        height: 140,
        art: <>
          <path d={`M${left} 110H${right}V14Z`} {...shape} />
          <path d={`M${right - 10} 110V100H${right}`} fill="none" stroke={blue} />
          <text x={150} y="132">{d.base}</text><text x={right + 32} y="68">{d.height}</text>
          <text x="127" y="39" fill={gold}>{d.hypotenuse}</text>
          {d.angle && <>
            <path d={`M${left + 20} 110a20 20 0 0 0 ${20 * Math.cos(angle) - 20} ${-20 * Math.sin(angle)}`} fill="none" stroke={teal} />
            <text x={left + (width === 56 ? 34 : 50)} y={width === 56 ? 94 : 105} font-size="13">{d.angle}</text>
          </>}
        </>,
      }
    }
    case 'circle': {
      const half = radians(Number.parseInt(d.angle ?? '0') / 2)
      const x = 127 + 56 * Math.cos(half), dy = 56 * Math.sin(half)
      return {
        label: `Circle of radius ${d.radius}` + (d.angle ? ` with a ${d.angle} sector.` : '.'),
        height: 136,
        art: <>
          <circle cx="127" cy="68" r="56" {...shape} />
          {d.angle && <>
            <path d={`M127 68L${x} ${68 - dy}A56 56 0 0 1 ${x} ${68 + dy}Z`} stroke={teal} stroke-width="2" fill="#14675f" />
            <text x="161" y="73" font-size="14" fill="white">{d.angle}</text>
          </>}
          <path d="M71 68H127" stroke={teal} stroke-width="2" />
          <text x="99" y="59">{d.radius}</text>
        </>,
      }
    }
    case 'tangent':
      return {
        label: `A tangent through P${d.point} meets the positive horizontal axis at T. OP is a radius perpendicular to PT.`,
        height: 140,
        art: <>
          <path d="M30 71H263M97 5V136" stroke={blue} opacity=".6" />
          <circle cx="97" cy="71" r="50" {...shape} fill="none" />
          <path d="M97 71L127 31M111 19L211 94" stroke={teal} stroke-width="2" fill="none" />
          <path d="M121 39l8 6 6 -8" fill="none" stroke={teal} />
          <circle cx="127" cy="31" r="3" fill={gold} />
          <text x="84" y="90">O</text><text x="172" y="22">P{d.point}</text>
          <text x="178" y="91">T</text><text x="272" y="77">x</text>
        </>,
      }
    case 'vector': {
      const t = d.parts[0] / (d.parts[0] + d.parts[1])
      const x = 135 + 105 * t, y = 28 + 84 * t
      return {
        label: `Triangle OAB. D lies on AB with AD to DB in the ratio ${d.parts.join(' to ')}. OD joins the origin to D.`,
        height: 140,
        art: <>
          <path d="M51 112L135 28L240 112Z" {...shape} />
          <path d={`M51 112L${x} ${y}`} stroke={teal} stroke-width="2" />
          <circle cx={x} cy={y} r="3" fill={gold} />
          <text x="135" y="19">A</text><text x="241" y="133">B</text><text x="45" y="133">O</text>
          <text x={x + 12} y={y - 6} fill={gold}>D</text>
        </>,
      }
    }
  }
}

export function Diagram({ diagram, preview }: { diagram: DiagramData; preview?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { label, height, art } = drawing(diagram)
  const sketch = ['rectangle', 'triangle', 'tangent', 'vector', 'corner', 'circle'].includes(diagram.kind)
  const below = diagram.kind === 'rectangle' || diagram.kind === 'corner'
  const description = label + (sketch ? ' Not to scale.' : '')
  const svg = (large: boolean) => (
    <svg viewBox={`0 0 300 ${height}`} role="img" aria-label={description} fill="currentColor"
      font-size="16" text-anchor="middle" font-weight="650" stroke-linejoin="round"
      style={{ display: 'block', margin: 'auto', width: '100%', maxHeight: large ? '75dvh' : '140px' }}>
      {art}
      {sketch && <text x={below ? 250 : 44} y={below ? height - 9 : 15} font-size="12" fill="var(--body)">Not to scale</text>}
    </svg>
  )
  if (preview) return <div class="g-diagram">{svg(false)}</div>
  return <>
    <div class="g-diagram">
      {svg(false)}
      <button type="button" aria-haspopup="dialog" aria-label="Enlarge diagram" onClick={() => ref.current?.showModal()}>
        <ZoomIn aria-hidden="true" size={16} color={blue} />
      </button>
    </div>
    <dialog ref={ref} aria-label="Enlarged diagram" class="diagram-dialog"
      onClick={e => { if (e.target === e.currentTarget) ref.current?.close() }}>
      <div class="diagram-tools">
        <ThemeButton className="icon dialog-theme" />
        <button type="button" class="icon" autoFocus aria-label="Close diagram"
          onClick={() => ref.current?.close()}><X size={20} /></button>
      </div>
      {svg(true)}
    </dialog>
  </>
}
