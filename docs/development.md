# Developer guide

## Boundary between engine and site

`engine/index.ts` is the public TypeScript entry point. The engine has no UI, DOM, network, storage or third-party dependencies. Import it directly from another TypeScript project with support for TypeScript extensions. It is not published to npm yet.

```ts
import { daily, generate, isCorrect } from './engine/index.ts'

const questions = generate(['probability', 'ratio'], 2, 6, 42)
const warmup = daily(1, '2026-06-12')
const equivalent = isCorrect('1/3', '2/6') // true
```

Levels 0–3 follow the order in the table below. A set accepts 1–20 questions. A deterministic 32-bit mixer selects parameters. Topics cycle in the supplied order and duplicate prompts are retried within a set. Templates have finite parameter ranges. Reproduction requires the same engine version, topic order, level, count and seed. Daily sets use the student's calendar date in YYYY-MM-DD form and rotate the first topic.

A question has a topic, level, prompt, canonical answer string, optional display unit and ordered worked steps. Inputs are exact decimal numbers, integers or integer fractions, without units. The marker converts both sides to rational numbers and cross-multiplies using BigInt. It never evaluates expressions or rounds approximate answers. Numeric validation is separate from correctness.

## Learning design

The diagnostic samples two questions in each of six areas. It moves through four groups of three questions. Correct answers score one point. Incorrect and skipped answers score zero, with skips shown separately. No partial credit or inferred mastery is used.

| Score out of 12 | Suggested practice | Approximate guide |
| --- | --- | --- |
| 0–3 | Foundation | 1–3 |
| 4–6 | Foundation Plus | 4–5 |
| 7–9 | Higher | 6–7 |
| 10–12 | Higher Plus | 8–9 |

These thresholds are starting heuristics without formal calibration. A student can review missed questions at the relevant level or select any practice level. A single response is weak evidence of proficiency. Neither the score nor the self-assessed checklist should be used for placement or official grade predictions.

## Website

- `src/main.tsx` handles hash routes, keyboard navigation and the level picker. Route changes end the current quiz. The Home page always offers all four levels.
- `src/catalog.ts` holds the skill names and teaching tips. `src/Learning.tsx` provides the dashboard, topic search, worked examples, resource links and checklist.
- `src/Practice.tsx` builds question sets. `src/Quiz.tsx` handles marking, solutions and results. The diagnostic withholds feedback until completion.
- `src/state.ts` stores the selected level, per-level counters and ticked topics under `spawnpointmaths.v1`. It falls back to memory when storage is blocked. A checked practice answer counts as one attempt. Revealing a solution and taking the diagnostic do not affect totals.
- `src/Papers.tsx` maps board, tier, paper type and selected summer series to lookup instructions. Year selection changes the session to look for. It does not query board inventories. The limited year list excludes the disrupted 2020 and 2021 summer series.

## Provider review

Keep external destinations in `src/resources.ts`. Set `verified` to null while a link is under review. The renderer only uses reviewed entries. Supply the provider, attribution, type, topic, difficulty, terms note and an expected page title pattern. Check the context, licensing, intended age group and suitability. Use canonical HTTPS destinations.

Run `npm run check:links` and review the result before entering the verification date. The check requests each landing page, requires HTTP 200 at the exact URL, checks HTML and the title, and retains no third-party materials. A successful check does not grant reproduction rights or guarantee the availability of individual papers. The link workflow checks registry changes and runs weekly on the default branch. Disable a changed or unsuitable link until reviewed again.

Link out only. Never scrape lesson content, host PDFs, embed providers or imply a partnership. Keep Corbettmaths signposting free and non-commercial. Date and difficulty settings generate original warm-ups. Students choose the matching entry on the provider site themselves.

## Tests

The Node suite independently checks 24,000 prompts using inverse operations, substitution, group totals and enumeration. It also checks answer keys, exact marking, bounds, seeds and registry integrity. Playwright exercises phone and desktop Chromium, blocked storage, keyboard navigation and axe WCAG 2.0/2.1 A and AA checks. Automated checks cannot replace screen reader testing, teacher review or sessions with students.
