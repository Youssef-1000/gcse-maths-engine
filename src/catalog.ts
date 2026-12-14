import type { Topic } from '../engine/index.ts'
import { Calculator, ChartColumn, Dices, Equal, Proportions, Shapes } from 'lucide-preact'

export const catalog = {
  percentages: {
    title: 'Percentages',
    category: 'Number',
    Icon: Calculator,
    skills: [
      'Percentages of amounts',
      'Percentage increases',
      'Reverse percentages',
      'Successive percentage changes',
    ],
    tips: [
      'A percentage tells you how many parts out of 100. To find 5%, divide by 20, then build other multiples of 5% from there.',
      'An increase gives you the original amount plus the extra percentage. Check that your answer is larger than the starting value.',
      'After a discount, the price you know is only part of the original. Work out which percentage remains before you divide.',
      'Apply each percentage to the current amount. Equal rises and falls do not cancel because the bases are different.',
    ],
  },
  equations: {
    title: 'Solving equations',
    category: 'Algebra',
    Icon: Equal,
    skills: [
      'One-step equations',
      'Two-step linear equations',
      'Brackets and unknowns on both sides',
      'Factorising quadratics',
    ],
    tips: [
      'Keep the two sides balanced. Undo adding a number by subtracting it from both sides.',
      'Undo addition or subtraction before dividing by the coefficient of x. Substitute your result into the original equation to check.',
      'Expand brackets first. Bring the terms containing x together on one side and the constants onto the other.',
      'Look for two brackets whose product gives the quadratic. If their product is zero, at least one bracket must equal zero.',
    ],
  },
  ratio: {
    title: 'Ratio and proportion',
    category: 'Ratio and proportion',
    Icon: Proportions,
    skills: [
      'Sharing in a ratio',
      'Ratio from a difference',
      'Changing ratios',
      'Inverse square proportion',
    ],
    tips: [
      'Add the numbers in the ratio to find the total number of equal parts. Divide the amount by this total.',
      'When you know the difference between two shares, subtract the parts to find how many equal parts make up the gap.',
      'Identify the quantity that stays fixed. Use that quantity to compare the parts before and after the change.',
      'If y is inversely proportional to x² then yx² stays constant. Doubling x reduces y to one quarter.',
    ],
  },
  measures: {
    title: 'Area and length',
    category: 'Geometry and measures',
    Icon: Shapes,
    skills: [
      'Area of rectangles',
      'Area of triangles and trapezia',
      'Pythagoras’ theorem',
      'Similar solids, area and volume',
    ],
    tips: [
      'Count how many squares fit along one side and multiply by the number of rows. Area uses square units.',
      'For a triangle, halve the base times the perpendicular height. For a trapezium, multiply the average of the two parallel lengths by the perpendicular height.',
      'In a right-angled triangle, the squares of the two shorter lengths add to the square of the hypotenuse. This longest side is opposite the right angle.',
      'A length scale factor of k gives an area scale factor of k² and a volume scale factor of k³. Always go back to lengths first.',
    ],
  },
  probability: {
    title: 'Probability',
    category: 'Probability',
    Icon: Dices,
    skills: [
      'Simple probability',
      'Expected frequency',
      'Without replacement',
      'Conditional probability',
    ],
    tips: [
      'For equally likely outcomes, divide the number you want by the total. A probability is between 0 and 1.',
      'Multiply the probability by the number of trials. This gives an average prediction, so the actual result may be different.',
      'Without replacement, one fewer object is available at the second draw. Update both the desired count and the total before multiplying along a branch.',
      'Restrict your sample space to the outcomes that satisfy the given condition. Count the successful outcomes within that smaller group.',
    ],
  },
  averages: {
    title: 'Averages and range',
    category: 'Statistics',
    Icon: ChartColumn,
    skills: ['Finding the range', 'Missing values from a mean', 'Combined means', 'Missing group sizes'],
    tips: [
      'Range measures spread. Find the largest and smallest values, even if they appear in the middle of the list.',
      'The mean is the total divided by the number of values. Reverse this to recover the total, then subtract the values you know.',
      'A larger group contributes more to the combined mean. Add up both group totals before dividing by the number of people.',
      'The total distance of values above the mean balances the total distance below it. Use this to recover a missing group size.',
    ],
  },
} satisfies Record<
  Topic,
  { title: string; category: string; Icon: typeof Calculator; skills: string[]; tips: string[] }
>
