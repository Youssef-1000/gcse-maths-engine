# Maths Connections · beta handover

Play a Foundation puzzle at `/connections/` and a Higher puzzle at `/connections/?level=higher`. Each has its own daily result, timer and win streak. Foundation targets roughly grade 5. Higher includes exact trig values, negative and fractional powers, algebraic factors and graph families. These levels are design targets, not exam predictions.

![Maths Connections on desktop](screenshots/connections.webp)

## The game

Select four tiles with a common mathematical property. A match locks them together. Three members of the same intended group give “One away!” and cost one mistake. A fourth mistake ends the puzzle. A repeated guess in any order costs nothing and stays selected for editing. Results explain all the groups. Sharing includes the tier, daily number, colour pattern, score, streak, time and a link to the same tier. The link always opens the current UK day.

The timer starts with the first tile selection and includes time away. Finished games count towards statistics. Winning on consecutive London calendar dates builds a streak. A loss breaks it, and an unfinished day breaks it once that day has passed.

## Daily rotation

All three games use 27 December 2026 as day #1 in `engine/game-day.ts`. Dates come from Europe/London. The timer in `src/game-clock.ts` accounts for 23-hour and 25-hour days. Gauntlet and Forge keep their original generator schedules and date-keyed records.

Each Connections tier shuffles a cycle of nine themes with a seeded integer generator. The first cycle has a fixed introductory order. Topics include number families, equations, graphs, equivalent forms, gradients, indices, unit conversion, sequences and either triangles or quadratic roots. Each group has four distinct tiles, an explanation and a colour in intended difficulty order. Some boards contain alternative quartets sharing a factor, graph or geometric property. Others use similar notation to disguise different values.

An exact cover check counts ways to use each tile once under the authored connections and declared decoys. The generator rejects boards with a second full partition. This cannot exclude every other pattern someone might invent. Parameters are finite and a past board can eventually recur.

## Maintenance and checks

- Add puzzle builders to `engine/connections/puzzles.ts`. Supply a short clue, four groups with reasons and any additional plausible quartets by tile index. Keep the current generator order and seed consumption stable. Introduce revised schedules behind a future UK date so a release cannot reinterpret saved guesses.
- Use `engine/connections/play.ts` for scoring, history and sharing. `src/connections/data.ts` saves a full current run and compact past results in `spawnpointmaths.connections.v1.Foundation` and `spawnpointmaths.connections.v1.Higher`. It replays stored guesses on load. Blocked storage falls back to memory for the visit. Device changes, clearing data or manipulating the local clock can bypass browser-local daily limits.
- `src/Connections.tsx` handles native buttons, modal help, statistics, keyboard focus, tab updates and animation. The artwork lives in `src/connections/`. Players can switch animation off in How to play. Reduced motion is respected on entry.
- Run `node --test tests/connections.test.ts`. The suite checks that there are 7,306 boards without a repeated tile set within either tier across 3,653 dates, independently interpreting 116,896 displayed tile instances. Extend that checker when adding notation or rules. Also check longer tiles on a narrow phone.
- Run `npm run build` then `npm run test:browser -- --grep 'Maths Connections'` for desktop and phone play, accessibility, share fallbacks, persistence, midnight rollover and the shared day counter.
