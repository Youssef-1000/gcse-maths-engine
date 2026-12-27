// Solution sketches use mathematical coordinates. Keep the same scale on
// both axes for geometry, and use independent scales for data and degrees.
export type Point = [number, number]
export type Sketch = {
  label: string
  x: [number, number]
  y: [number, number]
  paths: Point[][]
  closed?: boolean
  strict?: boolean
  dots?: Point[]
  ticks?: [number, number]
  chart?: boolean
  labels?: [horizontal: string, vertical: string]
}

export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
function quadratic(left: number, right: number, b: number, c: number, bottom: number, top: number): Sketch {
  const point = (x: number): Point => [x, x*x + b*x + c]
  const [x, y] = point(-b / 2)
  return {
    label: `Upward parabola with turning point (${x}, ${y}).`,
    x: [left, right], y: [bottom, top],
    paths: [range(left * 20, right * 20).map(i => point(i / 20))],
    dots: range(left, right).map(point),
  }
}

function circle(radius: number, centreY = 0): Point[] {
  return range(0, 180).map(i => [
    radius * Math.cos(i * Math.PI / 90), centreY + radius * Math.sin(i * Math.PI / 90),
  ])
}

const graph = quadratic(-2, 3, -1, 0, -1, 7)
export const plots: Record<string, Sketch> = {
  'june-2025-1f-21': quadratic(-3, 2, 1, -4, -5, 3),
  'june-2025-1f-25': {
    label: 'Line with a drop of 3 units for every 4 units to the right.',
    x: [-1, 5], y: [-1, 4], paths: [[[-1, 3.75], [5, -0.75]]], dots: [[0, 3], [4, 0]],
  },
  'june-2025-3f-9': {
    label: 'Square ABCD with BC extended to E. The two segments BC and CE have the same length.',
    x: [-3, 6], y: [-3, 3],
    paths: [[[-2, 1], [-1, -2], [2, -1], [1, 2], [-2, 1]], [[2, -1], [5, 0]]],
    dots: [[-2, 1], [-1, -2], [2, -1], [1, 2], [5, 0]],
  },
  'june-2025-1h-9': {
    label: 'Part b. The image triangle is halfway from (−1, −3) to the dashed original.',
    x: [-2, 8], y: [-4, 8], closed: true,
    paths: [[[1, 0], [3, 0], [1, 2]], [[3, 3], [7, 3], [3, 7]]], dots: [[-1, -3]],
  },
  'june-2025-2h-15': {
    label: 'The shaded region is inside the triangle bounded by x = 2, y = 1 and x + y = 5. All edges are excluded.',
    x: [0, 5], y: [0, 4], closed: true, strict: true, paths: [[[2, 1], [2, 3], [4, 1]]],
  },
  'june-2025-2h-22': {
    label: 'Circle with centre (0, −2), intersecting the vertical axis at 3 and −7.',
    x: [-6, 6], y: [-8, 4], paths: [circle(5, -2)], dots: [[0, -2], [0, 3], [0, -7]],
  },
  'november-2024-1f-10': {
    label: 'Each new vertex is as far below y = 1 as the corresponding original vertex was above.',
    x: [0, 5], y: [-3, 5],
    paths: [[[1, 0], [1, -1], [3, -2], [4, 0], [1, 0]], [[0, 1], [5, 1]],
      [[1, 2], [1, 3], [3, 4], [4, 2], [1, 2]]],
  },
  'november-2024-2f-24': quadratic(-3, 3, 0, -4, -5, 6),
  'november-2024-3f-17': {
    label: 'Frequency against time in minutes. The peak is at (170, 30).',
    x: [120, 220], y: [0, 30], ticks: [20, 10], chart: true, labels: ['Time (minutes)', 'Frequency'],
    paths: [[[130, 12], [150, 28], [170, 30], [190, 22], [210, 8]]],
  },
  'november-2024-3f-27': {
    label: 'Line through (0, 3) and (1, 1) with gradient −2.',
    x: [-1, 3], y: [-3, 5], paths: [[[-1, 5], [3, -3]]], dots: [[0, 3], [1, 1]],
  },
  'november-2024-3h-21': {
    label: 'Part a. Each height of the dashed graph changes sign after reflection in the horizontal axis.',
    x: [-4, 6], y: [-4, 4],
    paths: [[[-3, -3], [-2, 2], [3, -3], [6, -3]], [[-3, 3], [-2, -2], [3, 3], [6, 3]]],
  },
  'june-2024-2f-24': {
    ...graph, label: 'The line y = 4 cuts the parabola near x = −1.6 and x = 2.6.',
    paths: [...graph.paths, [[-2, 4], [3, 4]]],
  },
  'june-2024-3f-18': {
    label: 'Part a. The transformed trapezium has horizontal sides at y = −2 and y = −4.',
    x: [-6, 1], y: [-5, 1], closed: true,
    paths: [[[-4, -2], [-2, -2], [-1, -4], [-5, -4]]],
  },
  'june-2024-1h-22': {
    label: 'Sine in degrees. The horizontal line at −0.5 intersects at 210 and 330 degrees.',
    x: [0, 360], y: [-1, 1], ticks: [60, 0.5], chart: true, labels: ['x (degrees)', 'sin x'],
    paths: [range(0, 180).map(i => [2*i, Math.sin(i*Math.PI/90)]), [[0, -0.5], [360, -0.5]]],
    dots: [[210, -0.5], [330, -0.5]],
  },
  'june-2024-1h-23': {
    label: 'The dashed line passes through (−2, −11) and (5, 10), crossing the vertical axis at −5.',
    x: [-12, 12], y: [-12, 12], ticks: [4, 4],
    paths: [circle(Math.sqrt(125)), [[-7/3, -12], [17/3, 12]]], dots: [[-2, -11], [5, 10]],
  },
  'june-2024-2h-11': {
    label: 'Cumulative frequency against weight in kg. The six points rise from (0, 0) to (10, 60).',
    x: [0, 10], y: [0, 60], ticks: [2, 10], chart: true, labels: ['Weight (kg)', 'Cumulative frequency'],
    paths: [[[0, 0], [2, 7], [4, 28], [6, 43], [8, 54], [10, 60]]],
  },
  'november-2023-1f-11': {
    label: 'Triangle with a six-square base and apex nine squares above the middle of the base.',
    x: [0, 8], y: [0, 11], closed: true,
    paths: [[[1, 1], [7, 1], [4, 10]]],
  },
  'november-2023-1f-14': {
    label: 'Line through (−2, −9), (0, −1) and (2, 7).',
    x: [-3, 3], y: [-10, 8], ticks: [1, 2],
    paths: [[[-2, -9], [2, 7]]], dots: [[-2, -9], [0, -1], [2, 7]],
  },
  'november-2023-2f-20': quadratic(-2, 3, -1, -2, -3, 5),
  'november-2023-1h-9': {
    label: 'Cups of water against cups of rice, a straight line through the origin and (4, 5).',
    x: [0, 8], y: [0, 10], paths: [[[0, 0], [8, 10]]], dots: [[4, 5], [8, 10]],
  },
  'november-2023-1h-21': {
    label: 'The line y = 1.5x cuts the circle in the first and third quadrants.',
    x: [-15, 15], y: [-15, 15], ticks: [5, 5],
    paths: [circle(13), [[-10, -15], [10, 15]]], dots: [[2*Math.sqrt(13), 3*Math.sqrt(13)], [-2*Math.sqrt(13), -3*Math.sqrt(13)]],
  },
  'november-2023-3h-18': {
    label: 'The enlarged triangle is on the other side of (−2, −1) from the dashed original.',
    x: [-10, 8], y: [-10, 6], ticks: [2, 2], closed: true, dots: [[-2, -1]],
    paths: [[[7, -10], [7, -4], [4, -4]], [[-8, 5], [-8, 1], [-6, 1]]],
  },
  'june-2023-1f-23': {
    label: 'Frequency polygon joining the five class midpoints in order.',
    x: [0, 25], y: [0, 30], ticks: [5, 10], chart: true, labels: ['Rainfall (mm)', 'Frequency'],
    paths: [[[2.5, 8], [7.5, 24], [12.5, 13], [17.5, 11], [22.5, 4]]],
  },
  'june-2023-3f-26': quadratic(-1, 3, -2, -2, -4, 2),
  'june-2023-2h-21': {
    label: 'Part a in solid teal and part b dashed. The horizontal sections run from −2 to −1 and from 1 to 2 respectively.',
    x: [-4, 4], y: [-5, 2],
    paths: [[[-3, -4], [-2, -3], [-1, -3], [0, -4]], [[0, 0], [1, 1], [2, 1], [3, 0]]],
  },
  'june-2023-3h-16': {
    label: 'Enlargement by −2 about (−2, −2). The dashed original and its image lie on opposite sides of the centre.',
    x: [-8, 10], y: [-6, 6], ticks: [2, 2], closed: true, dots: [[-2, -2]],
    paths: [[[6, -2], [8, 4], [4, 4]], [[-6, -2], [-7, -5], [-5, -5]]],
  },
}
