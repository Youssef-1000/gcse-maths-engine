import { range } from './workings/plots'

function NumberLine({ start, end = 4, includeLeft = false }: {
  start: number
  end?: number
  includeLeft?: boolean
}) {
  const x = (n: number) => 160 + n * 28
  return (
    <svg role="img" aria-label={`The interval is ${includeLeft ? 'closed' : 'open'} at ${start} and ${includeLeft ? 'open' : 'closed'} at ${end}.`}
      class="exam-sketch" width="320" viewBox="0 0 320 80">
      <path d="M12 40H308" stroke="var(--body)" />
      {range(-5, 5).map(n => (
        <g key={n}>
          <path d={`M${x(n)} 36v8`} stroke="var(--body)" />
          <text x={x(n)} y="62" text-anchor="middle">{n}</text>
        </g>
      ))}
      <path d={`M${x(start)+5} 20H${x(end)-5}`} stroke="var(--teal)" stroke-width="3" />
      <circle cx={x(start)} cy="20" r="5" stroke="var(--teal)" stroke-width="2" fill={includeLeft ? 'var(--teal)' : 'none'} />
      <circle cx={x(end)} cy="20" r="5" stroke="var(--teal)" stroke-width="2" fill={includeLeft ? 'none' : 'var(--teal)'} />
    </svg>
  )
}

export function ExamDiagram({ id }: { id: string }) {
  switch (id) {
    case 'june-2023-2f-23': return <NumberLine start={-4} end={1} includeLeft />
    case 'november-2024-2f-19': return <NumberLine start={-2} />
    case 'november-2023-3f-23': return <NumberLine start={-3} />
    case 'november-2023-2h-10':
      return (
        <svg role="img" class="exam-sketch" width="320" viewBox="0 0 320 190"
          aria-label="First test pass 0.87, fail 0.13. After passing, pass 0.94 or fail 0.06. After failing, pass 0.73 or fail 0.27.">
          <path d="M69 51L9 95L69 139 M171 51L226 24M171 51L226 78 M171 139L226 112M171 139L226 166"
            fill="none" stroke="var(--teal)" stroke-width="2" />
          <text x="77" y="55">Pass 0.87</text><text x="77" y="143">Fail 0.13</text>
          <text x="234" y="28">Pass 0.94</text><text x="234" y="82">Fail 0.06</text>
          <text x="234" y="116">Pass 0.73</text><text x="234" y="170">Fail 0.27</text>
        </svg>
      )
    case 'june-2025-3h-18':
      return (
        <svg role="img" class="exam-sketch" width="320" viewBox="0 0 320 258" text-anchor="middle"
          aria-label="Only C, T and H contain 9, 5 and 4 respectively. CT only 11, CH only 15, TH only 7. All three 32, none 17.">
          <rect x="3" y="3" width="314" height="252" rx="8" fill="none" stroke="var(--body)" />
          <g stroke="var(--teal)" fill="var(--teal)" fill-opacity="0.08" stroke-width="2">
            <circle cx="116" cy="96" r="74" /><circle cx="204" cy="96" r="74" /><circle cx="160" cy="169" r="74" />
          </g>
          <text x="33" y="38">C</text><text x="287" y="38">T</text><text x="232" y="230">H</text>
          <text x="91" y="86">9</text><text x="226" y="86">5</text><text x="160" y="203">4</text>
          <text x="160" y="73">11</text><text x="111" y="141">15</text><text x="209" y="141">7</text>
          <text x="160" y="121">32</text><text x="33" y="230">17</text>
        </svg>
      )
    case 'june-2023-1f-24':
      return (
        <svg role="img" class="exam-sketch" width="320" viewBox="0 0 320 190" text-anchor="middle"
          aria-label="A only contains 3, 5 and 7. Both sets contain 1 and 9. B only contains 4. Outside are 2, 6, 8 and 10.">
          <rect x="3" y="3" width="314" height="184" rx="8" fill="none" stroke="var(--body)" />
          <g stroke="var(--teal)" fill="var(--teal)" fill-opacity="0.08" stroke-width="2">
            <circle cx="116" cy="84" r="68" /><circle cx="204" cy="84" r="68" />
          </g>
          <text x="33" y="38">A</text><text x="287" y="38">B</text>
          <text x="92" y="88">3, 5, 7</text><text x="160" y="88">1, 9</text>
          <text x="228" y="88">4</text><text x="160" y="175">2, 6, 8, 10</text>
        </svg>
      )
    case 'november-2024-3f-19':
      return (
        <svg role="img" class="exam-sketch" width="320" viewBox="0 0 320 200"
          aria-label="Angle bisector construction. Draw an arc from B. From its two cuts draw equal arcs and join their crossing to B.">
          <g fill="none" stroke="var(--body)" stroke-width="1.5">
            <path d="M224 20L32 100L224 180" />
            <path d="M94.4 53.2a78 78 0 0 1 0 93.6 M182 70a78 78 0 0 1 -15.6 46.8 M182 130a78 78 0 0 0 -15.6 -46.8" />
            <path d="M32 100H295" stroke="var(--teal)" stroke-width="3" />
          </g>
          <circle cx="176" cy="100" r="3" /><text x="14" y="104">B</text>
          <text x="229" y="22">A</text><text x="229" y="184">C</text>
        </svg>
      )
    case 'november-2023-1f-22':
      return (
        <svg role="img" class="exam-sketch" width="320" viewBox="0 0 320 190"
          aria-label="Two marks equally far from P. Equal-radius arcs centred on the marks meet directly above P.">
          <g fill="none" stroke="var(--body)" stroke-width="1.5">
            <path d="M10 156H310 M100 156a60 60 0 0 1 120 0 M103 137a60 60 0 0 0 0 38 M217 137a60 60 0 0 1 0 38" />
            <path d="M128 60a100 100 0 0 1 52 36 M192 60a100 100 0 0 0 -52 36" />
            <path d="M160 156V20 M160 144h12v12" stroke="var(--teal)" stroke-width="2.5" />
          </g>
          <circle cx="160" cy="76" r="3" /><text x="156" y="175">P</text>
        </svg>
      )
    default: return null
  }
}
