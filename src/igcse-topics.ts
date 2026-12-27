import { gcseByCode, type GenieTopic } from './maths-genie.ts'
import { prerequisites } from './prerequisites.ts'

// Public directory metadata only. The exact provider slugs include exceptions
// to the numbering. Local IDs stay distinct from GCSE codes and never form URLs.
export const igcseDirectory = 'https://mathsgenie.co.uk/igcse/maths/edexcel/worksheets'
type Entry = [code: string, title: string, slug: string, next: string, beyond: string, sharedSkill?: string]
const entries: Entry[] = [
  ['i1.1', 'Addition and Subtraction', 'grade-1-1-1-addition-and-subtraction', 'i1.2', 'i2.1', '1.1'],
  ['i1.2', 'Multiplication and Division', 'grade-1-1-2-multiplication-and-division', 'i1.10', 'i1.4', '1.2'],
  ['i1.3', 'Time', 'grade-1-1-3-time', 'i2.1', 'i5.3', '1.3'],
  ['i1.4', 'Writing, Simplifying and Ordering Fractions', 'grade-1-1-4-writing-simplifying-and-ordering-fractions', 'i2.4', 'i3.1', '1.5'],
  ['i1.5', 'Place Value', 'grade-1-1-5-place-value', 'i1.1', 'i1.2', '1.6'],
  ['i1.6', 'Rounding', 'grade-1-1-6-rounding', 'i3.2', 'i7.2', '1.7'],
  ['i1.7', 'Negative Numbers', 'grade-1-1-7-negative-numbers', 'i1.11', 'i3.14', '1.8'],
  ['i1.8', 'Powers and Roots', 'grade-1-1-8-powers-and-roots', 'i1.9', 'i4.2', '1.9'],
  ['i1.9', 'BIDMAS', 'grade-1-1-9-bidmas', 'i2.2', 'i3.12', '1.10'],
  ['i1.10', 'Factors and Multiples', 'grade-1-1-10-factors-and-multiples', 'i1.4', 'i4.3', '1.11'],
  ['i1.11', 'Coordinates', 'grade-1-1-11-coordinates', 'i3.14', 'i6.7', '1.12'],
  ['i1.12', 'Pictograms', 'grade-1-1-12-pictograms', 'i2.15', 'i2.16', '1.13'],
  ['i2.1', 'Calculation Problems', 'grade-2-2-1-calculation-problems', 'i3.5', 'i3.11', '2.1'],
  ['i2.2', 'Using a Calculator', 'grade-2-2-2-using-a-calculator', 'i3.2', 'i5.2', '2.2'],
  ['i2.3', 'Systematic Listing', 'grade-2-2-3-systematic-listing', 'i2.12', 'i4.18', '2.3'],
  ['i2.4', 'Fractions of an Amount', 'grade-2-2-4-fractions-of-an-amount', 'i2.5', 'i3.6', '2.4'],
  ['i2.5', 'Fractions, Decimals and Percentages', 'grade-2-2-5-fractions-decimals-and-percentages', 'i3.6', 'i3.7', '2.5'],
  ['i2.6', 'Simplifying Algebra', 'grade-2-2-6-simplifying-algebra', 'i4.8', 'i5.5', '2.6'],
  ['i2.7', 'Writing an Expression', 'grade-2-2-7-writing-an-expression', 'i2.6', 'i4.6', '2.7'],
  ['i2.8', 'Function Machines', 'grade-2-2-8-function-machines', 'i2.9', 'i3.13', '2.8'],
  ['i2.9', 'Solving One Step Equations', 'grade-2-2-9-solving-one-step-equations', 'i3.13', 'i4.6', '2.9'],
  ['i2.10', 'Angles', 'grade-2-2-10-angles', 'i4.10', 'i4.11', '2.10'],
  ['i2.11', 'Area and Perimeter', 'grade-2-2-11-area-and-perimeter', 'i3.17', 'i4.12', '2.11'],
  ['i2.12', 'Probability', 'grade-2-2-12-probability', 'i4.18', 'i6.17', '2.12'],
  ['i2.13', 'Frequency Polygons', 'grade-2-2-13-frequency-polygons', 'i4.17', 'i6.15', '2.13'],
  ['i2.14', 'Averages', 'grade-2-2-14-averages', 'i4.17', 'i5.13', '2.14'],
  ['i2.15', 'Bar Charts', 'grade-2-2-15-bar-charts', 'i2.13', 'i7.14', '2.15'],
  ['i2.16', 'Pie Charts', 'grade-2-2-16-pie-charts', 'i3.6', 'i4.18', '2.17'],
  ['i3.1', 'Fractions', 'grade-3-3-1-fractions', 'i6.1', 'i7.6', '3.2'],
  ['i3.2', 'Estimating', 'grade-3-3-2-estimating', 'i5.2', 'i7.2', '3.3'],
  ['i3.3', 'Writing and Simplifying Ratio', 'grade-3-3-3-writing-and-simplifying-ratio', 'i3.4', 'i3.5', '3.4'],
  ['i3.4', 'Ratio', 'grade-3-3-4-ratio', 'i3.5', 'i6.3', '3.5'],
  ['i3.5', 'Proportion', 'grade-3-3-5-proportion', 'i3.11', 'i6.3', '3.6'],
  ['i3.6', 'Percentages', 'grade-3-3-6-percentages', 'i3.7', 'i5.1', '3.7'],
  ['i3.7', 'Percentage Change', 'grade-3-3-7-percentage-change', 'i4.1', 'i5.1', '3.8'],
  ['i3.8', 'Exchange Rates', 'grade-3-3-8-exchange-rates', 'i3.11', 'i6.3', '3.9'],
  ['i3.9', 'Conversions and Units', 'grade-3-3-9-conversions-and-units', 'i3.10', 'i5.3', '3.10'],
  ['i3.10', 'Scale Drawings', 'grade-3-3-10-scale-drawings', 'i5.10', 'i6.13', '3.11'],
  ['i3.11', 'Best Buy Questions', 'grade-3-3-11-best-buy-questions', 'i6.3', 'i7.3', '3.12'],
  ['i3.12', 'Substitution', 'grade-3-3-12-substitution', 'i3.14', 'i6.8', '3.13'],
  ['i3.13', 'Solving Equations', 'grade-3-3-13-solving-equations', 'i4.6', 'i5.8', '3.14'],
  ['i3.14', 'Drawing Graphs', 'grade-3-3-14-drawing-graphs', 'i6.7', 'i6.8', '3.15'],
  ['i3.15', 'Area and Circumference of Circles', 'grade-3-3-15-area-and-circumference-of-circles', 'i4.14', 'i6.11', '3.16'],
  ['i3.16', 'Transformations', 'grade-3-3-16-transformations', 'i5.10', 'i6.16', '3.17'],
  ['i3.17', 'Area of Compound Shapes', 'grade-3-3-17-area-of-compound-shapes', 'i4.12', 'i4.14', '3.18'],
  ['i3.18', 'Frequency Trees', 'grade-3-3-18-frequency-trees', 'i4.18', 'i6.17', '3.19'],
  ['i4.1', 'Compound Interest and Depreciation', 'grade-4-4-1-compound-interest-and-depreciation', 'i5.1', 'i7.8', '4.1'],
  ['i4.2', 'Indices', 'grade-4-4-2-indices', 'i5.2', 'i6.2', '4.2'],
  ['i4.3', 'Prime Factors, HCF and LCM', 'grade-4-4-3-prime-factors-hcf-and-lcm', 'i6.2', 'i7.1', '4.3'],
  ['i4.4', 'Real Life and Distance Time Graphs', 'grade-4-4-4-real-life-and-distance-time-graphs', 'i6.7', 'i8.8', '4.4'],
  ['i4.5', 'Inequalities', 'grade-4-4-5-inequalities', 'i6.9', 'i8.6', '4.5'],
  ['i4.6', 'Forming and Solving Equations', 'grade-4-4-6-forming-and-solving-equations', 'i5.4', 'i5.8', '4.6'],
  ['i4.7', 'Sequences (Nth Term)', 'grade-4-4-7-sequences-nth-term', 'i8.7', 'i8.3', '4.7'],
  ['i4.8', 'Expanding and Factorising', 'grade-4-4-8-expanding-and-factorising', 'i5.5', 'i5.6', '4.8'],
  ['i4.9', 'Pythagoras', 'grade-4-4-9-pythagoras', 'i5.11', 'i7.12', '4.9'],
  ['i4.10', 'Angles in Parallel Lines', 'grade-4-4-10-angles-in-parallel-lines', 'i4.16', 'i6.14', '4.10'],
  ['i4.11', 'Angles in Polygons', 'grade-4-4-11-angles-in-polygons', 'i6.14', 'i8.3', '4.11'],
  ['i4.12', 'Surface Area', 'grade-4-4-12-surface-area', 'i4.14', 'i6.10', '4.12'],
  ['i4.13', 'Volume of a Prism', 'grade-4-4-13-volume-of-a-prism', 'i4.14', 'i6.10', '4.13'],
  ['i4.14', 'Cylinders', 'grade-4-4-14-cylinders', 'i6.10', 'i6.13', '4.14'],
  ['i4.15', 'Construction', 'grade-4-4-15-construction', 'i4.16', 'i6.12', '4.15'],
  ['i4.16', 'Bearings', 'grade-4-4-16-bearings', 'i5.11', 'i7.10', '4.16'],
  ['i4.17', 'Averages from Frequency Tables', 'grade-4-4-17-averages-from-frequency-tables', 'i5.13', 'i6.15', '4.18'],
  ['i4.18', 'Probability', 'grade-4-4-18-probability', 'i6.17', 'i7.15', '4.19'],
  ['i5.1', 'Reverse Percentages', 'grade-5-5-1-reverse-percentages', 'i6.3', 'i7.3', '5.3'],
  ['i5.2', 'Standard Form', 'grade-5-5-2-standard-form', 'i6.2', 'i7.1', '5.4'],
  ['i5.3', 'Speed and Density', 'grade-5-5-3-speed-and-density', 'i6.3', 'i7.3', '5.5'],
  ['i5.4', 'Changing the Subject of a Formula', 'grade-5-5-4-changing-the-subject-of-a-formula', 'i5.8', 'i7.7', '5.6'],
  ['i5.5', 'Expanding and Factorising Quadratics', 'grade-5-5-5-expanding-and-factorising-quadratics', 'i5.6', 'i7.5', '5.7'],
  ['i5.6', 'Solving Quadratics', 'grade-5-5-6-solving-quadratics', 'i7.4', 'i8.4', '5.8'],
  ['i5.7', 'Drawing Quadratic Graphs', 'grade-5-5-7-drawing-quadratic-graphs', 'i8.6', 'i8.2', '5.9'],
  ['i5.8', 'Simultaneous Equations', 'grade-5-5-8-simultaneous-equations', 'i6.6', 'i8.1', '5.11'],
  ['i5.9', 'Inequalities on Graphs', 'grade-5-5-9-inequalities-on-graphs', 'i8.6', 'i8.1', '6.7'],
  ['i5.10', 'Similar Shapes (Lengths)', 'grade-5-5-10-similar-shapes-lengths', 'i6.13', 'i7.3', '5.18'],
  ['i5.11', 'SOHCAHTOA (Trigonometry)', 'grade-5-11-sohcahtoa-trigonometry', 'i7.9', 'i7.10', '5.19'],
  ['i5.12', 'Venn Diagrams', 'grade-5-5-11-venn-diagrams', 'i7.15', 'i8.10', '5.23'],
  ['i5.13', 'Data', 'grade-5-5-12-data', 'i6.15', 'i7.14'],
  ['i6.1', 'Recurring Decimals to Fractions', 'grade-6-6-1-recurring-decimals-to-fractions', 'i7.6', 'i8.3', '6.1'],
  ['i6.2', 'Fractional and Negative Indices', 'grade-6-6-2-fractional-and-negative-indices', 'i7.1', 'i7.3', '6.2'],
  ['i6.3', 'Direct and Inverse Proportion', 'grade-6-6-3-direct-and-inverse-proportion', 'i7.3', 'i7.7', '5.2'],
  ['i6.4', 'Expanding Triple Brackets', 'grade-6-6-4-expanding-triple-brackets', 'i7.5', 'i8.3', '6.5'],
  ['i6.5', 'Drawing Other Graphs: Cubic/Reciprocal', 'grade-6-6-5-drawing-other-graphs-cubic-reciprocal', 'i7.8', 'i8.2', '5.10'],
  ['i6.6', 'Solving Simultaneous Equations Graphically', 'grade-6-6-6-solving-simultaneous-equations-graphically', 'i6.9', 'i8.1', '5.12'],
  ['i6.7', 'Gradient of a Line', 'grade-6-6-7-gradient-of-a-line', 'i6.8', 'i6.12', '5.14'],
  ['i6.8', 'Equation of a Line', 'grade-6-6-8-equation-of-a-line', 'i6.12', 'i8.8', '5.15'],
  ['i6.9', 'Inequalities on Graphs', 'grade-6-6-9-inequalities-on-graphs', 'i8.6', 'i8.1', '6.7'],
  ['i6.10', 'Spheres and Cones', 'grade-6-6-10-spheres-and-cones', 'i6.13', 'i7.12', '5.16'],
  ['i6.11', 'Sector Areas and Arc Lengths', 'grade-6-6-11-sector-areas-and-arc-lengths', 'i6.14', 'i8.3', '5.17'],
  ['i6.12', 'Parallel and Perpendicular Lines', 'grade-6-6-12-parallel-and-perpendicular-lines', 'i8.1', 'i8.8', '6.6'],
  ['i6.13', 'Similar Shapes (Area and Volume)', 'grade-6-6-13-similar-shapes-area-and-volume', 'i7.3', 'i7.12', '6.8'],
  ['i6.14', 'Circle Theorems', 'grade-6-6-14-circle-theorems', 'i7.10', 'i8.3', '6.10'],
  ['i6.15', 'Cumulative Frequency', 'grade-6-6-15-cumulative-frequency', 'i7.14', 'i7.15', '6.11'],
  ['i6.16', 'Vectors', 'grade-6-6-16-vectors', 'i7.13', 'i8.9', '5.21'],
  ['i6.17', 'Probability Trees', 'grade-6-6-17-probability-trees', 'i7.15', 'i8.10', '5.22'],
  ['i7.1', 'Surds', 'grade-7-7-1-surds', 'i7.4', 'i8.4', '7.1'],
  ['i7.2', 'Bounds', 'grade-7-7-2-bounds', 'i7.7', 'i7.12', '7.2'],
  ['i7.3', 'Direct and Inverse Proportion', 'grade-7-7-3-direct-and-inverse-proportion', 'i7.7', 'i8.2', '7.3'],
  ['i7.4', 'Quadratic Formula', 'grade-7-7-4-quadratic-formula', 'i8.4', 'i8.1', '7.4'],
  ['i7.5', 'Factorising Harder Quadratics', 'grade-7-7-5-factorising-harder-quadratics', 'i8.6', 'i8.1', '7.5'],
  ['i7.6', 'Algebraic Fractions', 'grade-7-7-6-algebraic-fractions', 'i7.7', 'i8.3', '7.6'],
  ['i7.7', 'Rearranging Harder Formulae', 'grade-7-7-7-rearranging-harder-formulae', 'i8.5', 'i8.1', '7.7'],
  ['i7.8', 'Trigonometric and Exponential Graphs', 'grade-7-7-8-trigonometric-and-exponential-graphs', 'i8.2', 'i8.5', '7.8'],
  ['i7.9', 'Finding the Area of Any Triangle', 'grade-7-7-9-finding-the-area-of-any-triangle', 'i7.10', 'i7.11', '7.11'],
  ['i7.10', 'The Sine Rule', 'grade-7-7-10-the-sine-rule', 'i7.11', 'i7.12', '7.12'],
  ['i7.11', 'The Cosine Rule', 'grade-7-7-11-the-cosine-rule', 'i7.12', 'i8.9', '7.13'],
  ['i7.12', '3d Pythagoras and Trigonometry', 'grade-7-7-12-3d-pythagoras-and-trigonometry', 'i7.13', 'i8.9', '7.15'],
  ['i7.13', 'The Magnitude of a Vector', 'grade-7-7-13-the-magnitude-of-a-vector', 'i8.9', 'i8.3'],
  ['i7.14', 'Histograms', 'grade-7-7-14-histograms', 'i7.15', 'i8.10', '7.16'],
  ['i7.15', 'Conditional Probability', 'grade-7-7-15-conditional-probability', 'i8.10', 'i8.1', '7.17'],
  ['i8.1', 'Quadratic Simultaneous Equations', 'grade-8-9-8-1-quadratic-simultaneous-equations', 'i8.4', 'i8.6', '8.1'],
  ['i8.2', 'Transforming Graphs y=f(x)', 'grade-8-9-8-2-transforming-graphs-y-f-x', 'i8.4', 'i8.6', '8.2'],
  ['i8.3', 'Proof', 'grade-8-9-8-3-proof', 'i8.9', 'i8.7', '8.3'],
  ['i8.4', 'Completing the Square', 'grade-8-9-8-4-completing-the-square', 'i8.6', 'i8.1', '8.4'],
  ['i8.5', 'Inverse and Composite Functions', 'grade-8-9-8-5-inverse-and-composite-functions', 'i8.2', 'i8.4', '7.9'],
  ['i8.6', 'Quadratic Inequalities', 'grade-8-9-8-6-quadratic-inequalities', 'i8.1', 'i8.10', '8.6'],
  ['i8.7', 'Sequences (Higher)', 'grade-8-9-8-7-sequences-higher', 'i8.3', 'i8.6', '8.5'],
  ['i8.8', 'Differentiation', 'grade-8-9-8-8-differentiation', 'i8.4', 'i8.1'],
  ['i8.9', 'Vectors Proof Questions', 'grade-8-9-8-9-vectors-proof-questions', 'i8.3', 'i8.7', '8.10'],
  ['i8.10', 'Probability Equation Questions', 'grade-8-9-8-10-probability-equation-questions', 'i8.1', 'i8.3', '8.11'],
]

