import type { Puzzle } from './types.ts'

// The player may have rearranged the model. Anchor the next step to the
// quantities in the story, without assuming which side a term appears on.
const tips: Record<string, string> = {
  tickets: 'Take the booking fee off the total. The rest is shared equally between the tickets.',
  temperature: 'Work backwards from noon. Move down the number line by the size of the rise, even if you pass zero.',
  shares: 'Add the two ratio numbers to count the parts. Divide the prize equally between those parts.',
  border: 'Half the perimeter is one length plus one width. Which of those can you subtract?',
  triangle: 'Subtract the top angle from the angle sum of a triangle. Share what remains between the base angles.',
  consecutive: 'The mean of three consecutive numbers is the middle one. Which locker comes just before it?',
  speed: 'Find the distance covered in one hour by sharing the total distance equally across the hours.',
  target: 'Multiply the target mean by the number of games. How much of that total has Nia already scored?',
  sale: 'Write the percentage saved as a decimal. Divide the saving in pounds by that decimal to recover the full price.',

  ages: 'The age gap stays the same. In the future, how many copies of Ali’s future age make up that gap?',
  taxis: 'Find the gap between the starting fares. How much does that gap shrink with each mile?',
  discount: 'Find the percentage of the original price still being paid. Divide the sale price by that decimal multiplier.',
  rows: 'Subtract the front row’s seats and divide by the increase per row. This counts steps back from row one.',
  ratio: 'How many ratio parts make up the difference in paint volumes? Find one part, then scale up to the red share.',
  angles: 'Take the extra degrees off the triangle’s angle sum. How many copies of the smallest angle remain?',
  meet: 'Add the speeds to find how much of the gap closes each hour. Divide the full gap by that rate.',
  packs: 'Remove the loose beads before dividing into kits. Which beads still need taking out of each kit?',
  reading: 'Use a common denominator to find the fraction left unread. Divide the unread page count by that fraction.',

  rectangle: 'Look for a pair of positive factors of the area that differ by the stated length gap.',
  path: 'Expand the outer area and cancel the pool area. Divide through by four before factorising. The width must be positive.',
  matches: 'Double the number of matches. Which two consecutive positive integers multiply to that total?',
  square: 'Both lengths are positive. Take the square root of the area scale factor to find the side length multiplier.',
  cafe: 'Scale both orders to have the same number of drinks. Subtract the bills to isolate the cost of the extra toasties.',
  arena: 'Imagine every ticket cost the child price. How much extra did each adult ticket add to that total?',
  rates: 'Multiply both sides by a common multiple of the two filling times to clear the fractions. Keep the answer exact.',
  crew: 'Divide the total worker-hours by the shorter time. That gives the whole crew, so remember who is already there.',
  savings: 'Undo the second year’s growth first by dividing by its multiplier. Then undo the first year’s growth.',
}

export function solveTip(puzzle: Puzzle): string {
  if (!Object.hasOwn(tips, puzzle.family)) throw new Error('Missing solve tip for ' + puzzle.family)
  return tips[puzzle.family]
}
