# Developer guide

## Boundary between engine and site

`engine/index.ts` is the public TypeScript entry point. The engine has no UI, DOM, network, storage or third-party dependencies. Import it directly from another TypeScript project with support for TypeScript extensions. It is not published to npm yet.

```ts
import { daily, generate, isCorrect } from './engine/index.ts'

const questions = generate(['probability', 'ratio'], 2, 6, 42)
const warmup = daily(1, '2026-06-12')
const equivalent = isCorrect('1/3', '2/6') // true
```

Levels 0–3 follow the order in the table below. A set accepts 1–20 questions. A deterministic 32-bit mixer selects parameters. Topics cycle in the supplied order and duplicate prompts are retried within a set. Templates have finite parameter ranges. Reproduction requires the same engine version, topic order, level, count and seed. The standalone `daily()` helper takes a YYYY-MM-DD date and rotates the first topic. The site’s daily warm-up uses Corbettmaths exclusively.

A question has a topic, level, prompt, canonical answer string, optional display unit and ordered worked steps. Inputs are exact decimal numbers, integers or integer fractions, without units. The marker converts both sides to rational numbers and cross-multiplies using BigInt. It never evaluates expressions or rounds approximate answers. Numeric validation is separate from correctness.

## Learning design

The diagnostic samples two questions in each of six areas. It moves through four groups of three questions. Correct answers score one point. Incorrect and skipped answers score zero, with skips shown separately. No partial credit or inferred mastery is used.

| Score out of 12 | Suggested practice | Approximate guide |
| --- | --- | --- |
| 0–3 | Foundation | 1–3 |
| 4–6 | Foundation Plus | 4–5 |
| 7–9 | Higher | 6–7 |
| 10–12 | Higher Plus | 8–9 |

These thresholds are starting heuristics without formal calibration. A student can review missed questions at the relevant level or select any practice level. A single response is weak evidence of proficiency. Do not use this score for placement or official grade predictions.

## Website

- `src/main.tsx` handles hash routes, keyboard navigation and the level picker. Route changes end the current quiz. The Home page always offers all four levels.
- `src/Learning.tsx` provides the dashboard and shared resource links. `src/Topics.tsx` searches the Maths Genie topic directory and opens the booklet picker. `src/catalog.ts` connects diagnostic skills and existing bookmarks to the nearest topic codes.
- `src/Daily.tsx` opens the Corbettmaths 5-a-day worksheet and solutions for the selected level. Today follows the device’s local date. **Check other days** changes both links together and includes 29 February in every year because the provider uses a repeating calendar.
- `src/Quiz.tsx` handles the diagnostic and withholds feedback until completion. Original practice generators remain available independently in the engine.
- `src/state.ts` stores the selected level under `spawnpointmaths.v1` and preserves counters from earlier versions. It falls back to memory when storage is blocked.
- `src/Papers.tsx` filters the reviewed paper and mark scheme pairs in `src/exam-papers.ts`. The selected level suggests a tier. Students can change it or use the Edexcel shortcut without losing their other filters.

## Provider review

Keep external destinations in `src/resources.ts`. Set `verified` to null while a link is under review. The renderer only uses reviewed entries. Supply the provider, attribution, type, topic, difficulty, terms note and an expected page title pattern. Check the context, licensing, intended age group and suitability. Use canonical HTTPS destinations.

Run `npm run check:links` and review the result before entering the verification date. The check requests each landing page, requires HTTP 200 at the exact URL, checks HTML and the title, and retains no third-party materials. A successful check does not grant reproduction rights or guarantee the availability of individual papers. The link workflow checks registry changes and runs weekly on the default branch. Disable a changed or unsuitable link until reviewed again.

Link out only. Never scrape lesson content, host PDFs, embed providers or imply a partnership. Keep Corbettmaths signposting free and non-commercial.

### Exam practice

The paper registry covers June 2018, 2019 and 2022–2025. Both qualification views start on **All years** and use the registry order, newest first. The year filter stays separate for GCSE and IGCSE. Render an answer link only when the paper has a verified match. Check the public board directory for the code, tier, session and both documents before adding a pair. OCR uses papers 01–03 for Foundation and 04–06 for Higher, with 02 and 05 non-calculator. For AQA and Pearson Edexcel, paper 1 is non-calculator in both tiers.

