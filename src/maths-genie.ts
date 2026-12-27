import type { Level } from '../engine/index.ts'

// Public link metadata only. Codes and grade groups follow Maths Genie's GCSE
// directory. The first two values in each booklet are the exact PDF paths.
type Booklet = [questions: string, solutions: string, name?: string]
type Entry = [code: string, title: string, first: Booklet | string, ...additional: Booklet[]]

const entries: Entry[] = [
  // Grade 1
  ['1.1', 'Addition and Subtraction', ['resources/1-addition-and-subtraction.pdf', 'resources/1-addition-and-subtractionans.pdf']],
  ['1.2', 'Multiplication and Division', ['resources/1-multiplication-and-division.pdf', 'resources/1-multiplication-and-divisionans.pdf']],
  ['1.3', 'Time', ['resources/1-time.pdf', 'resources/1-timeans.pdf']],
  ['1.4', 'Metric Conversions', ['resources/1-metric-conversions.pdf', 'resources/1-metric-conversions-ans.pdf']],
  ['1.5', 'Writing, Simplifying and Ordering Fractions', ['resources/2-writing-simplifying-and-ordering-fractions.pdf', 'resources/2-writing-simplifying-and-ordering-fractionsans.pdf']],
  ['1.6', 'Place Value', ['resources/1-place-value.pdf', 'resources/1-place-valueans.pdf']],
  ['1.7', 'Rounding', ['resources/1-rounding.pdf', 'resources/1-roundingans.pdf']],
  ['1.8', 'Negative Numbers', ['resources/1-negative-numbers.pdf', 'resources/1-negative-numbersans.pdf']],
  ['1.9', 'Powers and Roots', ['resources/1-powers-and-roots.pdf', 'resources/1-powers-and-rootsans.pdf']],
  ['1.10', 'BIDMAS', ['resources/1-the-order-of-operations.pdf', 'resources/1-the-order-of-operationsans.pdf']],
  ['1.11', 'Factors and Multiples', ['resources/1-factors-multiples-and-primes.pdf', 'resources/1-factors-multiples-and-primesans.pdf']],
  ['1.12', 'Coordinates', ['resources/1-coordinates.pdf', 'resources/1-coordinatesans.pdf']],
  ['1.13', 'Pictograms', ['resources/1-pictograms.pdf', 'resources/1-pictogramsans.pdf']],
  // Grade 2
  ['2.1', 'Calculation Problems', ['resources/2-calculation-problems.pdf', 'resources/2-calculation-problemsans.pdf']],
  ['2.2', 'Using a Calculator', ['resources/2-using-a-calculator.pdf', 'resources/2-using-a-calculatorans.pdf']],
  ['2.3', 'Systematic Listing', ['resources/2-systematic-listing.pdf', 'resources/2-systematic-listingans.pdf']],
  ['2.4', 'Fractions of an Amount', ['resources/2-fractions-of-an-amount.pdf', 'resources/2-fractions-of-an-amountans.pdf']],
  ['2.5', 'Fractions, Decimals and Percentages', ['resources/2-fractions-decimals-and-percentages.pdf', 'resources/2-fractions-decimals-and-percentagesans.pdf']],
  ['2.6', 'Simplifying Algebra', ['resources/2-simplifying-algebra.pdf', 'resources/2-simplifying-algebraans.pdf']],
  ['2.7', 'Writing an Expression', ['resources/2-writing-an-expression.pdf', 'resources/2-writing-an-expressionans.pdf']],
  ['2.8', 'Function Machines', ['resources/2-function-machines.pdf', 'resources/2-function-machinesans.pdf']],
  ['2.9', 'Solving One Step Equations', ['resources/3-solving-one-step-equations.pdf', 'resources/3-solving-one-step-equationsans.pdf']],
  ['2.10', 'Angles', ['resources/2-angles.pdf', 'resources/2-anglesans.pdf']],
  ['2.11', 'Area and Perimeter', ['resources/2-area-and-perimeter.pdf', 'resources/2-area-and-perimeterans.pdf']],
  ['2.12', 'Probability', ['resources/2-writing-probability-and-the-probability-scale.pdf', 'resources/2-writing-probability-and-the-probability-scaleans.pdf']],
  ['2.13', 'Frequency Polygons', ['resources/2-frequency-polygons.pdf', 'resources/2-frequency-polygonsans.pdf']],
  ['2.14', 'Averages', ['resources/2-averages.pdf', 'resources/2-averagesans.pdf']],
  ['2.15', 'Bar Charts', ['resources/2-bar-charts.pdf', 'resources/2-bar-chartsans.pdf']],
  ['2.16', 'Stem and Leaf', ['resources/2-stem-and-leaf-diagrams.pdf', 'resources/2-stem-and-leaf-diagramsans.pdf']],
  ['2.17', 'Pie Charts', ['resources/3-pie-charts.pdf', 'resources/3-pie-chartsans.pdf']],
  // Grade 3
  ['3.1', 'Error Intervals', ['resources/3-error-intervals.pdf', 'resources/3-error-intervalsans.pdf']],
  ['3.2', 'Fractions', ['resources/3-fractions.pdf', 'resources/3-fractionsans.pdf']],
  ['3.3', 'Estimating', ['resources/3-estimation.pdf', 'resources/3-estimationans.pdf']],
  ['3.4', 'Writing and Simplifying Ratio', ['resources/3-writing-and-simplifying-ratio.pdf', 'resources/3-writing-and-simplifying-ratioans.pdf']],
  ['3.5', 'Ratio', ['resources/3-sharing-ratio.pdf', 'resources/3-sharing-ratioans.pdf']],
  ['3.6', 'Proportion', ['resources/3-proportion.pdf', 'resources/29_proportion-ingredientsans.pdf']],
  ['3.7', 'Percentages', ['resources/3-percentages.pdf', 'resources/3-percentagesans.pdf']],
  ['3.8', 'Percentage Change', ['resources/3-percentage-change.pdf', 'resources/3-percentage-changeans.pdf']],
  ['3.9', 'Exchange Rates', ['resources/3-exchange-rates.pdf', 'resources/3-exchange-ratesans.pdf']],
  ['3.10', 'Conversions and Units', ['resources/3-conversions-and-units.pdf', 'resources/3-conversions-and-units-ans.pdf']],
  ['3.11', 'Scale Drawings', ['resources/3-scale-drawings.pdf', 'resources/3-scale-drawingsans.pdf']],
  ['3.12', 'Best Buy Questions', ['resources/3-best-buys.pdf', 'resources/3-best-buysans.pdf']],
  ['3.13', 'Substitution', ['resources/3-substitution.pdf', 'resources/3-substitutionans.pdf']],
  ['3.14', 'Solving Equations', ['resources/3-solving-equations.pdf', 'resources/3-solving-equationsans.pdf']],
  ['3.15', 'Drawing Linear Graphs', ['resources/3-linear-graphs.pdf', 'resources/3-linear-graphsans.pdf']],
  ['3.16', 'Area and Circumference of Circles', ['resources/3-circles-area-and-circumference.pdf', 'resources/3-circles-area-and-circumferenceans.pdf']],
  ['3.17', 'Transformations',
    ['resources/3-rotations.pdf', 'resources/3-rotationsans.pdf', 'Rotations'],
    ['resources/3-reflections.pdf', 'resources/3-reflectionsans.pdf', 'Reflections'],
    ['resources/3-enlargements.pdf', 'resources/3-enlargementsans.pdf', 'Enlargements'],
    ['resources/3-translations.pdf', 'resources/3-translationsans.pdf', 'Translations'],
    ['resources/3-transformations.pdf', 'resources/3-transformationsans.pdf', 'Mixed Transformations'],
  ],
  ['3.18', 'Area of Compound Shapes', ['resources/37_area-of-compound-shapes.pdf', 'resources/37_area-of-compound-shapesans.pdf']],
  ['3.19', 'Frequency Trees', ['resources/3-frequency-trees.pdf', 'resources/3-frequency-treesans.pdf']],
  ['3.20', 'Two Way Tables', ['resources/3-two-way-tables.pdf', 'resources/3-two-way-tablesans.pdf']],
  // Grade 4
  ['4.1', 'Compound Interest and Depreciation', ['resources/4-compound-interest.pdf', 'resources/4-compound-interestans.pdf']],
  ['4.2', 'Indices', ['resources/4-indices.pdf', 'resources/4-indicesans.pdf']],
  ['4.3', 'Prime Factors, HCF and LCM', ['resources/4-HCF-and-LCM.pdf', 'resources/4-HCF-and-LCMans.pdf']],
  ['4.4', 'Real Life and Distance Time Graphs', ['resources/4-real-life-graphs.pdf', 'resources/4-real-life-graphsans.pdf']],
  ['4.5', 'Inequalities', ['resources/4-inequalities.pdf', 'resources/4-inequalitiesans.pdf']],
  ['4.6', 'Forming and Solving Equations', ['resources/4-forming-and-solving-equations.pdf', 'resources/4-forming-and-solving-equationsans.pdf']],
  ['4.7', 'Sequences (Nth Term)', ['resources/4-sequences.pdf', 'resources/4-sequencesans.pdf']],
  ['4.8', 'Expanding and Factorising', ['resources/4-expanding-and-factorising.pdf', 'resources/4-expanding-and-factorisingans.pdf']],
  ['4.9', 'Pythagoras', ['resources/4-pythagoras.pdf', 'resources/4-pythagorasans.pdf']],
  ['4.10', 'Angles in Parallel Lines', ['resources/4-angles-in-parallel-lines.pdf', 'resources/4-angles-in-parallel-linesans.pdf']],
  ['4.11', 'Angles in Polygons', ['resources/4-angles-in-polygons.pdf', 'resources/4-angles-in-polygonsans.pdf']],
  ['4.12', 'Surface Area', ['resources/4-surface-area.pdf', 'resources/4-surface-areaans.pdf']],
  ['4.13', 'Volume of a Prism', ['resources/4-volume-of-a-prism.pdf', 'resources/4-volume-of-a-prismans.pdf']],
  ['4.14', 'Cylinders', ['resources/4-cylinders.pdf', 'resources/4-cylindersans.pdf']],
  ['4.15', 'Loci and Construction', ['resources/4-loci-and-construction.pdf', 'resources/4-loci-and-constructionans.pdf']],
  ['4.16', 'Bearings', ['resources/4-bearings.pdf', 'resources/4-bearingsans.pdf']],
  ['4.17', 'Plans and Elevations', ['resources/4-plans-and-elevations.pdf', 'resources/4-plans-and-elevationsans.pdf']],
  ['4.18', 'Averages from Frequency Tables', ['resources/4-averages-from-frequency-tables.pdf', 'resources/4-averages-from-frequency-tablesans.pdf']],
  ['4.19', 'Probability', ['resources/4-probability-and-relative-frequency.pdf', 'resources/4-probability-and-relative-frequencyans.pdf']],
  ['4.20', 'Scatter Graphs', ['resources/4-scatter-graphs.pdf', 'resources/4-scatter-graphsans.pdf']],
  // Grade 5
  ['5.1', 'Writing a Ratio as a Fraction or Linear Function',
    ['resources/5-ratio-fraction-problems.pdf', 'resources/5-ratio-fraction-problemsans.pdf', 'Ratio Fraction Problems'],
    ['resources/5-ratio-problems2.pdf', 'resources/5-ratio-problems2ans.pdf', 'Ratio Problems 2'],
  ],
  ['5.2', 'Direct and Inverse Proportion', ['resources/5-direct-and-inverse-proportion.pdf', 'resources/5-direct-and-inverse-proportionans.pdf']],
  ['5.3', 'Reverse Percentages', ['resources/5-reverse-percentages.pdf', 'resources/5-reverse-percentagesans.pdf']],
  ['5.4', 'Standard Form', ['resources/5-standard-form.pdf', 'resources/5-standard-formans.pdf']],
  ['5.5', 'Speed and Density', ['resources/5-compound-measures.pdf', 'resources/5-compound-measuresans.pdf']],
  ['5.6', 'Changing the Subject of a Formula', ['resources/5-changing-the-subject.pdf', 'resources/5-changing-the-subjectans.pdf']],
  ['5.7', 'Expanding and Factorising Quadratics', ['resources/5-expanding-and-factorising-quadratics.pdf', 'resources/5-expanding-and-factorising-quadraticsans.pdf']],
  ['5.8', 'Solving Quadratics', ['resources/5-solving-quadratics-by-factorising.pdf', 'resources/5-solving-quadratics-by-factorisingans.pdf']],
  ['5.9', 'Drawing Quadratic Graphs', ['resources/5-quadratic-graphs.pdf', 'resources/5-quadratic-graphsans.pdf']],
  ['5.10', 'Drawing Other Graphs: Cubic/Reciprocal', ['resources/5-cubic-and-reciprocal-graphs.pdf', 'resources/5-cubic-and-reciprocal-graphsans.pdf']],
  ['5.11', 'Simultaneous Equations', ['resources/5-simultaneous-equations.pdf', 'resources/5-simultaneous-equationsans.pdf']],
  ['5.12', 'Solving Simultaneous Equations Graphically', ['resources/5-solving-simultaneous-equations-graphically.pdf', 'resources/5-solving-simultaneous-equations-graphicallyans.pdf']],
  ['5.13', 'Midpoint of a Line Segment', 'https://old.mathsgenie.co.uk/mid-point.php'],
  ['5.14', 'Gradient of a Line', ['resources/5-gradient-of-a-line.pdf', 'resources/5-gradient-of-a-lineans.pdf']],
  ['5.15', 'Equation of a Line', ['resources/5-equation-of-a-line.pdf', 'resources/5-equation-of-a-lineans.pdf']],
  ['5.16', 'Spheres and Cones', ['resources/5-spheres-and-cones.pdf', 'resources/5-spheres-and-conesans.pdf']],
  ['5.17', 'Sector Areas and Arc Lengths', ['resources/5-sector-area-and-arc-length.pdf', 'resources/5-sector-area-and-arc-lengthans.pdf']],
  ['5.18', 'Similar Shapes (Lengths)', ['resources/5-similar-shapes.pdf', 'resources/5-similar-shapesans.pdf']],
  ['5.19', 'SOHCAHTOA (Trigonometry)', ['resources/5-SOHCAHTOA.pdf', 'resources/5-SOHCAHTOAans.pdf']],
  ['5.20', 'Exact trig values', ['resources/5-exact-trig-values.pdf', 'resources/5-exact-trig-valuesans.pdf']],
  ['5.21', 'Vectors', ['resources/5-vectors.pdf', 'resources/5-vectorsans.pdf']],
  ['5.22', 'Probability Trees', ['resources/5-probability-trees.pdf', 'resources/5-probability-treesans.pdf']],
  ['5.23', 'Venn Diagrams', ['resources/5-venn-diagrams.pdf', 'resources/5-venn-diagramsans.pdf']],
  // Grade 6
  ['6.1', 'Recurring Decimals to Fractions', ['resources/6-recurring-decimals.pdf', 'resources/6-recurring-decimalsans.pdf']],
  ['6.2', 'Fractional and Negative Indices', ['resources/6-fractional-and-negative-indices.pdf', 'resources/6-fractional-and-negative-indicesans.pdf']],
  ['6.3', 'The Product Rule for Counting', ['resources/6-product-rule.pdf', 'resources/6-product-ruleans.pdf']],
  ['6.4', 'Repeated Percentage Change', ['resources/6-repeated-percentage-change.pdf', 'resources/6-repeated-percentage-changeans.pdf']],
  ['6.5', 'Expanding Triple Brackets', ['resources/6-expanding-triple-brackets.pdf', 'resources/6-expanding-triple-bracketsans.pdf']],
  ['6.6', 'Parallel and Perpendicular Lines', ['resources/6-parallel-and-perpendicular-lines.pdf', 'resources/6-parallel-and-perpendicular-linesans.pdf']],
  ['6.7', 'Inequalities on Graphs', ['resources/6-inequalities-regions.pdf', 'resources/6-inequalities-regionsans.pdf']],
  ['6.8', 'Similar Shapes (Area and Volume)', ['resources/6-similar-shapes2.pdf', 'resources/similarshapes2ans.pdf']],
  ['6.9', 'Enlarging with Negative Scale Factors', ['resources/6-enlargement-negative-scale-factor.pdf', 'resources/6-enlargement-negative-scale-factorans.pdf']],
  ['6.10', 'Circle Theorems', ['resources/6-circle-theorems.pdf', 'resources/6-circle-theoremsans.pdf']],
  ['6.11', 'Cumulative Frequency', ['resources/6-cumulative-frequency.pdf', 'resources/6-cumulative-frequencyans.pdf']],
  ['6.12', 'Box Plots', ['resources/6-box-plots.pdf', 'resources/6-box-plotsans.pdf']],
  ['6.13', 'Capture Recapture', ['papers/stats/CaptureRecapture.pdf', 'papers/stats/CaptureRecaptureans.pdf']],
  // Grade 7
  ['7.1', 'Surds', ['resources/7-surds.pdf', 'resources/7-surdsans.pdf']],
  ['7.2', 'Bounds', ['resources/7-bounds.pdf', 'resources/7-boundsans.pdf']],
  ['7.3', 'Direct and Inverse Proportion', ['resources/7-direct-and-inverse-proportion.pdf', 'resources/7-direct-and-inverse-proportionans.pdf']],
  ['7.4', 'Quadratic Formula', ['resources/7-quadratic-formula.pdf', 'resources/7-quadratic-formulaans.pdf']],
  ['7.5', 'Factorising Harder Quadratics', ['resources/7-factorising-harder-quadratics.pdf', 'resources/7-factorising-harder-quadraticsans.pdf']],
  ['7.6', 'Algebraic Fractions', ['resources/7-algebraic-fractions.pdf', 'resources/7-algebraic-fractionsans.pdf']],
  ['7.7', 'Rearranging Harder Formulae', ['resources/7-rearranging-harder-formula.pdf', 'resources/7-rearranging-harder-formulaans.pdf']],
  ['7.8', 'Trigonometric and Exponential Graphs', ['resources/7-trig-and-exponential-graphs.pdf', 'resources/7-trig-and-exponential-graphsans.pdf']],
  ['7.9', 'Inverse and Composite Functions', ['resources/7-functions.pdf', 'resources/7-functionsans.pdf']],
  ['7.10', 'Iteration', ['resources/7-iteration.pdf', 'resources/7-iterationans.pdf']],
  ['7.11', 'Finding the Area of Any Triangle', ['resources/7-area-of-any-triangle.pdf', 'resources/7-area-of-any-triangleans.pdf']],
  ['7.12', 'The Sine Rule', ['resources/7-sine-rule.pdf', 'resources/7-sine-ruleans.pdf']],
  ['7.13', 'The Cosine Rule', ['resources/7-cosine-rule.pdf', 'resources/7-cosine-ruleans.pdf']],
  ['7.14', 'Congruent Triangles', ['resources/7-congruent-triangles.pdf', 'resources/7-congruent-trianglesans.pdf']],
  ['7.15', '3d Pythagoras and Trigonometry', ['resources/7-3d-pythagoras-and-trigonometry.pdf', 'resources/7-3d-pythagoras-and-trigonometryans.pdf']],
  ['7.16', 'Histograms', ['resources/7-histograms.pdf', 'resources/7-histogramsans.pdf']],
  ['7.17', 'Conditional Probability', ['resources/7-conditional-probability.pdf', 'resources/7-conditional-probabilityans.pdf']],
  // Grade 8/9
  ['8.1', 'Quadratic Simultaneous Equations', ['resources/9-quadratic-simultaneous-equations.pdf', 'resources/9-quadratic-simultaneous-equationsans.pdf']],
  ['8.2', 'Transforming Graphs y=f(x)', ['resources/9-transforming-graphs.pdf', 'resources/9-transforming-graphsans.pdf']],
  ['8.3', 'Proof', ['resources/9-proof.pdf', 'resources/9-proofans.pdf']],
  ['8.4', 'Completing the Square', ['resources/9-completing-the-square.pdf', 'resources/9-completing-the-squareans.pdf']],
  ['8.5', 'The Nth Term of a Quadratic Sequence', ['resources/8-quadratic-sequences.pdf', 'resources/8-quadratic-sequencesans.pdf']],
  ['8.6', 'Quadratic Inequalities', ['resources/9-quadratic-inequalities.pdf', 'resources/quadraticinequalitiesans.pdf']],
  ['8.7', 'Velocity Time Graphs', ['resources/9-velocity-time-graphs.pdf', 'resources/9-velocity-time-graphsans.pdf']],
  ['8.8', 'Proof of the Circle Theorems', ['resources/9-proof-of-circle-theorems.pdf', 'resources/9-proof-of-circle-theoremsans.pdf']],
  ['8.9', 'Perpendicular Lines and the equation of a tangent', ['resources/9-perpendicular-lines.pdf', 'resources/perpendicularlinesans.pdf']],
  ['8.10', 'Vectors Proof Questions', ['resources/9-vectors.pdf', 'resources/9-vectorsans.pdf']],
  ['8.11', 'Probability Equation Questions', ['resources/9-probability-equation.pdf', 'resources/9-probability-equationans.pdf']],
]

