import type { Working } from './types.ts'

// June 2024 · Edexcel GCSE 1MA1. Original explanations only.
export const june2024: Working[] = [
  ['1F', 2, 2, '2.5', "A percentage is out of 100.", [
    "0.3 is three tenths.",
    "Multiply both parts of 3/10 by 10.",
  ], "30%"],
  ['1F', 3, 2, '2.10', "Compare with a straight angle.", [
    "Follow the marked arc around the outside.",
    "It exceeds 180° but is less than a full turn.",
  ], "Reflex angle"],
  ['1F', 5, 2, '1.9', "Look for equal factors.", [
    "8×8 = 64.",
    "Take the positive root for one example.",
  ], "8"],
  ['1F', 6, 3, '2.1', "Subtract change before splitting the cost.", [
    "£10 − £1.80 leaves £8.20 spent. Cakes cost 4×£1.30 = £5.20.",
    "The remaining £3 covers two tins. Halve it.",
  ], "£1.50"],
  ['1F', 8, 5, '2.10', "Think about a full turn.", [
    "Angles around a point sum to 360°.",
    "The two labelled angles use 220° + 90° = 310°. Subtract from 360°.",
  ], "50°, angles around a point"],
  ['1F', 9, 6, '2.8', "Reverse the operations in reverse order.", [
    "13×2 − 10 = 16. To recover the other input use (28 + 10) ÷ 2.",
    "For unchanged output solve 2x − 10 = x. Check 2×10 − 10 = 10.",
  ], "(a) 16. (b) 19. (c) 10."],
  ['1F', 11, 7, '1.8', "Do powers and brackets before other operations.", [
    "Two negatives divide to a positive. Five factors of 2 give 2×2×2×2×2.",
    "To finish at 2 you need 6 before subtracting 4. Make the divisor 5 by grouping 3 + 2.",
  ], "(a) 3. (b) 32. (c) 30 ÷ (3 + 2) − 4 = 2."],
  ['1F', 12, 8, '2.11', "The perimeter contains two lengths.", [
    "The triangle totals 14 + 30 + 36 = 80 cm. One quarter gives 20 cm.",
    "Remove both 4 cm sides. Divide the remaining 12 cm by two.",
  ], "6 cm"],
  ['1F', 13, 9, '2.12', "Equal values of coins need different counts.", [
    "Both notes exceed £5, so the first event is certain.",
    "Each coin type contributes 20p. There are 20 pennies and ten 2p coins, so the chance is 20/30.",
  ], "(a) 1. (b) 2/3."],
  ['1F', 15, 11, '2.14', "Count to the middle of the ordered leaves.", [
    "The 8th of 15 values is 64. The extremes give 81 − 45 = 36.",
    "Compare 64 with the children’s median of 75. A lower time means a faster run.",
  ], "(a) 64 minutes. (b) 36 minutes. (c) Adults were typically 11 minutes faster by median time."],
  ['1F', 17, 13, '3.14', "Undo the outer multiplication first.", [
    "Divide by 2 to get 4x − 5 = 9.",
    "Add 5 then divide 14 by 4.",
  ], "x = 3.5"],
  ['1F', 21, 15, '3.2', "Use fifteenths, then check the remainder in (b).", [
    "3⅘ − 1⅔ = 57/15 − 25/15 = 32/15.",
    "35 ÷ 24 leaves 11 because 35 − 24 = 11. Kevin used 9 as the remainder.",
  ], "(a) 2 2/15. (b) It should be 1 11/24."],
  ['1F', 22, [16, 17], '2.11', "Subtract the missing corner.", [
    "The area is 10×8 − (10 − 6)(8 − 5) = 68 m².",
    "Three tins hold 7.5 litres. Initially that covers 75 m². At 11 m² per litre it covers 82.5 m².",
  ], "(a) Yes, 75 > 68. (b) Still enough because coverage improves."],
  ['1F', 23, 18, '5.23', "The complement includes points outside both circles.", [
    "Exclude everything inside P, including the overlap.",
    "For the union count the five entries in either circle once each, out of nine.",
  ], "(a) 10, 11, 13, 14, 16, 17. (b) 5/9."],
  ['1F', 24, 19, '3.9', "Estimate the number of 10 km sections.", [
    "Round 513 km to 500 km, giving 50 sections.",
    "Round €0.81 to €0.80 and multiply by 50. Both quantities were rounded down.",
  ], "(a) €40. (b) Underestimate."],
  ['1F', 25, 20, '5.14', "Start at the y-intercept.", [
    "L passes through (0, 3) and (2, 6), giving gradient (6 − 3)/2.",
    "For M’s parallel keep gradient 5 but change the intercept.",
  ], "(a) y = 1.5x + 3. (b) For example y = 5x + 1."],
  ['1F', 26, 21, '3.5', "Match the medium shares across ratios.", [
    "Empty jars total 400×3/8 = 150. Scale 1 : 2 to 4 : 8, giving 3 : 4 : 8 overall.",
    "Small empty jars number 150×3/15 = 30. Divide by all 400 and multiply by 100.",
  ], "7.5%"],
  ['1F', 28, 22, '4.5', "Collect x on the left.", [
    "Add x/2 to both sides then subtract 11. This gives 1.5x ≤ −6.",
    "Divide by positive 1.5, keeping the inequality direction.",
  ], "x ≤ −4"],
  ['2F', 3, 2, '2.5', "Think of hundredths.", [
    "31/100 means 3 tenths plus 1 hundredth.",
    "Place 3 and 1 after the decimal point.",
  ], "0.31"],
  ['2F', 4, 2, '1.11', "List nearby products.", [
    "7×4 = 28, below 30.",
    "Add another 7 to reach the interval.",
  ], "35"],
  ['2F', 5, 2, '2.6', "Look at the coefficient.", [
    "2m means m + m.",
    "The same thing written as a product is 2×m.",
  ], "2"],
  ['2F', 6, 3, '1.13', "Each quarter-square represents one house.", [
    "January shows 2½ squares, worth 10. For April divide 11 by 4 to get 2¾ squares.",
    "February and March show 9 and 12. Subtract 10 + 9 + 12 + 11 from 60.",
  ], "(a) 10. (b) 2 full squares and three quarters. (c) 18."],
  ['2F', 7, 4, '2.10', "Measure at the original print size.", [
    "Line up zero with one end and read the other end. For the angle put the protractor centre on the vertex and start at zero on one arm.",
    "Draw a closed polygon using exactly six straight sides, for example a regular hexagon.",
  ], "(a) 8.7 cm. (b) 67°. (c) Any hexagon."],
  ['2F', 8, 5, '1.12', "Average matching coordinates for a midpoint.", [
    "A is 2 right and 1 up. B is (−2, −5), so average 2 with −2 and 1 with −5.",
    "For C move 4 left and 2 up from the origin. Mark and label the cross.",
  ], "(a) (2, 1). (b) (0, −2). (c) C (−4, 2)."],
  ['2F', 9, 6, '2.1', "Find the change in the reading.", [
    "47,879 − 47,241 = 638 miles.",
    "At £0.47 each this earns £299.86. Add £80 expenses.",
  ], "£379.86"],
  ['2F', 10, 7, '2.3', "Fix the first toss and vary the other two.", [
    "With H first the endings can be HH, HT, TH or TT.",
    "Use those same four endings with T first to get eight possibilities.",
  ], "HHH, HHT, HTH, HTT, THH, THT, TTH, TTT"],
  ['2F', 11, 7, '2.12', "Compare the sector angles.", [
    "A probability of 1/3 would require the sector for 2 to cover 360° ÷ 3 = 120°.",
    "The right-angle mark shows that 2 covers 90°. That gives 90 ÷ 360 = 1/4. Counting sectors only works if they have equal angles.",
  ], "No. The probability of 2 is 1/4."],
  ['2F', 12, 8, '2.4', "Find the fraction left for milk chocolate.", [
    "One third of 24 is 8 bars.",
    "Multiply 8 by 35 grams.",
  ], "280 g"],
  ['2F', 13, 8, '2.6', "Multiply coefficients before letters.", [
    "2×3 gives 6, with factors c and d.",
    "Substitute with brackets, 3 + 2(−4) = 3 − 8.",
  ], "(a) 6cd. (b) −5."],
  ['2F', 14, 9, '5.5', "Convert the decimal part of an hour into minutes.", [
    "Monday’s speed is 36 ÷ 3. Tuesday’s duration is 36 ÷ 16 = 2.25 hours.",
    "A quarter hour is 15 minutes. Adding Monday gives 5 hours 15 minutes.",
  ], "(a) 12 km/h. (b) Yes, five minutes under."],
  ['2F', 16, 11, '3.10', "Use a smaller mass that fits the graph.", [
    "Read up from 6 ounces and across to about 170 g.",
    "1 kg is 1,000 g. Read 200 g as about 7 ounces and multiply by five.",
  ], "(a) 170 g. (b) About 35 ounces."],
  ['2F', 17, 12, '4.15', "A distance from a point gives a circular boundary.", [
    "Draw an arc of radius 4 cm centred on A. Construct the perpendicular bisector of BC using equal arcs from B and C.",
    "Inside ABC shade only points within that arc on the C side of the bisector. Neither boundary meets the strict conditions.",
  ], "R is the overlap inside the circle and nearer C."],
  ['2F', 18, 13, '3.7', "Work with the remaining percentage.", [
    "Children cover 100% − 56% = 44%.",
    "Share 0.44×£1,800 = £792 among 66 children.",
  ], "£12 each"],
  ['2F', 19, 13, '2.2', "Keep the entire numerator under the square root.", [
    "Calculate √(35.2 + 1.7³) = √40.113. The denominator is 4.6² − 8.91 = 12.25.",
    "Divide without rounding. The third significant digit 7 rounds the second digit up.",
  ], "(a) 0.5170189759 (b) 0.52."],
  ['2F', 21, 15, '4.3', "For the LCM keep each highest power.", [
    "90 = 9×10 = 3²×2×5.",
    "A and B together require two factors of 2 and two of 3. Multiply 4 by 9.",
  ], "(a) 2×3²×5. (b) 36."],
  ['2F', 22, 16, '5.2', "Substitute each machine count separately.", [
    "Monday takes 72 ÷ 6 = 12 hours.",
    "Tuesday takes 72 ÷ 9 = 8 hours. Subtract.",
  ], "4 hours"],
  ['2F', 23, 17, '4.19', "Use the yellow probability to find the total.", [
    "24 ÷ 0.16 = 150 discs. Remove 24 to leave 126 red and blue.",
    "The ratio gives 9 parts of 14. Take 5 for red.",
  ], "70 red discs"],
  ['2F', 24, 18, '5.9', "Factor the expression as x(x − 1).", [
    "For x from −2 to 3, multiply each x by one less than itself. Plot the six pairs and join smoothly.",
    "Draw y = 4 horizontally and read x at both crossings.",
  ], "(a) 6, 2, 0, 0, 2, 6. (b) Parabola symmetric about x = 0.5. (c) About −1.6 and 2.6."],
  ['2F', 25, 19, '3.5', "Work in shares of the original ratio.", [
    "Tina gives Andy 3/7 of 14 = 6 shares, making the new split 7 : 6 : 8.",
    "12.5% is one eighth, so transfer one of Tina’s remaining eight shares to Luke.",
  ], "Yes, the final ratio is 7 : 7 : 7."],
  ['2F', 26, 20, '4.6', "Check for supplementary co-interior angles.", [
    "The four angles total 360°, giving 13x + 35 = 360 and x = 25.",
    "A = 65° and B = 115°. They add to 180°, so the converse of the co-interior angle rule gives AD parallel to BC.",
  ], "AD ∥ BC, so ABCD is a trapezium."],
  ['2F', 28, 22, '4.18', "Locate both middle observations.", [
    "Positions 60 and 61 are after the first 34 but within the first 63.",
    "Use class midpoints. 75×34 + 125×29 + 175×27 + 225×19 + 275×11 = 18,200. Divide by 120 and round.",
  ], "(a) 100 < w ≤ 150. (b) About 152 g."],
  ['3F', 1, 2, '2.5', "Percent means per hundred.", [
    "Place 23 over 100.",
    "23 shares no prime factor with 100.",
  ], "23/100"],
  ['3F', 2, 2, '1.4', "There are 100 centimetres per metre.", [
    "Group the 800 cm in hundreds.",
    "Divide 800 by 100.",
  ], "8 m"],
  ['3F', 3, 2, '1.6', "Count places from the right.", [
    "The 7 is in the ones column.",
    "The digit immediately left, 3, counts tens.",
  ], "30"],
  ['3F', 4, 2, '2.6', "A lone a has coefficient 1.", [
    "Combine the coefficients 7 + 1 − 5.",
    "Keep the common letter a.",
  ], "3a"],
  ['3F', 6, 3, '3.11', "Reverse the scale for the return conversion.", [
    "For the real distance multiply 8 by 4.",
    "For a map length divide the real 10 km by 4 km per centimetre.",
  ], "(a) 32 km. (b) 2.5 cm."],
  ['3F', 7, 4, '2.14', "Mode means most frequent.", [
    "The tallest bar belongs to Bus with 9.",
    "Walk reaches 8 and Cycle reaches 3. Subtract.",
  ], "(a) Bus. (b) 5 more."],
  ['3F', 8, 5, '1.11', "Start at the 18th birthday.", [
    "1993 + 18 = 2011. Step forward by five years.",
    "The next dates are 2016, 2021, 2026 and 2031. They skip 2030.",
  ], "No election in 2030"],
  ['3F', 9, 6, '2.1', "Multiply each rate by the matching number of days or hours.", [
    "Hire costs 5×£26 = £130, passes 4×£45 = £180 and lessons 8×£23.50 = £188.",
    "Add the three costs and compare with £500.",
  ], "£498, leaving £2"],
  ['3F', 11, 8, '1.3', "Convert minutes after multiplying.", [
    "Eight episodes take 8×45 = 360 minutes.",
    "Divide by 60.",
  ], "6 hours"],
  ['3F', 12, 8, '1.11', "Eliminate multiples of 2, 3 and 5.", [
    "All three candidate numbers 23, 29 and 31 avoid those factors.",
    "A composite below 40 must have a prime factor below 7, so all three are prime.",
  ], "For example 23, 29 and 31"],
  ['3F', 13, 9, '3.20', "Start with the grand total.", [
    "Year 10 totals 207 − 113 = 94. German is 94 − 33 − 34 = 27.",
    "Year 11 Spanish is 67 − 34 = 33. French is 113 − 45 − 33 = 35. Add down the columns.",
  ], "Year 10 33, 27, 34, 94. Year 11 35, 45, 33, 113. Totals 68, 72, 67, 207."],
  ['3F', 15, 11, '3.7', "Use decimal multipliers.", [
    "0.15×88 = 13.2.",
    "0.20×62 = 12.4. Compare the results.",
  ], "15% of 88 is greater"],
  ['3F', 16, 12, '4.2', "Count repeated factors and repeated scores.", [
    "Four factors of m give exponent 4.",
    "Each win adds five and each draw adds two. Losses add zero.",
  ], "(a) m⁴. (b) 5x + 2y."],
  ['3F', 17, 13, '3.6', "Find the recipe multiplier.", [
    "30 ÷ 20 = 1.5.",
    "Add half to each mass, giving 120 + 60, 200 + 100 and 50 + 25.",
  ], "180 g butter, 300 g flour, 75 g sugar"],
  ['3F', 18, [14, 15], '3.17', "A half-turn reverses both coordinates.", [
    "Map each (x, y) to (−x, −y) and join the four images in order.",
    "The line x = 3 is vertical. Mike reflected across a horizontal line, changing heights instead of horizontal positions.",
  ], "(a) (−4, −2), (−2, −2), (−1, −4), (−5, −4). (b) He used y = 3."],
  ['3F', 20, 17, '2.10', "Use equal base angles twice.", [
    "ABC = 180° − 2×81° = 18°. Therefore BCD = 4×18° = 72°.",
    "CBD = (180° − 72°)/2 = 54°. Divide 18 : 54 by 18.",
  ], "1 : 3"],
  ['3F', 22, 18, '4.3', "Compare prime factors.", [
    "63 = 3×3×7 and 105 = 3×5×7.",
    "Multiply one shared 3 by one shared 7.",
  ], "21"],
  ['3F', 23, 19, '5.4', "Match powers of ten before adding.", [
    "Move four places right for the first number and five left for the second.",
    "Rewrite 9.7×10⁶ as 0.97×10⁷. Add 0.97 and 2.45.",
  ], "(a) 53,000 and 0.000074. (b) 3.42×10⁷."],
  ['3F', 26, 22, '5.5', "The flour reveals the tin’s capacity.", [
    "Volume = mass ÷ density = 600 ÷ 0.6 = 1,000 cm³.",
    "Salt occupies 1,000 − 700 = 300 cm³. Divide its mass by this volume.",
  ], "2 g/cm³"],
  ['3F', 27, 23, '5.22', "Complete each pair to 1.", [
    "Coin A misses heads with probability 0.4. For B use 0.55 and 0.45 on both splits.",
    "For two heads follow the top path and multiply 0.6×0.55.",
  ], "(a) A 0.6, 0.4. B 0.55, 0.45 each time. (b) 0.33."],
  ['3F', 28, 24, '4.14', "Calculate volume before time.", [
    "The cylinder holds π×100²×30 = 300,000π cm³.",
    "Divide by 250 for seconds then by 60 for minutes. Round 20π to the nearest integer.",
  ], "63 minutes"],
  ['3F', 29, 25, '3.13', "Square the whole negative input.", [
    "(−5)² = 25, so w = 40 − 25.",
    "Multiply both sides of p = (h − 5)/3 by 3. Add 5 to isolate h.",
  ], "(a) 15. (b) h = 3p + 5."],
  ['1H', 8, 10, '2.14', "Means hide the totals you need.", [
    "The eight weigh 8×2.5 = 20 kg. The three weigh 3×2 = 6 kg.",
    "Divide the remaining 14 kg between five.",
  ], "2.8 kg"],
  ['1H', 10, 11, '5.11', "Match the y terms.", [
    "Multiply by 3 and 2 respectively to get 15x − 6y = 69 and 4x − 6y = 36.",
    "Subtract to obtain 11x = 33. Substitute x = 3 into 15 − 2y = 23.",
  ], "x = 3, y = −4"],
  ['1H', 11, 12, '3.17', "Track two corners to locate the centre.", [
    "After translation the corners are (4, 0), (4, −2), (3, −2). Rotate about (1, 2) by changing offsets (u, v) to (v, −u).",
    "C has vertices (−1, −1), (−3, −1), (−3, 0). The perpendicular bisectors of two original-to-final segments meet at (−4, 1). Check (−2, 4) has offset (2, 3) changing to (3, −2).",
  ], "Rotation 90° clockwise about (−4, 1)"],
  ['1H', 12, 13, '5.9', "Identify each parent graph, then the effect of the minus sign.", [
    "Subtracting 4 moves the parabola below the origin at its vertex. Negating the cubic makes it descend through the origin.",
    "The negative reciprocal has opposite signs for x and y, with both axes as asymptotes.",
  ], "(i) H. (ii) F. (iii) J."],
  ['1H', 13, 14, '7.16', "Histogram height is frequency divided by width.", [
    "Divide the frequencies by 10, 20, 5, 15 and 10. Draw adjacent bars on these intervals with a frequency density scale.",
    "Take half the second bar, all the third and one third of the fourth, giving 35 + 22 + 10 people.",
  ], "(a) Heights 2, 3.5, 4.4, 2, 0.8. (b) 67/150."],
  ['1H', 14, 15, '6.5', "Multiply two brackets before tackling the third.", [
    "(3x − 1)(2x + 3) = 6x² + 7x − 3.",
    "Multiply by x to get 6x³ + 7x² − 3x and by −5 to get −30x² − 35x + 15. Add.",
  ], "6x³ − 23x² − 38x + 15"],
  ['1H', 15, 16, '5.17', "Arc and area use the same fraction of a circle.", [
    "The full circumference is 12π, so the sector uses 5π/(12π) = 5/12.",
    "Multiply the full area 36π by 5/12.",
  ], "15π cm²"],
  ['1H', 19, 19, '5.18', "Match the bases of the isosceles triangles.", [
    "In ratio units BC = 4 and AD = BD = 25. Put AB = x. The small base BC corresponds to large base AB.",
    "Matching equal sides gives 4/x = x/25. Thus x² = 100 and x = 10. Simplify 10 : 25.",
  ], "2 : 5"],
  ['1H', 20, 20, '6.2', "Express the roots as powers of 2.", [
    "Dividing by ∛2 subtracts 1/3, so x = n − 1/3. Raising √2 to power 5 gives y = 5/2.",
    "Use n − 1/3 + 5/2 = 8. Rearrange with denominator 6.",
  ], "n = 35/6"],
  ['1H', 21, 21, '4.12', "Use the volume to eliminate a product.", [
    "20wh = 300 gives wh = 15. Half the surface area is wh + 20(w + h) = 185, so w + h = 8.5.",
    "Solve h(8.5 − h) = 15. The roots of (h − 6)(h − 2.5) = 0 are the two dimensions. Choose the shorter.",
  ], "Height 2.5 cm"],
  ['1H', 22, 22, '7.8', "Begin with the five quarter-turn points.", [
    "Draw a smooth wave through (0, 0), (90, 1), (180, 0), (270, −1), (360, 0).",
    "Divide by 2 to get sin x° = −½. The reference angle is 30°. Use 180° + 30° and 360° − 30°.",
  ], "(a) One sine cycle. (b) 210°, 330°."],
  ['1H', 23, 23, '5.15', "Both points are equally far from the origin.", [
    "Radius squared is 5² + 10² = 125. At x = −2, y² = 121. Choose −11 because the line rises to P.",
    "Gradient = (10 + 11)/(5 + 2) = 3. Substitute P into 10 = 3×5 + k.",
  ], "k = −5"],
  ['2H', 8, 9, '3.11', "Convert QR to a drawing length.", [
    "40 ÷ 5 = 8 cm. On the drawing ½×8×PQ = 28.",
    "This makes PQ 7 cm on paper. Multiply by 5 for metres.",
  ], "35 m"],
  ['2H', 9, 10, '3.1', "Think about the halfway points either side of 7.3.", [
    "The interval is 7.25 ≤ N < 7.35.",
    "Numbers can have more than three decimal places. For example 7.3495 exceeds 7.349 and still rounds to 7.3.",
  ], "(a) 7.25. (b) No, for example 7.3495."],
  ['2H', 10, 11, '5.19', "Write both trigonometric ratios using side lengths.", [
    "Opposite over hypotenuse gives (7 − 2x)/8. Opposite over adjacent gives (1 + x)/4.",
    "Equate them and multiply by 8. Solve 7 − 2x = 2 + 2x, giving 4x = 5.",
  ], "x = 1.25"],
  ['2H', 11, [12, 13], '6.11', "Plot running totals at upper class limits.", [
    "Add the counts successively. Join (0, 0), (2, 7), (4, 28), (6, 43), (8, 54), (10, 60) with a steadily increasing curve or line segments.",
    "Read weights at 15 and 45, roughly 2.8 and 6.4 kg. Subtract for the IQR. At 7.4 kg read about 51 and subtract from 60.",
  ], "(a) 7, 28, 43, 54, 60. (b) Rising cumulative graph. (c) About 3.6 kg. (d) About 9 parcels."],
  ['2H', 14, [16, 17], '8.7', "Use a tangent for acceleration and areas for distance.", [
    "Draw a tangent at 5 s. A fall of about 10 m/s over 4 s gives gradient −10/4.",
    "Read speeds 25, 16, 9, 4 at two-second intervals. Three trapezia of width 2 give areas 41, 25 and 13 metres.",
  ], "(a) About −2.5 m/s². (b) About 79 m."],
  ['2H', 16, 18, '8.6', "Find where each factor changes sign.", [
    "The product is zero at −5 and 3/4.",
    "Between these roots the factors have opposite signs. Outside, their signs agree. Exclude both roots.",
  ], "−5 < x < 3/4"],
  ['2H', 17, 19, '6.8', "Mass scales like volume because the material is the same.", [
    "Cube-root 64 : 125 to get heights L : M = 4 : 5.",
    "Square-root 144 : 16 to get M : P = 3 : 1. Match the M terms at 15.",
  ], "12 : 15 : 5"],
  ['2H', 18, 20, '7.17', "Count unordered selections of three.", [
    "Red starts one ahead. Remove at least two more red than yellow, so take three red or two red and the green.",
    "There are 4 ways to take three red and 4×3 ÷ 2 = 6 red pairs. Divide 10 by the 8×7×6 ÷ 6 = 56 possible triples.",
  ], "5/28"],
  ['2H', 19, 21, '8.10', "Travel from M to O, then via B to N.", [
    "BC = a + (k − 1)b. Take 4/9 of this displacement for BN.",
    "MN = −a/2 + b + 4[a + (k − 1)b]/9. Combine coefficients over 18. The a term cannot disappear.",
  ], "(a) [(8k + 10)b − a]/18. (b) No, it is not a multiple of b."],
  ['3H', 8, 9, '5.21', "Combine corresponding components.", [
    "Double a to get (6, 4), then add (−1, 4).",
    "Draw an arrow five squares right and eight up from a suitable grid point. Label it 2a + b.",
  ], "Horizontal component 5, vertical component 8"],
  ['3H', 10, 11, '3.5', "First express one share in terms of x.", [
    "Three shares make x red, so eight shares in A give 8x/3.",
    "B contains half as many, 4x/3. Add both counts.",
  ], "8x/3 + 4x/3 = 4x"],
  ['3H', 11, 12, '6.12', "Recover the two missing endpoints by addition.", [
    "Friday’s upper quartile is 35 + 12 = 47 and maximum is 25 + 37 = 62. Draw the box from 35 to 47, median 40, whiskers to 25 and 62.",
    "Sunday’s median is 42 and IQR is 48 − 33 = 15. Compare with 40 and 12 on Friday.",
  ], "(a) 25, 35, 40, 47, 62. (b) Sunday has higher typical speed and more spread in the middle half."],
  ['3H', 14, 14, '4.1', "Work backwards, undoing each withdrawal before interest.", [
    "Restore £1,000 then divide £3,937.14 by 1.035 to get £3,804.",
    "Restore £750, then divide £4,554 by 1.035.",
  ], "£4,400"],
  ['3H', 15, 15, '7.6', "Factor before cancelling.", [
    "Cancel one factor of a − 3 in (a). In (b) split 11k into 12k − k and group 3k(k + 4) − (k + 4).",
    "In (c) multiply (2 − x)(2 + x)/[x(x + 3)] by (x + 3)/(x + 2). Cancel matching factors where the original is defined.",
  ], "(a) (a − 3)/5. (b) (3k − 1)(k + 4). (c) (2 − x)/x."],
  ['3H', 16, 16, '7.9', "In fg apply g first.", [
    "f(−3) = 12/(−2). For (b), g(1) = 2 so f(g(1)) = 12/3.",
    "For the inverse solve 5 − 3x = 4 for the original input.",
  ], "(a) −6. (b) 4. (c) 1/3."],
  ['3H', 17, 17, '6.4', "Count the steps from bounce one.", [
    "There are three reductions from the first to the fourth bounce.",
    "Multiply 8 by 0.55 three times, passing through 4.4 and 2.42.",
  ], "1.331 m"],
  ['3H', 18, 18, '7.11', "Find the shared side using the area formula.", [
    "54 = ½×17×AC×sin 35°, so AC ≈ 11.076 cm. Angle CAD = 180° − 57° − 48° = 75°.",
    "The sine rule gives AD = AC sin 48°/sin 57°. Use ½×AD×AC×sin 75° with full precision.",
  ], "52.5 cm²"],
  ['3H', 20, 20, '4.7', "Compare differences for arithmetic and ratios for geometric.", [
    "The first difference is 6. Set 2x − 1 = 6.",
    "The middle term squared equals the product of its neighbours. Expand (y + 2)² = (y − 4)(3y + 1), giving (2y + 1)(y − 8) = 0. Both roots work.",
  ], "(a) x = 3.5. (b) y = −0.5 or 8."],
  ['3H', 21, 21, '8.3', "Split each hexagon into six triangles from the centre.", [
    "The inner triangles have a 60° central angle and two radii, so they are equilateral. Inner perimeter = 6r.",
    "The outer apothem is r by tangency. Half a side is r tan 30° = r/√3. Outer perimeter = 12r/√3 = 4√3 r.",
    "The circle lies strictly between the two perimeters, so 6r < 2πr < 4√3 r. Divide through by 2r.",
  ], "3 < π < 2√3"],
]
