import type { Topic } from '../engine/index.ts'

// Map diagnostic skills and legacy bookmarks to the closest Maths Genie topics.
export const catalog = {
  percentages: {
    category: 'Number',
    skills: [
      'Percentages of amounts',
      'Percentage increases',
      'Reverse percentages',
      'Successive percentage changes',
    ],
    codes: ['3.7', '3.8', '5.3', '6.4'],
  },
  equations: {
    category: 'Algebra',
    skills: [
      'One-step equations',
      'Two-step linear equations',
      'Brackets and unknowns on both sides',
      'Factorising quadratics',
    ],
    codes: ['2.9', '3.14', '3.14', '5.8'],
  },
  ratio: {
    category: 'Ratio and proportion',
    skills: [
      'Sharing in a ratio',
      'Ratio from a difference',
      'Changing ratios',
      'Inverse square proportion',
    ],
    codes: ['3.5', '3.5', '5.1', '7.3'],
  },
  measures: {
    category: 'Geometry and measures',
    skills: [
      'Area of rectangles',
      'Area of triangles and trapezia',
      'Pythagoras’ theorem',
      'Similar solids, area and volume',
    ],
    codes: ['2.11', '2.11', '4.9', '6.8'],
  },
  probability: {
    category: 'Probability',
    skills: [
      'Simple probability',
      'Expected frequency',
      'Without replacement',
      'Conditional probability',
    ],
    codes: ['2.12', '4.19', '5.22', '7.17'],
  },
  averages: {
    category: 'Statistics',
    skills: ['Finding the range', 'Missing values from a mean', 'Combined means', 'Missing group sizes'],
    codes: ['2.14', '2.14', '4.18', '2.14'],
  },
} satisfies Record<Topic, { category: string; skills: string[]; codes: string[] }>