const base = 'https://old-asset.mathsgenie.co.uk/'

export const genieTopics = entries.map(([code, title, first, ...more]) => ({
  code,
  grade: Number(code.split('.')[0]),
  title,
  lesson: typeof first === 'string' ? first : undefined,
  booklets: (typeof first === 'string' ? [] : [first, ...more]).map(([questions, solutions, name]) => ({
    name,
    questions: base + questions,
    solutions: base + solutions,
  })),
}))
export const gcseByCode = new Map(genieTopics.map(topic => [topic.code, topic]))
export type GenieTopic = (typeof genieTopics)[number]

export const grades = [1, 2, 3, 4, 5, 6, 7, 8]
export const gradeLabel = (grade: number) => grade === 8 ? 'Grade 8/9' : 'Grade ' + grade
export function gradeLevel(grade: number): Level {
  return grade <= 3 ? 0 : grade <= 5 ? 1 : grade <= 7 ? 2 : 3
}

// Start at the recommended grades and continue upwards before wrapping.
// At the top level the next nearest grades are all below the student.
export function orderedGrades(level: Level) {
  if (level === 3) return [...grades].reverse()
  const start = grades.findIndex(grade => gradeLevel(grade) === level)
  return [...grades.slice(start), ...grades.slice(0, start)]
}