type InternationalTopic = GenieTopic & { sharedSkill?: string; onward: [string, string] }
export const igcseTopics: InternationalTopic[] = entries.map(([code, title, slug, next, beyond, sharedSkill]) => {
  const base = new URL(slug, igcseDirectory).href
  return {
    code, title, grade: Number(code[1]), sharedSkill, onward: [next, beyond],
    lesson: undefined,
    booklets: [{ name: undefined, questions: base + '/booklet', solutions: base + '/solutions' }],
  }
})

export const internationalByCode = new Map(igcseTopics.map((topic) => [topic.code, topic]))

export function topicByCode(code: string) {
  return gcseByCode.get(code) ?? internationalByCode.get(code)
}

// Where a skill occurs twice, prefer the matching grade for incoming GCSE links.
export function internationalFor(skill: string) {
  const shared = igcseTopics.filter((t) => t.sharedSkill === skill)
  return shared.find((t) => t.grade === Number(skill[0])) ?? shared[0]
}

const hints: Record<string, [string, ...string[]]> = {
  'i5.13': ['Start with a small set of numbers. Put them in order, then find the median and range before comparing two sets.', 'i2.14', 'i4.17'],
  'i7.13': ['A vector with components 3 and 4 forms a right-angled triangle. Its length is √(3² + 4²) = 5.', 'i6.16', 'i4.9'],
  'i8.8': ['The gradient of a curve can change from point to point. Start by finding the gradient of a straight line, then practise simplifying powers of x.', 'i6.7', 'i4.2'],
}

export function topicHint(code: string): [string, ...string[]] {
  const topic = internationalByCode.get(code)
  if (!topic) return prerequisites[code]
  if (!topic.sharedSkill) return hints[code]
  const [hint, ...skills] = prerequisites[topic.sharedSkill]
  const links = skills.flatMap((skill) => {
    const target = internationalFor(skill)
    return target ? [target.code] : []
  })
  return [hint, ...links]
}
