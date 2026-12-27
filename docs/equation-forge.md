# Equation Forge

Play at `/equation-forge/` or choose **Play Equation Forge** on the homepage. No account is needed. The game has its own progress, independent of exam board and practice level.

![Opening puzzle on desktop](screenshots/forge-daily.webp)

## What the player does

1. **Clue**. Read a story with one number hidden. A number property narrows eight tiles to three, four or five candidates. A miss reveals higher or lower and rules out impossible tiles. A player can choose the middle remaining candidate to finish in at most three guesses. The rules work even when a price hides its whole pounds and leaves its pence visible.
2. **Define**. With the whole story available, decide what the unknown means. Choose x, n or t for a single quantity. A pair of unknowns uses x and y.
3. **Forge**. Type an equation or use the keypad. Equations can be edited in place, undone and checked. A numerical answer alone cannot unlock Solve. The game recognises specific misconceptions and can indicate when one side matches the intended model. A hint about the operations precedes a partial structure.
4. **Solve**. Use the accepted equation to work out an exact value. Units appear beside the field. A separate hint helps with the solving strategy. The result shows the player's model, an interpretation, a worked method and a route to another puzzle.

| Choose a meaning | Build a model | See the result |
| --- | --- | --- |
| ![Choose a definition](screenshots/forge-define.webp) | ![Build a quadratic using the pool diagram](screenshots/forge-pool.webp) | ![Score, worked solution and practice options](screenshots/forge-result.webp) |

## Design choices

The daily opening makes a perfect score uncertain even for an experienced player. Once the number is found, the maths is fully specified. The main challenge is deciding which quantities belong together. Choosing between complete equations would give away that structure. A free editor also allows students to work backwards or swap sides. There is no timer, elimination or limit on retries.

The design draws on the Institute of Education Sciences practice guide *Teaching Strategies for Improving Algebra Knowledge in Middle and High School Students* (2015) for reasoning about structure and worked examples, and the Education Endowment Foundation's *Improving Mathematics in Key Stages 2 and 3* for representations and problem solving. The short session, shared challenge, feedback and private history are design hypotheses. Sailer and Homner's *The Gamification of Learning* (2020) discusses the importance of context. Actual enjoyment, learning gains and return visits need testing with students.

### Score and sharing

A run starts at 100. A missed tile or hint costs 5 points. An incorrect definition, wrong model or wrong value costs 10. The minimum score is 20. A format correction, an unsupported operation or a request for more modelling evidence is free. Tries count one success per stage plus the counted misses. Four tries is a perfect attempt record. Hints affect points separately.

Each group in the shared pattern marks a stage. Orange means a miss, up to three followed by an ellipsis for more. Green means success. The share contains only the mode, daily number if applicable, points, pattern, tries, hint count and game URL. It never includes question text, student input or the solution. A share always opens today's game. The recipient cannot replay a past puzzle from it. The native share action falls back to copying, then to selectable text if the clipboard is unavailable.

## Technical handover

- `engine/forge/challenge.ts` owns the calendar and opening clue. Date keys are ISO dates from `ukDate` in the Europe/London time zone. Daily numbers count calendar days from 1 January 2025, a fixed ID scheme. The 27-day rotation starts with the cinema example on 27 December 2026. A mixed integer seed changes parameter values on later cycles. The date alone selects the shared puzzle. The next midnight is scheduled using tomorrow's London offset. Visibility, focus and the save path also check the date.
- `engine/forge/families/` supplies **27 families** at three difficulties. See [coverage and how to add a family](forge-families.md). A new practice family can ship independently. To amend a live daily schedule, add a dated version so a release cannot change an active puzzle. Keep generator and clue ordering stable for existing saved dates.
- `engine/forge/expressions.ts` and `algebra.ts` accept a restricted grammar and use exact rational polynomial arithmetic. See the [acceptance policy and edge cases](forge-algebra.md). A correct rescaling which hides the original quantities can prompt the player to show the relationship. Denominators must be constant. Linear systems must keep both clues visible. The supported quadratics have one positive contextual answer.
- `src/EquationForge.tsx` controls the challenge, UK date, mode and dialogs. `src/forge/Board.tsx` advances the four rounds and draws the diagrams. `Editor.tsx` keeps native selection, physical keyboard input and touch edits in sync. In a system, Enter moves from the first line to an empty second line. `Result.tsx` handles explanations and sharing. All are loaded on the game route.
- `src/forge/history.ts` uses only `spawnpointmaths.forge.v1`. Today's draft includes the selected variable, guesses, allowed maths input, hints and mistakes. Completed daily history stores scores and counts by date. Streaks use consecutive UK dates and allow today to remain unfinished. Practice keeps aggregate totals, with the current practice puzzle in memory. Mixed practice changes family, and similar practice changes the story within the family. The finite variants can recur.
- Reset clears statistical history in both modes and keeps today's progress or completed result. Other tabs observe storage changes. No game-specific analytics, account or API is used. Site-wide GA4 is unchanged. Clearing browser data, changing devices or altering the local clock can bypass local history. Blocked storage falls back to this visit only. The site gives a warning in that case.
- `src/sections.ts`, `src/views.ts` and `scripts/generate-pages.ts` provide the permanent path, per-page metadata, shared script hints, sitemap and static fallback. The social card is `public/equation-forge-share.png`. The two original SVG illustrations live under `src/assets/`. The share card is used in metadata and is never loaded into the board.

## Reproducing the review

Use Node 24, then run `npm ci`, `npm test`, `npm run verify:forge`, `npm run build` and `npm run test:browser`. For local play, run `npm run dev` and open the game from the homepage. To reproduce the Pages path, run `npm run preview -- --base /gcse-maths-engine/` and open `/gcse-maths-engine/equation-forge/` on the printed origin. No new deployment settings are required.

The [maths audit](forge-verification.md) independently reconstructed answers for 221,184 generated instances, including 110,794 distinct story texts. Its deliberately separate, larger sweep is available via `npm run verify:forge`. Regular tests include sample seeds, adversarial input, streaks and a ten-year calendar check.

Browser tests exercise desktop and phone Chromium, light and dark themes, keyboard-only entry, touch controls, UK clock changes, two tabs, storage failure, sharing fallbacks and the static page. Axe checks cover applicable WCAG 2.0 and 2.1 A/AA rules on the playing stages, result, help, settings and statistics. The test visits block the analytics request. Screenshots were checked from 320 to 1,366 CSS pixels wide. These are scripted walkthroughs, with no external student participants. Native sharing uses a simulated browser API in tests. Real iOS and Android share sheets and assistive technology still merit hands-on checks.

### Performance snapshot

First visits in local Chromium with a 375-pixel viewport, served from the repository subdirectory. Sizes sum the same-origin JS or CSS response bodies. Gzip sizes use Node's default gzip per downloaded file and exclude HTML, fonts, images and third-party scripts. Rebuilding can slightly change module grouping.

| Route | JS bytes | JS gzip | CSS bytes | CSS gzip |
| --- | ---: | ---: | ---: | ---: |
| Homepage at 1f97067 | 68,018 | 25,897 | 44,913 | 11,219 |
| Homepage with game invitation | 70,982 | 26,933 | 46,847 | 11,729 |
| Equation Forge direct visit including shared shell | 147,907 | 54,970 | 63,517 | 16,339 |

The homepage adds about 1.5 KiB of compressed JS and CSS. Its two JS files load in parallel. The game route alone requests the engine, keypad and game stylesheet. The browser suite checks the 85,000-byte homepage and 155,000-byte game JS budgets and verifies preload coverage. The production build generates 914 pages and 264 sitemap entries.