AQA publishes files on its Sanity CDN. Check the title and original filename against the board index because the asset IDs are opaque. OCR has separate formula sheets alongside some question papers. Edexcel 2023–2025 files use Pearson’s official links. For earlier Edexcel sessions, use the labelled links from the [Maths Genie paper directory](https://mathsgenie.co.uk/gcse/maths/edexcel/papers). June 2019 Foundation lacks verified pairs for Edexcel 2F and AQA 3F, so both are omitted.

Run `node scripts/check-papers.ts` to check HTTP status and PDF content type without downloading or redistributing exam materials. The resource workflow also checks these links weekly and when the registry changes. If a destination requires authentication or fails verification, remove the pair until both files are public and rechecked.

### Model answers and Edexcel IGCSE

`src/model-answers.ts` links to [Maths Genie](https://old.mathsgenie.co.uk/papers.php) for Pearson Edexcel GCSE worked answers and [Physics & Maths Tutor](https://www.physicsandmathstutor.com/past-papers/gcse-maths/) for AQA, OCR and Edexcel IGCSE. Use the provider’s exact file names, including the May session label on some Edexcel paper 1 files and the uppercase extension on AQA 2F in 2019. A mark scheme and a worked solution serve different purposes. Keep their links and credits separate.

| June series | Model answers available |
| --- | --- |
| Pearson Edexcel GCSE and AQA | 2018, 2019, 2022, 2023, 2024 |
| OCR | 2018, 2019 |
| Edexcel IGCSE Maths A | 2018, 2019, 2022, 2023 |
| Edexcel IGCSE Maths B | None listed |

`src/igcse.ts` covers standard and regional papers for the six summer series listed above for GCSE. Match 4MA1 to its tier and treat 4MB1 as a separate specification without a tier choice. Match the regional suffix on all documents. Extend each coverage list only after reviewing the directory for every affected paper. A missing answer should leave the paper and mark scheme usable.

Run `node scripts/check-answer-indexes.ts` with network access to both providers. It verifies directory membership and checks each unique PDF with HEAD. The dedicated workflow runs for registry changes, weekly and on demand. All documents remain on the external websites and are subject to their providers’ terms.

### Maths Genie topics

`src/maths-genie.ts` records the grade codes, topic names and public links from [Maths Genie’s GCSE directory](https://old.mathsgenie.co.uk/gcse.php). The first digit identifies the grade group. Grade 8/9 is a single group. Grade groups start at the recommended level, continue upwards and wrap to Grade 1. Higher Plus students see Grade 8/9 first, then Grade 7 down to Grade 1. The search includes other grades unless a filter is set. Old `#drill/` and `#topic/` bookmarks open the nearest topic. New topic links use the provider code, for example `#topic/7.1` for Surds.

Show the grade group on each row. The decimal codes identify topics within a group and remain available for search, deep links and diagnostic recommendations.

Use the exact **Exam Questions Booklet** and **Solutions** destinations for each row. The separate worksheet links and video links serve different purposes. Some solution filenames differ from their question filenames. Topics 3.17 and 5.1 offer multiple pairs. Topic 5.13 links to a lesson only. If the provider adds a booklet, review the pair and update the registry and tests.

`npm run check:links` checks the directory against the local names, codes and ordered pairs. The weekly and manual resource checks include `--booklets` to check the PDF response headers at a limited rate. The checks need access to `old.mathsgenie.co.uk` and `old-asset.mathsgenie.co.uk`. No PDFs are saved. Set the directory entry’s `verified` field to null to hide the links during review.

### Past series appearances

Maths Genie supplies the topic names, grade groupings and booklet links. SpawnPoint Maths independently reviewed 36 public GCSE Maths papers from Pearson Edexcel (1MA1) and OCR (J560) for June 2023, 2024 and 2025. The paper URLs and codes are in `src/exam-papers.ts`. No question text is bundled.

`src/appearances.ts` records topic IDs in paper order for each board, year and tier. OCR Higher uses papers 4–6. The other sets use papers 1–3. Count a topic once per board and June series on the selected tier, even when it appears in more than one paper. For example, the two 2025 Edexcel Foundation papers testing HCF and LCM contribute one appearance. OCR Foundation paper 1 that June adds another. Divide by six for the combined view or three for one board and round to the nearest whole percent.

The selected practice level controls every row, including topics outside the recommended grades. Foundation uses Foundation papers, Higher and Higher Plus use Higher papers, and Foundation Plus shows both rates separately. Zero means no matching question was identified in the sample. Topic classification involves judgement and the figures cannot predict future papers.

When extending the sample, review all three papers on each tier for every included board and year. Tag the skills being assessed, avoiding incidental arithmetic. Check ambiguous questions against mark schemes. Update the data, copy and tests together. Tests verify unique paper destinations, topic codes, tier selection, paper order and deduplication across papers in a series.

### Corbettmaths 5-a-day

`src/corbett-calendar.ts` stores the reviewed PDF paths for the Corbettmaths entry in `src/resources.ts`. Each month has four levels in the order above. Each level has a worksheet and a solutions path. A `#` represents the day number. Use an exception for any filename that differs from the monthly pattern.

Run `npm run check:links -- --calendar` to check the registered landing pages and compare every PDF link with the GCSE index and its 12 monthly answer indexes. The weekly workflow runs this check without downloading the PDFs. If a link changes, confirm the date and level on both indexes, check that the updated URL returns a PDF, then update the path and regression tests. Setting the directory or terms entry’s `verified` field to null hides the daily links during review.

## Tests

The Node suite independently checks 24,000 prompts using inverse operations, substitution, group totals and enumeration. It also checks answer keys, exact marking, bounds, seeds and registry integrity. Playwright exercises phone and desktop Chromium, blocked storage, keyboard navigation and axe WCAG 2.0/2.1 A and AA checks. Automated checks cannot replace screen reader testing, teacher review or sessions with students.
