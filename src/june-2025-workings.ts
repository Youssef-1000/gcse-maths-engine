// Original solutions verified against the June 2025 Pearson 1MA1 papers and schemes.
// Paper, question, starting PDF page, Maths Genie code, hint, working, final answer.
type Entry = [
  paper: `${1 | 2 | 3}${'F' | 'H'}`, question: number, page: number, topic: string,
  hint: string, steps: [string, string, ...string[]], answer: string,
]

export const juneWorkings: Entry[] = [
  ['1F', 6, 3, '1.1', 'Use a row for June and the two columns for the three-month comparison.', [
    '(a) Add the two June figures, 27 + 15.',
    '(b) Across all three months there were 33 + 40 + 27 = 100 blue pens and 20 + 14 + 15 = 49 red pens.',
    'Double the red total before comparing. Twice 49 is 98, just below 100.',
  ], '(a) 42 pens. (b) Yes, 100 > 98.'],
  ['1F', 9, 6, '2.7', 'Decide who is younger before choosing the sign in part (a).', [
    '(a) Start with x and take away the age difference of 5.',
    '(b) Twice an age means two equal copies of x, so add x + x.',
    '(c) Share 12 equally between the four copies of y. Check by multiplying back by 4.',
  ], '(a) x − 5. (b) 2x. (c) y = 3.'],
  ['1F', 10, 7, '1.7', 'Round to thousands in (a). In (b), choose numbers that are easy to multiply.', [
    '(a) The halfway point between 23,000 and 24,000 is 23,500. The number is above it, so round up.',
    '(b) To one significant figure, 5.9 becomes 6 and 98.1 becomes 100. Multiply these rounded values.',
  ], '(a) 24,000. (b) About 600.'],
  ['1F', 11, 7, '3.2', 'In (a), express both fractions in eighths. In (b), start with one fifth.', [
    '(a) One quarter is two eighths. Subtract the numerators in 5/8 − 2/8 and keep the common denominator.',
    '(b) Divide 40 by 5 to get 8 in each part, then take two parts.',
  ], '(a) 3/8. (b) 16.'],
  ['1F', 12, 8, '1.3', 'Compare journey lengths, not arrival times. Split each journey at the hour if needed.', [
    '(a) The first journey takes 53 − 7 = 46 minutes. The second takes 13 minutes to 09:00 and another 22 minutes, so 35 minutes.',
    'The third takes 55 − 7 = 48 minutes. The shortest time is 35 minutes.',
    '(b) The scheduled wait from 09:25 to 09:30 is 5 minutes. Add the 35-minute delay.',
  ], '(a) The 08:47 train. (b) 40 minutes.'],
  ['1F', 14, 10, '1.4', 'A scale compares lengths in the same unit. Change the real length to centimetres first.', [
    'Each kilometre contains 1,000 metres of 100 cm each. That makes 1.6 km equal to 160,000 cm.',
    'Each map centimetre stands for 20,000 real centimetres. Divide 160,000 by 20,000.',
  ], '8 cm'],
  ['1F', 22, 16, '2.4', 'The 1 : 3 split applies only to the chocolates left after counting the dark ones.', [
    '(a) There are 280 ÷ 7 = 40 dark chocolates. That leaves 240 for the other two flavours.',
    'Four equal parts make 240, so three parts give 180 white chocolates. Divide both terms of 180 : 40 by 40.',
    '(b) Removing milk chocolates changes neither of the counts in the white-to-dark ratio.',
  ], '(a) n = 4.5. (b) No, the ratio stays 180 : 40.'],
  ['1F', 23, 17, '5.4', 'Write both values as ordinary numbers before adding.', [
    'The powers of ten move the decimal points two and three places to the right, giving 570 and 9,800.',
    'The total is 10,370. Move the decimal point four places left to get a number between 1 and 10, then compensate with a power of ten.',
  ], '1.037 × 10⁴'],
  ['2F', 5, 3, '1.4', 'Choose a unit that keeps the measurement a sensible size.', [
    '(i) A height is a length. A mountain might be hundreds or thousands of metres high.',
    '(ii) A button has a small mass. Kilograms would give a very small decimal, so use a smaller unit.',
  ], 'For example, (i) metres and (ii) grams.'],
  ['2F', 7, 4, '3.13', 'Call the number of boards n and write the total cost using n.', [
    'Each board contributes £55, so the total cost satisfies 55n = 330.',
    'Divide both sides by 55. Multiplying the result by £55 should give £330.',
  ], '6 floorboards'],
  ['2F', 8, 4, '2.14', 'Tally the repeats, then circle the smallest and largest values.', [
    '(a) The value 6 occurs three times. Its nearest rival, 14, occurs only twice.',
    '(b) The range is the gap between the extremes. Subtract 5 from 14.',
  ], '(a) Mode 6. (b) Range 9.'],
  ['2F', 10, 6, '3.4', 'Imagine 100 cars. The second part of the ratio counts only the non-electric cars.', [
    'Of every 100 cars, 20 were electric, leaving 80 that were not electric.',
    'Write 20 : 80 in the order requested. Divide both terms by their highest common factor, 20.',
  ], '1 : 4'],
  ['2F', 11, 6, '5.5', 'Compare the times in minutes. For the distance, match the time unit to miles per hour.', [
    '(a) Add just the driving times to get 150 + 75 = 225 minutes. Four hours is 4 × 60 = 240 minutes.',
    '(b) At a steady speed the distance doubles when time doubles. Multiply 65 miles by 2.',
  ], '(a) 225 < 240, so the driving time is under 4 hours. (b) 130 miles.'],
  ['2F', 15, 10, '4.19', 'Use the total after the extra buttons go in as the denominator.', [
    'There are now 20 + 12 = 32 buttons. A blue probability of 1/4 means 32 ÷ 4 = 8 must be blue.',
    'Six were already blue, so just 2 of the new buttons were blue. The remaining 12 − 2 additions were red.',
  ], '10 red buttons added'],
  ['2F', 17, 12, '3.7', 'Find the unpaid percentage first.', [
    'The share left after the grant is 100% − 85% = 15%.',
    'Ten per cent of £9,000 is £900. Half of this gives £450 for 5%. Add the two amounts.',
  ], '£1,350'],
  ['2F', 27, 20, '5.5', 'Find the mass of one rod and match its units to the trolley limit.', [
    'Mass is density times volume. Each rod has mass 8 × 1,500 = 12,000 g, or 12 kg.',
    'Divide the 300 kg limit by 12 kg per rod. The division is exact, so one more rod would exceed the limit.',
  ], '25 rods'],
  ['2F', 29, 22, '4.7', 'Add the previous two terms each time. Keep the letter a throughout.', [
    'The fourth term is 3a + 4a = 7a. The fifth is 4a + 7a = 11a.',
    'Set 11a equal to 286, then divide both sides by 11.',
  ], 'a = 26'],
  ['3F', 3, 2, '2.5', 'What denominator does the word “percent” suggest?', [
    'A percentage counts parts out of 100. Here the number of parts is 19.',
    'Check for common factors. Neither 2 nor 5 divides 19, so the fraction is already in simplest form.',
  ], '19/100'],
  ['3F', 6, 3, '2.1', 'Separate the value of the known notes before counting the others.', [
    'The six larger notes contribute 6 × £20 = £120. This leaves £400 − £120 = £280.',
    'Divide the remaining value by £10 per note.',
  ], '28 ten-pound notes'],
  ['3F', 11, 6, '1.4', 'Change both heights to centimetres before subtracting.', [
    'There are 100 centimetres in a metre, so 1.2 m is 120 cm.',
    'Subtract the smaller height from the larger one, 136 − 120.',
  ], '16 cm'],
  ['3F', 12, 7, '4.7', 'The two sequences have different rules. Find the common difference for the second one.', [
    '(a) Put n = 3 into the given formula to get 4 × 3 − 1.',
    '(b) Start at 9 and add 6 each time. The gap from 9 to 63 is 54, exactly nine jumps of 6.',
    'The starting number is term 1, so nine jumps lead to term 10.',
  ], '(a) 11. (b) Yes, 63 is the tenth term.'],
  ['3F', 16, 10, '2.4', 'Find the wins first. Share the other games equally between losses and draws.', [
    'One eighth of 48 is 6, so the team wins 3 × 6 = 18 games.',
    'That leaves 48 − 18 = 30 games. Halve 30 to count just the losses.',
  ], '15 losses'],
  ['3F', 23, 17, '5.6', 'When undoing a division, multiply the whole of the other side.', [
    '(a) After subtracting 5, the entire expression p − 5 must be multiplied by 3. Expand 3(p − 5) to check the constant.',
    '(b) The largest common factor is 2xy. Dividing the first term by it leaves x² and the second leaves 2y.',
  ], '(a) The −5 was not multiplied by 3. The correct formula is m = 3p − 15. (b) 2xy(x² + 2y).'],
  ['3F', 24, 18, '3.8', 'Percentage profit compares the gain with the original cost.', [
    'There are 200 ÷ 5 = 40 bags. Selling them for £1 each brings in £40.',
    'The gain is £40 − £25 = £15. Express 15 as a percentage of 25 by calculating 15 ÷ 25 × 100.',
  ], '60% profit'],
  ['3F', 25, 19, '3.9', 'Compare the same weight in the same currency. Dollars per kilogram works well.', [
    'In London, 2 kg costs 3.75 × 1.20 = 4.50 dollars. Divide by 2 to get $2.25 per kg.',
    'In New York, divide $4.90 by 5 to get $0.98 per pound. Multiply by 2.2 to get $2.156 per kg.',
    'Compare the unrounded costs. The lower cost per kilogram is better value.',
  ], 'New York, about $2.16 per kg compared with $2.25.'],
  ['1H', 11, 13, '7.3', 'There are two constants of proportionality. Find them separately, using w as the link.', [
    'Inverse proportion makes Tw constant. Since 20 × 6 = 120, the new w is 120 ÷ 48 = 2.5.',
    'Write w = k∛d. When d = 8, the cube root is 2, so 1 = 2k and k = 1/2.',
    'Now 2.5 = ∛d / 2. Double to get ∛d = 5, then cube both sides.',
  ], 'd = 125'],
  ['1H', 13, 16, '6.1', 'Only the digits 81 repeat in y. Shift the decimal point until the recurring tails match.', [
    'For x, subtract x from 10x. The tails cancel to give 9x = 2, so x = 2/9.',
    'For y, compare 1000y = 681.8181… with 10y = 6.8181… . Subtraction gives 990y = 675, hence y = 15/22.',
    'Multiply 2/9 by 15/22. Cancel the 2 against 22 and divide 15 and 9 by 3.',
  ], '5/33'],
  ['1H', 14, 17, '7.17', 'An even sum needs matching parity. For a product, count the odd case first.', [
    'There are 9 × 8 ÷ 2 = 36 unordered pairs. Five numbers are odd and four are even.',
    'An even sum comes from two odd or two even numbers. That gives 5 × 4 ÷ 2 + 4 × 3 ÷ 2 = 16 pairs.',
    'Only the 10 odd-odd pairs give odd products, leaving 26 pairs with even products. Both probabilities have the same denominator.',
  ], 'No. The even sum has probability 16/36, below 26/36 for the even product.'],
  ['1H', 16, 19, '7.1', 'Use a square root in (a) and the conjugate of the denominator in (b).', [
    '(a) Multiply both parts of the fraction by √7. The denominator becomes 7 and the numerator becomes 35√7.',
    '(b) Write √27 as 3√3. Multiply top and bottom by 2 + √3 to make the denominator 4 − 3 = 1.',
    'Expand the numerator to get 6√3 + 9 − 2 − √3. Collect the integers and the multiples of √3 separately.',
  ], '(a) 5√7. (b) a = 7, b = 5.'],
  ['1H', 17, 20, '7.9', 'Apply the right-hand function first. Watch the squared terms when the two composites are combined.', [
    'Substituting h into g gives 1 − 3(2x² − 1) = 4 − 6x².',
    'Substituting g into h gives 2(1 − 3x)² − 1 = 1 − 12x + 18x².',
    'Three times the first result plus the second is 12 − 18x² + 1 − 12x + 18x² = 13 − 12x. Equate this to zero.',
  ], 'Exactly one solution, x = 13/12, because the resulting equation is linear with non-zero gradient.'],
  ['2H', 11, 10, '5.22', 'Mark the two paths with exactly one pass. The order of pass and fail matters.', [
    '(a) Branches from the same point sum to 1. Subtract 0.8 from 1 for Freya’s failure branch. Use the same pass and fail pair for Ria on each branch.',
    '(b) Freya alone passes with probability 0.8 × 0.15 = 0.12. Ria alone passes with probability 0.2 × 0.85 = 0.17.',
    'The two paths cannot occur together, so add the two probabilities.',
  ], '(a) Freya fails 0.2. Ria passes 0.85 and fails 0.15 on either branch. (b) 0.29.'],
  ['2H', 14, 13, '6.3', 'First and second place are different. Do not divide by two when counting an ordered pair.', [
    'There are 15 choices for the first dog, then 14 for the second. That gives 210 ordered outcomes.',
    'For the cats there are 12 × 11 = 132 outcomes. Every dog result can be paired with any cat result, so multiply 210 by 132.',
  ], '27,720 ways'],
  ['2H', 16, 15, '6.8', 'Decide which way the scale factor goes. For part (b) you are scaling up.', [
    'The large-to-small volume ratio is 1,350 ÷ 90 = 15. The corresponding length factor is ∛15.',
    '(a) Divide 12 by ∛15 for the smaller height, about 4.8658 cm. Round only at the end.',
    '(b) Areas scale by the square of the length factor. Keep the cube root exact.',
  ], '(a) 4.9 cm. (b) p = (∛15)².'],
  ['2H', 20, 19, '5.14', 'Find D one quarter of the way from A to B. Then move along the line using its gradient.', [
    'From A to B the change is (16, −8). A quarter of that is (4, −2), so D is (4, 6).',
    'Moving from x = 4 to x = −2 gives a horizontal change of −6. Multiply by the gradient √3 to obtain the vertical change.',
    'The new height is 6 − 6√3. Since 3 > 25/9, we have √3 > 5/3, so the drop exceeds 10.',
  ], 'f = 6 − 6√3 < −4'],
  ['2H', 23, 22, '7.12', 'Draw diagonal BD. Find its length in triangle BCD before working out the two angles at B.', [
    'Use the cosine rule to get BD² = 12² + 9² − 2 × 12 × 9 × cos 60° = 117.',
    'In triangle BCD the sine rule gives sin CBD = 9 sin 60° / √117. This angle is acute because its opposite side is shorter than BD. It is about 46.1°.',
    'In triangle ABD, sin ABD = 6 sin 125° / √117. The angle must be acute since A is obtuse. It is about 27.0°.',
    'Add the two angles at B using unrounded values, then round to the nearest degree.',
  ], '∠ABC = 73° to the nearest degree'],
  ['3H', 12, 11, '5.3', 'Work backwards through the changes. Which amount represents 100% at each stage?', [
    '(a) The £440 represents 110% of the original, so divide by 1.10 to recover £400. Taking 10% of £440 uses the wrong base.',
    '(b) The December total is 150% of November’s sales. Divide 180 by 1.5 to find 120 for November.',
    'November was 75% of October. Divide 120 by 0.75 to undo that decrease.',
  ], '(a) No, the original was £400. (b) 160 bikes.'],
  ['3H', 15, 14, '4.19', 'Split “at least two” into exactly two and all three. Replacement keeps each probability unchanged.', [
    'Exactly two blues can occur in three orders. Each order has probability (7/10)² × 3/10 = 147/1000.',
    'All three blue has probability (7/10)³ = 343/1000.',
    'Add the four disjoint paths to obtain (3 × 147 + 343)/1000. Divide numerator and denominator by 8.',
  ], '784/1000 = 98/125'],
  ['3H', 16, 15, '4.14', 'Call the cylinder height h. What happens to the factor of one third in the cone volume?', [
    'The common base area is π × 8² = 64π cm². The cylinder volume is 64πh.',
    'The cone has height 3h, so its volume is 64π × 3h ÷ 3 = 64πh too.',
    'Solve 128πh = 640π to get h = 5 cm. The question asks for three times this height.',
  ], 'Cone height 15 cm'],
  ['3H', 21, 20, '8.1', 'Make y the subject of the straight-line equation. Square the whole bracket when substituting.', [
    'Substitute y = 2 − 3x into the quadratic to obtain 3x² + 2(2 − 3x)² = 44.',
    'Expand and collect to get 21x² − 24x − 36 = 0. Divide by 3 to give 7x² − 8x − 12 = 0.',
    'Factor as (7x + 6)(x − 2) = 0. Substitute each root into y = 2 − 3x, keeping the two pairs together.',
  ], '(2, −4) or (−6/7, 32/7)'],
  ['3H', 23, 22, '8.10', 'Write both MN and MP in terms of a and b. Compare the a coefficients to find the multiplier.', [
    'The position vector of C is a + 2b, so BC = a − b. Move 5/8 of this vector from B to get ON = (5a + 19b)/8.',
    'Subtract OM = a/2 to obtain MN = (a + 19b)/8. Going via C gives MP = a/2 + (2 + 2k)b.',
    'Since M, N and P are collinear, MP is a multiple of MN. The a terms show the multiplier is 4.',
    'Equating the b coefficients gives 2 + 2k = 4 × 19/8 = 19/2. Subtract 2 and halve the result.',
  ], 'k = 15/4'],
]
