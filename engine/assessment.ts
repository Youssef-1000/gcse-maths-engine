import { type Level, type Question, type Topic } from './core.ts'

function item(level: Level, topic: Topic, prompt: string, answer: string, ...steps: string[]): Question {
  return { level, topic, prompt, answer, steps }
}

export const diagnostic = [
  item(0, 'percentages', 'What is 20% of 45?', '9', '20% is one fifth.', 'Divide 45 by 5 to get 9.'),
  item(
    0,
    'equations',
    'Solve x + 17 = 32.',
    '15',
    'Undo the addition by subtracting 17 from both sides.',
    'x = 32 − 17 = 15.',
  ),
  item(
    0,
    'averages',
    'Find the range of these numbers: 12, 3, 17, 9, 11.',
    '14',
    'Look for the largest and smallest numbers.',
    'The range is 17 − 3 = 14.',
  ),
  item(
    1,
    'ratio',
    'Red and blue counters are in the ratio 3 : 5. There are 10 more blue than red. How many counters are there altogether?',
    '40',
    'The difference is 2 parts, so one part is 10 ÷ 2 = 5 counters.',
    'There are 8 parts in total. 8 × 5 = 40.',
  ),
  item(
    1,
    'measures',
    'A triangle has area 36 cm² and base 9 cm. Find its perpendicular height in cm.',
    '8',
    'Area is half the base times the perpendicular height.',
    'Double the area and divide by the base. 72 ÷ 9 = 8 cm.',
  ),
  item(
    1,
    'probability',
    'A spinner has a 3/8 chance of landing on green. How many greens would you expect in 120 spins?',
    '45',
    'Multiply the probability by the number of spins.',
    '120 ÷ 8 × 3 = 45.',
  ),
  item(
    2,
    'percentages',
    'A coat costs £78 after a 35% discount. What was its original price in pounds?',
    '120',
    '£78 is 65% of the original price.',
    'Divide 78 by 0.65 to recover the original £120.',
  ),
  item(
    2,
    'equations',
    'Solve 4(x − 3) = 2x + 8.',
    '10',
    'Expand to get 4x − 12 = 2x + 8.',
    'Subtract 2x and add 12 to get 2x = 20, so x = 10.',
  ),
  item(
    2,
    'probability',
    'A bag has 6 green and 4 blue balls. Two are drawn at random without replacement. What is the probability both are green?',
    '1/3',
    'After a green ball is taken, 5 of the 9 remaining balls are green.',
    'Multiply 6/10 by 5/9 to get 30/90 = 1/3.',
  ),
  item(
    3,
    'ratio',
    'y is inversely proportional to x². When x = 6, y = 12. Find y when x = 4.',
    '27',
    'Multiply y by x² to get the constant 12 × 36 = 432.',
    'When x = 4, divide 432 by 16 to get 27.',
  ),
  item(
    3,
    'averages',
    'One group of 15 has a mean of 24. Another group has a mean of 14. Their combined mean is 20. How many are in the second group?',
    '10',
    'The first group contributes 15 × (24 − 20) = 60 points above the combined mean.',
    'The other group averages 6 points below it. 60 ÷ 6 = 10 people.',
  ),
  item(
    3,
    'measures',
    'Two similar solids have volumes in the ratio 27 : 64. Their surface areas differ by 70 cm². Find the smaller surface area in cm².',
    '90',
    'Cube roots give a length ratio of 3 : 4. Square it for the area ratio of 9 : 16.',
    'The difference of 7 parts represents 70 cm², so 9 parts is 90 cm².',
  ),
]

export const bands = ['0–3', '4–6', '7–9', '10–12']
export function recommend(score: number): Level {
  if (!Number.isInteger(score) || score < 0 || score > diagnostic.length)
    throw RangeError('Invalid diagnostic score')
  return score < 4 ? 0 : score < 7 ? 1 : score < 10 ? 2 : 3
}

