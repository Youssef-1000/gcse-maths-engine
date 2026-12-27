# Equation Forge question design

The catalogue contains **27 contexts**, nine at each difficulty. Each family has one mathematical goal, a short story, a precise definition of the unknown, two plausible distractors, three definition and modelling hints, a solving prompt, a model, worked steps and an interpretation. A new combination of numbers is a variant of the same family. Several families deliberately share algebra so a pupil can recognise the same idea in a different setting.

## Coverage

| Starter | Core | Stretch |
| --- | --- | --- |
| `tickets` · grouped costs and a single fee | `ages` · compare two future ages | `rectangle` · factorise an area quadratic |
| `temperature` · a negative starting value | `taxis` · the intersection of two fares | `path` · difference of two rectangular areas |
| `shares` · value of one ratio part | `discount` · recover a price from a reduced price | `matches` · count unordered pairs |
| `border` · halve a perimeter | `rows` · work backwards from a sequence term | `square` · relate area and length scale factors |
| `triangle` · equal base angles | `ratio` · two quantities linked by a difference | `cafe` · two receipts with two unknown prices |
| `consecutive` · sum of three consecutive integers | `angles` · three related angles | `arena` · counts and takings as a system |
| `speed` · distance per hour | `meet` · combined travel towards one another | `rates` · combine fractional rates |
| `target` · recover a missing score from a mean | `packs` · repeat a group with a separate extra | `crew` · preserve worker-hours with a shorter deadline |
| `sale` · recover a price from a saving | `reading` · subtract fractions of a whole | `savings` · undo two successive percentage increases |

The core equations comprise 21 single linear models, four quadratic relationships and two pairs of simultaneous linear equations. Eight families include structured sketches or part labels. The square puzzle also has a linear model because both side lengths must be positive. Taking the positive square root of the area ratio is sound in this context.

Some useful teaching pairs are `sale` and `discount` (which percentage was given?), `shares` and `ratio` (one part or one person's full share?), and `meet` and `rates` (speed versus time per job). The general objective is to recognise the relationship before computing a value.

## Constraints behind the examples

- Choose an attainable target and derive the visible quantities from it. Whole objects and scores remain whole. Money calculations use pence. The calculator-free tank problem accepts an exact fraction of an hour.
- Keep the two ratio entries coprime. Keep both future ages in the same year. Both reading fractions refer to the full book. Account for overlap at corners in the path problem by subtracting areas.
- Check direction and uniqueness. The cheaper taxi to start with has the higher mileage rate. Both systems have independent lines. For the café the second toastie count is double the first, while the drink count is less than double. At the concert the two ticket prices differ.
- In the four quadratic stories, the physical interpretation rules out the negative root. The methods explicitly justify the restriction. For example, with `n` teams, the fixture list count is `n(n − 1)` and each match appears twice.
- A misconception must genuinely be wrong for every allowed parameter. During testing, 50% off made a saving equal to the price paid, a 3 m by 6 m pond had area and perimeter with the same numerical value, and reading one third then one sixth left precisely half the book. These combinations were removed to keep the feedback unambiguous.

## Adding a family

1. Read `engine/forge/types.ts` and the nearest example in `engine/forge/families/`. Use the `family` factory with a unique, stable ID, a short practice label and a difficulty. Register the family through `engine/forge/families.ts`. Adding it to practice is independent of changing the daily rotation.
2. Use the supplied inclusive `pick(min, max)` to draw from a bounded domain. It uses a reproducible 32-bit stream local to each puzzle. Seeds must be safe integers. Do not mix in the time or a second random source. Keep prior seeds stable when amending a live daily family.
3. Ask explicitly what to find. Keep the numbers clear enough that one positive whole quantity can be concealed in the opening round. Check the stage with decimal prices, fractions, negatives and units. Write one unambiguous unknown and two different distractors. In a system, define both x and y together and keep that order for the answers.
4. Use plain `x` for one variable and `x`, `y` for systems. A player can rename a single variable. Keep x separate from prose so substitution also works in steps, hints and diagrams. Use `*`, `/` and `^2` or implicit multiplication in the stored model. Follow the [algebra checks](forge-algebra.md) when considering alternative models. Supply an alternative only with a domain argument and a specific test.
5. Give a gentle first hint about the unknown, a second about the operations and a third with a partial structure. Add a solving prompt in `engine/forge/solve-tips.ts` that still works for rearrangements. Explain why the equation represents the story, how to solve it and which answer makes sense. Include units in the interpretation. For a common misconception, give an example incorrect equation and a prompt directed at the error.
6. Extend `tests/forge-oracle.ts` to reconstruct the result using the numbers in the *displayed story*. Choose an independent argument, such as enumerating possible counts or finding a root by monotone search. Never derive this expected result from the production answer or generated equation. Check the diagram and any new feedback in `tests/forge-checks.ts`. Add deliberately impossible, ambiguous or degenerate inputs to `tests/forge-puzzles.test.ts`.
7. Run `npm test`, `npm run verify:forge`, `npm run build` and `npm run test:browser`. Inspect sample stories on a phone-width screen. The large sweep reports both generated instances and distinct stories. The finite set of variants can recur in unlimited practice.
