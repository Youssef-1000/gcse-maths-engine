# Grade 9 Gauntlet · beta handover

At `/gauntlet/`, choose **Start today’s run** to begin with three hearts. Solve nine questions, one per world, with no calculator. All three beta games appear under **We need your help** on the homepage. Gauntlet comes first.

![An algebraic fractions question in The Volcano](screenshots/gauntlet-volcano.webp)

## What the player sees

A well-formed wrong answer costs a heart. It stays visible, and the same question remains active. Malformed input, unsupported notation and division by zero leave lives untouched. Tap any unlocked grade to see its landscape. Once the run ends, those controls open worked solutions for reached questions. Each solution links to the relevant revision topic. The similar-question generator remains in the engine for future use.

| Grade | World | Families | Examples of skills |
| --- | --- | ---: | --- |
| 1 | The Meadows | 8 | Number operations, time, shaded fractions |
| 2 | The Forest | 8 | Signed numbers, area, percentages, bar charts |
| 3 | The Ocean | 8 | Sharing in a ratio, substitution, two-way tables |
| 4 | The Mountains | 8 | Pythagoras, inequalities, linear sequences |
| 5 | The Neon City | 6 | Reverse percentages, simultaneous equations, exact trig |
| 6 | The Storm | 6 | Fractional indices, probability without replacement, similarity |
| 7 | The Volcano | 6 | Surds, algebraic fractions, conditional probability |
| 8 | Outer Space | 6 | Circle tangents, vectors, quadratic sequences |
| 9 | The Singularity | 7 | Tangency, composite functions, multi-step geometry |

The grades describe intended difficulty. These are original tasks and have no official exam calibration. The same player can find different skills harder. Use feedback from students before changing the difficulty curve.

## Scoring and persistence

- The London calendar day determines the puzzle. The numbered daily series counts from 27 December 2026. A tab checks for midnight and rechecks on focus and visibility changes. The timer measures elapsed time from start to the final submission, including time away. Hiding it only changes the display.
- A game counts towards the play streak when started. Completion rate, mean grades cleared and highest-grade distribution use all starts, including unfinished runs. A personal best is the highest grade reached. First-try accuracy counts a failed grade as an unsuccessful first attempt. Untouched questions do not enter topic comparisons.
- Results show the attempt number on each solved tile. Green, yellow and orange indicate one, two and three attempts. Red indicates elimination and grey indicates an unreached grade. **Share results** uses native sharing when available, with clipboard and manual-copy fallbacks. Downloads use the highest world reached, at 1080 × 1080 or 1080 × 1920. The link opens the current UK day.
- `src/gauntlet/run.ts` contains scoring and the eleven achievement conditions. `storage.ts` validates date-keyed runs under `spawnpointmaths.gauntlet.v1`. It retains topic names, mathematical drafts, misses, progress and timestamps. Preferences have a separate key. Storage events synchronise tabs and submission rechecks the current run. The one-run limit applies per browser profile. Clearing storage, changing device or manipulating local state can bypass it. When storage fails, play continues in memory for that visit.
- There is no server-side score collection. Daily percentiles require genuine comparable runs and a privacy review. Cosmetic rewards are a possible follow-up.

## Maintaining the question bank

1. Add a stable family ID, grade, topic slug and seeded generator under `engine/gauntlet/`. Include a concise prompt, exact answer, units where relevant and worked steps. Choose numbers a student can handle on paper. Check that the problem has a unique requested value, even when an equation has two roots.
2. Use `types.ts` for structured diagrams and `src/gauntlet/Diagram.tsx` to render the scalable illustration with an equivalent text description. The player can enlarge it. Check labels and fractions at 320px and with the keypad open.
3. `mark.ts` compares exact rationals or the coefficients of a univariate polynomial through degree two using the restricted Equation Forge parser. Numeric answers accept integers, finite decimals and signed fractions. Numeric prompts require a calculated value. Algebraic prompts accept equivalent factored or expanded forms. Register an optional answer label only for an explicitly named quantity. The limit is 80 characters. Irrational answers, free-form proofs and arbitrary symbolic equations are outside this input format.
4. Add an independent check to the junior or senior tests. Work from displayed information, using substitution, enumeration, geometry or another independent method. Check topic links, degeneracies, invalid entries and equivalent answers. Run the commands below.
5. Preserve the existing rotation for past dates. Each grade shuffles a full round, repairs boundary repetitions and uses a deterministic deck of up to 512 different variants per family. Some families have fewer possible values. The schedule offset is 27 December 2026. Changing generator inputs, family order or pool sizes can change puzzles in progress. Introduce revised pools behind a future UK date boundary and preserve existing family IDs.

## Rendering and integration

The static Pages route includes metadata, social artwork and a JavaScript-free explanation. The large game module loads on demand. The nine original Canvas scenes in `src/gauntlet/scenes/` cache layers for the current scene, cap pixel resolution and pause offscreen when the tab is hidden. The game starts with the device’s reduced-motion preference and offers independent controls for animation, keypad, sound and timer. Web Audio synthesises short effects after interaction. Essential information lives in HTML and SVG.

## Reading beta feedback

The optional **Vote on the games** form is available on the homepage and through each game’s Beta button. In the existing GA4 property, filter the Events report by `beta_keep_`. The five choices emit `beta_keep_gauntlet`, `beta_keep_connections`, `beta_keep_forge`, `beta_keep_all` or `beta_keep_none` on explicit submission. Each event contains just a fixed event name in addition to the site's normal analytics context. Game scores, drafts and answers stay local.

Votes use the production origin only. Previews save a local choice. The form remembers a single choice per browser under `spawnpointmaths.beta.vote.1`. If analytics fails to load on production, it explains why voting is unavailable. Event delivery can be blocked and clearing browser data permits repeat voting. Treat counts as voluntary feedback. For another round, update the choices, event names and storage key together.

## Verification

```sh
npm test
npm run build
npm run test:browser
```

The 63 families are checked with 4,096 seeds each, totalling 258,048 generated instances. Parameter limits mean some instances repeat. A separate schedule test covers 2,192 consecutive London dates. The browser suite runs at a repository subdirectory on desktop and mobile Chromium. It exercises lost lives, alternate answers, zoom, refresh, cross-tab updates, blocked storage, midnight, review, sharing, downloads and accessibility. Before release, try the beta on physical phones, particularly iOS Safari, and confirm real-world GA4 event receipt after publication.