// Each short set ends with a problem combining more than one step.
export const challenges: Question[][] = [
  [
    item(
      0,
      'measures',
      'A rectangle is 7 cm long and 4 cm wide. How many cm longer is its perimeter than that of a square of side 5 cm?',
      '2',
      'The rectangle has perimeter 2 × (7 + 4) = 22 cm.',
      'The square has perimeter 4 × 5 = 20 cm. The difference is 2 cm.',
    ),
    item(
      0,
      'averages',
      'The range of four whole numbers is 13. Three are 5, 9 and 14. What is the greatest possible fourth number?',
      '18',
      'For the greatest value, use 5 as the minimum.',
      'The maximum is 5 + 13 = 18. Both 9 and 14 lie between 5 and 18.',
    ),
    item(
      0,
      'percentages',
      'A £40 game is reduced by 25%. You have £18 and save £3 each week. How many more weeks until you can buy it?',
      '4',
      'A quarter of £40 is £10, so the game costs £30.',
      'You need £12 more. Divide by £3 per week to get 4 weeks.',
    ),
  ],
  [
    item(
      1,
      'ratio',
      'Red and blue counters are in the ratio 3 : 7. There are 16 more blue than red. How many are red?',
      '12',
      'The gap is 4 parts, so each part is 16 ÷ 4 = 4.',
      'There are 3 × 4 = 12 red counters.',
    ),
    item(
      1,
      'equations',
      'The length of a rectangle is 3 cm more than twice its width. Its perimeter is 42 cm. Find its width in cm.',
      '6',
      'Let the width be w. Half the perimeter is w + 2w + 3 = 21.',
      'Subtract 3 to get 3w = 18. Divide by 3 to get 6 cm.',
    ),
    item(
      1,
      'averages',
      'Four tests have a mean score of 16. After two more tests, the mean is 18. Your fifth score was 19. What was your sixth?',
      '25',
      'The total increases from 4 × 16 = 64 to 6 × 18 = 108.',
      'The last two scores add to 44. Subtract 19 to get 25.',
    ),
  ],
  [
    item(
      2,
      'percentages',
      'After a 20% rise followed by a 10% fall, a price is £81. What was the original price in pounds?',
      '75',
      'The combined multiplier is 1.2 × 0.9 = 1.08.',
      'Divide 81 by 1.08 to get £75.',
    ),
    item(
      2,
      'measures',
      'A rectangle has width 5 cm and diagonal 13 cm. A square has the same perimeter as the rectangle. Find the area of the square in cm².',
      '72.25',
      'Pythagoras gives the length as √(169 − 25) = 12 cm.',
      'The perimeter is 34 cm, so the square has side 8.5 cm. Square this to get 72.25 cm².',
    ),
    item(
      2,
      'probability',
      'A bag contains 5 red and 3 blue balls. Two balls are drawn at random without replacement. What is the probability they are different colours?',
      '15/28',
      'The chance of red then blue is 5/8 × 3/7 = 15/56.',
      'Blue then red is equally likely. Add the probabilities to get 30/56 = 15/28.',
    ),
  ],
  [
    item(
      3,
      'equations',
      'Two positive numbers have sum 11 and product 19. Find the sum of their squares.',
      '83',
      'Expand (a + b)² to get a² + 2ab + b².',
      'Subtract twice the product from the squared sum. 121 − 38 = 83.',
    ),
    item(
      3,
      'measures',
      'A solid is enlarged. Its surface area increases by 44% and its volume increases by 364 cm³. Find its original volume in cm³.',
      '500',
      'The area multiplier is 1.44, so the length multiplier is √1.44 = 1.2.',
      'The volume multiplier is 1.2³ = 1.728. The extra 0.728 of the original is 364 cm³.',
      'Divide 364 by 0.728 to get 500 cm³.',
    ),
    item(
      3,
      'probability',
      'A bag contains 4 red balls and some blue balls. Two are drawn at random without replacement. The chance of two reds is 2/15. How many blue balls are in the bag?',
      '6',
      'Let n be the total. Then 4/n × 3/(n − 1) = 2/15.',
      'Rearrange to n(n − 1) = 90. The consecutive positive factors are 10 and 9.',
      'There are 10 balls, of which 10 − 4 = 6 are blue.',
    ),
  ],
]
