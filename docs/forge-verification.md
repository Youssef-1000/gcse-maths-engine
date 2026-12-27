# Equation Forge mathematical verification

## Reproduce the checks

Use Node 24 and run `npm run verify:forge`. The offline script reports each [puzzle family](forge-families.md) and aborts on the first failure with its family ID and seed. The regular `npm test` suite samples 14 fixed seeds per family, checks determinism and rejects invalid seeds and deliberately broken fixtures. The larger sweep runs separately.

| Difficulty | Families | Generated instances | Distinct story texts | Instances with a diagram or labelled parts |
| --- | ---: | ---: | ---: | ---: |
| Starter | 9 | 73,728 | 32,583 | 12,288 |
| Core | 9 | 73,728 | 33,516 | 12,288 |
| Stretch | 9 | 73,728 | 44,695 | 8,192 |
| **Total** | **27** | **221,184** | **110,794** | **32,768** |

The sweep uses seeds 0 to 4,095 inclusive in every family. It extends three families with many parameter combinations, `target`, `packs` and `arena`, through seed 40,959. The sample gives equal weight to the three difficulties. Distinctness counts the rendered story text, including the numbers. Separate seeds can produce the same story. Changing only the numbers does not add a mathematical family. Repeated stories still exercise the opening clue and choice ordering with different seeds.

## What is checked

1. **Reconstruct the answer.** `tests/forge-oracle.ts` takes the family ID and the story visible after the first round. It extracts the given quantities, without reading the generator’s parameters, equation, hints or solution. It checks the answer, unit and every numerical claim in the interpretation. For example, the cyclists’ meeting time is entered in hours and the result gives the total minutes and the distance each cyclist has travelled.
2. **Check the context.** Money is checked in whole pence. Integers and positive dimensions have their own constraints. The stadium check walks along the rows and the fixtures check adds opponents one team at a time. The path check adds four square corners to four strips, then bisects the increasing area function. For simultaneous equations, the café check solves the two receipts by determinants and the concert check enumerates every possible adult ticket count, requiring exactly one valid split.
3. **Check the model separately.** `tests/forge-checks.ts` uses the production parser to substitute the checked answers exactly. A linear model must have a nonzero variable coefficient. For a system, the determinant must be nonzero. The four quadratic families require positive answers. The product of the roots must be negative, so there is exactly one positive root. New quadratic domains will need their own argument.
4. **Verify the workings.** The sweep checks all 544,182 printed equalities in the worked steps. It substitutes the answers into each side, including intermediate terms in chains. The current quadratic factorisations also go through the model checker to catch mistakes affecting the discarded negative root. The tests check diagram labels, triangle sums, rectangular measures and the parts of a split.
5. **Try the student controls.** The marker accepts each intended model, swapped sides, reversed system order, alternate letter and vetted alternative. It rejects the numerical answer alone at the modelling stage. A doubled and halved value must work at the answer stage, while adding one must fail. All 241,664 generated misconception examples fail substitution and receive their intended feedback.
6. **Replay the clue.** The tests interpret the displayed clue, check its candidate set and recover the hidden number in at most three guesses by choosing the middle remaining candidate after each higher or lower response. The missing digits must correspond to the same position in the actual story. Three distinct definitions must be presented, including the intended choice.

## Issues found and corrected

- At 50% off, confusing the reduced price with the saving produced the correct equation. A 3 m by 6 m pond also made the area and perimeter numerically equal. The generator excludes these collisions.
- With reading fractions 1/3 and 1/6, the pages read totalled the pages left. The intended wrong equation then represented the right relationship. This combination was removed.
- Some taxi fares originally contained only decimal amounts. The first round now handles the whole-number portion while preserving the decimal part.
- Partial simplifications of ratio and rate problems admitted a direct numerical answer. For example, the pipe problem with times 4 and 5 hours admitted `x=20/9`. The revised marker requires visible modelling, such as `x/4+x/5=1`. The exact value `20/9` remains valid at the solve stage.

## Limits

The story checker knows each template’s intended quantity order. Edit it when the wording or units change. It uses a tolerance of 10⁻⁸ for independent floating-point calculations, including bisection. The game itself compares exact rationals. The production parser is shared by the separate substitution and shape checks. The sweep samples a finite bank and checks numeric consistency. Read the story, hints, diagrams and worked reasoning as a teacher before publishing a new family, especially if a word can suggest two different unknowns.
