import { spicyQuestions } from './spicy-questions.ts'

// SpawnPoint Maths topic matches, independent of 1st Class Maths' difficulty ratings.
// Use the original question numbers, even when a topic lists just one question.
export const spicyTopics: Record<number, string[]> = {
  1: ['4.7'], // Square patterns and sequences
  2: ['3.16', '5.17'], // Shaded areas with central angles
  3: ['4.1'], // Compound interest
  4: ['4.3'], // Common factors and multiples
  5: ['3.5', '5.8'], // Ratios involving a quadratic
  6: ['4.16'], // Bearings and distances
  7: ['4.3'], // Prime factors
  8: ['3.18'], // Shaded area in a regular hexagon
  9: ['4.18'], // Mean from a frequency table
  10: ['4.14'], // Cylindrical and cuboid cross-sections
  11: ['4.14'], // Cylinder dimensions and volume
  12: ['7.3'], // Direct and inverse proportion with trig functions
  13: ['7.9'], // Composite functions
  14: ['5.5'], // Rates of work and costs
  15: ['5.20'], // Cosine values
  16: ['3.5', '5.9'], // Area ratios and quadratic graphs
  17: ['4.7'], // Geometric progressions
  18: ['5.17'], // Circular sectors
  19: ['4.1'], // Compound interest
  20: ['3.18', '3.5'], // Areas of regular polygons in a ratio
  21: ['5.20'], // Exact trig values
  22: ['2.14'], // Median, mode and range
  23: ['3.17', '6.8'], // Area and scale factors
  24: ['6.8', '3.18'], // Areas of similar triangles in a compound shape
  25: ['4.7', '4.5'], // Sequence terms and inequalities
  26: ['4.19'], // Random selection
  27: ['3.17', '5.15'], // Enlargement and intersecting lines
  28: ['4.7'], // Sequences involving sums and products
  29: ['4.13', '4.11'], // Volume and angles of a pentagonal prism
  30: ['5.2'], // Rates of work
  31: ['4.19'], // Probability with balls in a bag
  32: ['5.22', '8.11'], // Probability with counters
  33: ['6.6', '5.15'], // Perpendicular lines and intersections
  34: ['4.11', '5.19'], // Exterior angles and right-angled trigonometry
  35: ['5.5'], // Speed and time
  36: ['8.3'], // Proof
  37: ['4.13'], // Pentagonal prism
  38: ['4.14', '6.8'], // Surface areas of similar cylinders
  39: ['7.16'], // Histograms
  40: ['2.6'], // Algebraic expressions with brackets and like terms
  41: ['5.5', '4.14'], // Density and cylinders
  42: ['4.7', '3.16'], // Linear sequences and shaded circle areas
  43: ['5.5'], // Speed, distance and time
  44: ['6.11', '4.18'], // Cumulative frequencies and estimated mean
  45: ['7.9'], // Solving equations involving functions
  46: ['3.18'], // Shaded areas in a regular octagon
  47: ['6.10'], // Circle and tangent
  48: ['3.16', '3.7'], // Shaded percentages with a semicircle
  49: ['5.21', '3.5'], // Ratios in a parallelogram
  50: ['4.14', '5.5'], // Cylindrical surface, speed and time
}

export function challengesFor(code: string) {
  return spicyQuestions
    .filter((q) => spicyTopics[q.number]?.includes(code))
    .sort((a, b) => a.chillies - b.chillies || a.number - b.number)
}
