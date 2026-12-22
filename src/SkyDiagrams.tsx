// A separate viewBox keeps angles and curves in proportion as the landscape stretches.
export function Angles() {
  return (
    <svg class="sky-diagram" viewBox="0 0 176 108" aria-hidden="true">
      <path d="M82 86H51A31 31 0 0 1 97.5 59.153Z" fill="currentColor" fill-opacity=".11" />
      <path d="M82 86H104A22 22 0 0 0 93 66.947Z" fill="#ffe386" fill-opacity=".68" />
      <path d="M12 86H164M82 86L124 13.254" />
      <circle cx="82" cy="86" r="2.9" fill="currentColor" stroke="none" />
      <text x="53" y="51" font-size="21" font-style="normal">
        120°
      </text>
      <text x="122" y="69" font-size="23">
        x°
      </text>
    </svg>
  )
}

export function Cylinder() {
  return (
    <svg class="sky-diagram" viewBox="0 0 174 108" aria-hidden="true">
      <path d="M45 22V84A33 14 0 0 0 111 84V22" fill="currentColor" fill-opacity=".11" />
      <path d="M45 84A33 14 0 0 1 111 84" stroke-dasharray="4 5" stroke-width="1.7" />
      <ellipse cx="78" cy="22" rx="33" ry="14" fill="var(--cap)" fill-opacity=".68" />
      <path d="M78 22L106.58 29" stroke-width="1.8" />
      <circle cx="78" cy="22" r="2.2" fill="currentColor" stroke="none" />
      <text x="93" y="23" font-size="19">
        r
      </text>
      <path
        d="M120 22H132M120 84H132M126 22V84M123 28L126 22L129 28M123 78L126 84L129 78"
        stroke-width="1.65"
      />
      <text x="141" y="59" font-size="22">
        h
      </text>
    </svg>
  )
}

// Both graphs use the same positive k and 32 drawing units per axis unit.
const k = 7 / 8
const scale = 32
const reciprocal = Array.from({ length: 66 }, (_, i) => {
  const x = (14 + i) / scale
  return [x * scale, ((k / x) * scale).toFixed(2)].join(',')
}).join(' ')

export function Proportion() {
  return (
    <svg class="sky-diagram" viewBox="0 0 184 108" aria-hidden="true">
      <g transform="translate(18 86) scale(1 -1)">
        <path
          d="M0 16H80M0 32H80M0 48H80M0 64H80M16 0V64M32 0V64M48 0V64M64 0V64"
          stroke-width="1"
          opacity=".19"
        />
        <path d="M0 74V0H86M-4 67L0 74L4 67M79 4L86 0L79 -4" stroke-width="1.9" />
        <line x1="0" y1="0" x2="77" y2={77 * k} stroke-width="2.8" />
        <polyline points={reciprocal} stroke="var(--inverse)" stroke-width="3.35" />
      </g>
      <text x="7" y="17" font-size="18">
        y
      </text>
      <text x="111" y="98" font-size="18">
        x
      </text>
      <text x="143" y="32" font-size="23">
        y = kx
      </text>
      <g style={{ color: 'var(--inverse)' }} stroke="currentColor">
        <text x="129" y="72" font-size="23">
          y =
        </text>
        <text x="161" y="61" font-size="21">
          k
        </text>
        <path d="M151 66H171" stroke-width="1.6" />
        <text x="161" y="83" font-size="21">
          x
        </text>
      </g>
    </svg>
  )
}

export function Vectors() {
  return (
    <svg class="sky-diagram" viewBox="0 0 178 108" aria-hidden="true">
      <path d="M20 82L120 23L157 82Z" fill="currentColor" fill-opacity=".11" />
      <g fill="currentColor" stroke="none">
        <path transform="translate(70 52.5) rotate(-30.54)" d="M-6 -5L6 0L-6 5Z" />
        <path transform="translate(88.5 82)" d="M-6 -5L6 0L-6 5Z" />
      </g>
      <text x="11" y="99">
        O
      </text>
      <text x="123" y="16">
        A
      </text>
      <text x="166" y="99">
        B
      </text>
      <g font-size="21" font-style="normal">
        <text x="63" y="42.5">
          2<tspan font-weight="bold">a</tspan>
        </text>
        <text x="88.5" y="102">
          3<tspan font-weight="bold">b</tspan>
        </text>
      </g>
    </svg>
  )
}
