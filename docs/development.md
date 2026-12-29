# Developer guide

## Scroll Revision

[Scroll Revision](scroll-revision.md) covers the homepage diagnostic, question bank, Formula Recall, review scheduling and written plan. Keep the three routes independently addressable and the engines out of the homepage bundle. The older quiz remains reachable at `/find-your-level/`.

## Daily game beta

The [Gauntlet handover](grade-9-gauntlet.md) covers the daily rotation, marking rules, animation, local statistics and optional vote for all three beta games. See [Maths Connections](maths-connections.md) for the shared UK day counter and the two daily tile puzzles.

## Equation Forge

See the [game handover](equation-forge.md), [puzzle authoring guide](forge-families.md), [equivalence policy](forge-algebra.md) and [independent verification report](forge-verification.md). The game has its own entry points under `engine/forge/`. Its daily challenge is separate from the revision warm-up.

## Boundary between engine and site

`engine/index.ts` is the public TypeScript entry point. The engine has no UI, DOM, network, storage or third-party dependencies. Import it directly from another TypeScript project with support for TypeScript extensions. It is not published to npm yet.

```ts
import { daily, generate, isCorrect } from './engine/index.ts'

const questions = generate(['probability', 'ratio'], 2, 6, 42)
const warmup = daily(1, '2026-06-12')
const equivalent = isCorrect('1/3', '2/6') // true
```

Levels 0–3 follow the order in the table below. A set accepts 1–20 questions. A deterministic 32-bit mixer selects parameters. Topics cycle in the supplied order and duplicate prompts are retried within a set. Templates have finite parameter ranges. Reproduction requires the same engine version, topic order, level, count and seed. The standalone `daily()` helper requires a real YYYY-MM-DD calendar date and rotates the first topic. The site’s daily warm-up uses Corbettmaths exclusively.

A question has a topic, level, prompt, canonical answer string, optional display unit and ordered worked steps. Inputs are exact decimal numbers, integers or integer fractions, without units. The marker converts both sides to rational numbers and cross-multiplies using BigInt. It never evaluates expressions or rounds approximate answers. Numeric validation is separate from correctness.

## Learning design

The original 12-question diagnostic samples two questions in each of six areas. It moves through four groups of three questions. Correct answers score one point. Incorrect and skipped answers score zero, with skips shown separately. No partial credit or inferred mastery is used.

| Score out of 12 | Suggested practice | Approximate guide |
| --- | --- | --- |
| 0–3 | Foundation | 1–3 |
| 4–6 | Foundation Plus | 4–5 |
| 7–9 | Higher | 6–7 |
| 10–12 | Higher Plus | 8–9 |

These thresholds are starting heuristics without formal calibration. A student can review missed questions at the relevant level or select any practice level. A single response is weak evidence of proficiency. Do not use this score for placement or official grade predictions.

## Website

- `src/main.tsx` handles keyboard navigation and the level picker. `src/navigation.ts` handles link clicks, browser history and old hash bookmarks. Route changes end the current quiz. The sticky header links to Home, Topics, Exam papers and the revision plan. Students can start Scroll Revision from Home or from the invitation on an empty plan. Full-screen activities use the compact Home link from `src/SiteControls.tsx`. The Home page always offers all four levels.
- `src/HomeScreen.tsx` offers installation from Home. It keeps the browser’s single-use install prompt available across route changes, with manual steps for iPhone, iPad and Android. `public/site.webmanifest` uses relative paths so the app opens Home under both the production domain and the test subdirectory. The main template and creator profile link to the same manifest and Apple touch icon. For logo updates, centre `src/assets/mark.svg` at 78% height on opaque white squares. Export 180 px for Apple and 192 and 512 px for the manifest, with no baked-in rounded corners.
- `src/Learning.tsx` provides the dashboard and shared resource links. `src/Topics.tsx` searches the Maths Genie directory. `src/TopicPage.tsx` renders individual topics. `src/catalog.ts` connects diagnostic skills and existing bookmarks to the nearest topic codes.
- `src/Daily.tsx` opens the Corbettmaths 5-a-day worksheet and solutions for the selected level. Today follows the device’s local date. **Check other days** changes both links together and includes 29 February in every year because the provider uses a repeating calendar.
- `src/Quiz.tsx` handles the diagnostic and withholds feedback until completion. Original practice generators remain available independently in the engine.
- The main site and creator profile read `spawnpointmaths.theme` before first paint, following the system colour scheme and live changes unless a light or dark choice is saved. `src/SiteControls.tsx` keeps the browser colour, theme buttons, dialogs and other tabs in sync. The profile mounts the same control through `src/profile-theme.tsx`. With storage disabled the choice lasts through navigation until reload. Test both palettes, including native selects and dialogs, when adding components.
- `src/state.ts` stores the selected level and board under `spawnpointmaths.v1` and preserves counters from earlier versions. It falls back to memory when storage is blocked.
- `src/Papers.tsx` filters the reviewed paper and mark scheme pairs in `src/exam-papers.ts` and `src/edexcel.ts`. The selected level suggests a tier. Students can change it or use the Edexcel shortcut without losing their other filters.

## Provider review

Keep external destinations in `src/resources.ts`. Set `verified` to null while a link is under review. The renderer only uses reviewed entries. Supply the provider, attribution, type, topic, difficulty, terms note and an expected page title pattern. Check the context, licensing, intended age group and suitability. Use canonical HTTPS destinations.

Run `npm run check:links` and review the result before entering the verification date. The check requests each landing page, requires HTTP 200 at the exact URL, checks HTML and the title, and retains no third-party materials. A successful check does not grant reproduction rights or guarantee the availability of individual papers. The link workflow checks registry changes and runs weekly on the default branch. Disable a changed or unsuitable link until reviewed again.

Link out only. Never scrape lesson content, host PDFs, embed providers or imply a partnership. Keep Corbettmaths signposting free and non-commercial.

### Recommended websites

The homepage links to `/recommended-websites/`. The build includes the directory in static HTML and the sitemap. `src/websites.ts` holds the display order, short original descriptions, categories, icon choices and actions. Add a reviewed destination in `src/resources.ts` once and use its provider and type for both the card and any shortcuts. A missing or unreviewed main destination hides the card. Each provider name links to its homepage, with separate buttons for specific resources. Check the homepage resolved by `providerHomepage` when changing a provider or host. Check for usable labels, a working direct HTTPS link and independent provider attribution. Run `npm run report:resources` to compare topic, paper, calendar, challenge and boundary data with the registry. Host counts include file and video hosts. Review any new providers and update the directory tests.

### Exam practice

The shared June registry covers 2018, 2019 and 2022–2025. For Edexcel GCSE, use `edexcelPapers(session, tier)` in `src/edexcel.ts`. It adds June 2017 and November 2017–2024. The result is 15 series, each with three papers per tier. There were no summer sittings in 2020 or 2021. November 2020 appears only once. The series picker is available when the selection includes Edexcel GCSE. Both qualification views start on **All years** and use the registry order, newest first. The year filter stays separate for GCSE and IGCSE. Render an answer link only when the paper has a verified match. Check the public board directory for the code, tier, session and both documents before adding a pair. OCR uses papers 01–03 for Foundation and 04–06 for Higher, with 02 and 05 non-calculator. For AQA and Pearson Edexcel, paper 1 is non-calculator in both tiers.

AQA publishes files on its Sanity CDN. Check the title and original filename against the board index because the asset IDs are opaque. OCR has separate formula sheets alongside some question papers. For Edexcel, every pair from June 2019 onwards uses Pearson’s official links. The case of the folder and filename matters. June 2018 uses the [Maths Genie paper directory](https://mathsgenie.co.uk/gcse/maths/edexcel/papers). June 2017 and November 2017–2018 use [Physics & Maths Tutor](https://www.physicsandmathstutor.com/past-papers/gcse-maths/). Where hosts differ in one series, each row identifies its source. June 2019 AQA 3F is still omitted because the pair could not be verified.

Run `node scripts/check-papers.ts` to check HTTP status and PDF content type without downloading or redistributing exam materials. The resource workflow also checks these links weekly and when the registry changes. If a destination requires authentication or fails verification, remove the pair until both files are public and rechecked.

### Model answers and Edexcel IGCSE

`src/model-answers.ts` links to [Maths Genie](https://old.mathsgenie.co.uk/papers.php) for Pearson Edexcel GCSE worked answers and [Physics & Maths Tutor](https://www.physicsandmathstutor.com/past-papers/gcse-maths/) for AQA, OCR and Edexcel IGCSE. Use the provider’s exact file names, including the May session label on some Edexcel paper 1 files and the uppercase extension on AQA 2F in 2019. A mark scheme and a worked solution serve different purposes. Keep their links and credits separate.

| Qualification and series | Model answers available |
| --- | --- |
| Pearson Edexcel GCSE, June | 2017, 2018, 2019, 2022, 2023, 2024 |
| Pearson Edexcel GCSE, November | 2017, 2018, 2019, 2021, 2022, 2023, 2024 |
| AQA, June | 2018, 2019, 2022, 2023, 2024 |
| OCR, June | 2018, 2019 |
| Edexcel IGCSE Maths A, June | 2018, 2019, 2022, 2023 |

`src/igcse.ts` covers standard and regional papers for the six shared June series. Match 4MA1 to its tier. Match the regional suffix on all documents. Extend each coverage list only after reviewing the directory for every affected paper. A missing answer should leave the paper and mark scheme usable.

Run `node scripts/check-answer-indexes.ts` with network access to both providers. It verifies directory membership and checks each unique PDF with HEAD, including the additional Edexcel GCSE pairs. The dedicated workflow runs for registry changes, weekly and on demand. All documents remain on the external websites and are subject to their providers’ terms.

### Edexcel iGCSE Maths A topics

With the saved board set to `igcse`, both topic support and search use the [Maths Genie Edexcel iGCSE directory](https://mathsgenie.co.uk/igcse/maths/edexcel/worksheets). The 119 rows in `src/igcse-topics.ts` record grade groups and exact provider slugs. The local codes begin with `i` to avoid collisions. Keep provider paths independent of these codes. The two ordinary public links for each topic end in `/booklet` and `/solutions`. Check the public page titles and avoid paid variants.

Each page has a canonical URL under `/topics/igcse/`. The last three fields of each entry specify the next two iGCSE topics and an optional GCSE skill code for reusing original teaching hints, search terms and challenge links. Add a dedicated hint for a new skill. Keep prerequisite and onward links within the iGCSE directory. The GCSE paper frequencies and individual 1MA1 exercises do not apply here.

The link check compares booklet destinations with the published directory. Run `npm run check:links -- --booklets` for individual page title checks. The browser ignores obsolete course selectors in older preferences, retaining the board, practice level and progress.

### Maths Genie topics

`src/maths-genie.ts` records the grade codes, topic names and public links from [Maths Genie’s GCSE directory](https://old.mathsgenie.co.uk/gcse.php). The first digit identifies the grade group. Grade 8/9 is a single group. Grade groups start at the recommended level, continue upwards and wrap to Grade 1. Higher Plus students see Grade 8/9 first, then Grade 7 down to Grade 1. The search includes other grades unless a filter is set. Old `#drill/` and `#topic/` bookmarks open the nearest topic. New topic links use the provider code, for example `#topic/7.1` for Surds.

Show the grade group on each row. The decimal codes identify topics within a group and remain available for search, deep links and diagnostic recommendations.

Topic support and search both use `src/topic-search.ts` in the browser. Add everyday descriptions to `src/topic-phrases.ts` under the matching GCSE skill code. Shared iGCSE skills inherit these phrases. Use the international code for an iGCSE-only skill. For a particular transformation booklet, add the phrase under its exact booklet name. Search keeps the directory titles, respects the current board and grade filter, and favours complete word matches over spelling guesses. Test a new phrase alongside a similar but distinct skill in `tests/topic-search.test.ts`.

Topic links use `/topics/equation-of-a-line/` or `/topics/transformations/?booklet=reflections`. Changing the booklet updates the URL in place. Search terms, filters and return links stay in the current tab’s history. Old bookmarks like `#topic/3.17/2` resolve to the named booklet. Each topic has one canonical address across all practice levels and booklet choices.

`src/routes.ts` defines paths, titles, descriptions and structured data. Preserve existing paths when renaming topics and disambiguate shared titles by grade. After Vite builds the assets, `scripts/generate-pages.ts` uses `scripts/static-content.tsx` to render HTML for direct visits. The relative base points to the site root, including under a repository prefix. The generated sitemap includes topics and public sections. It omits the personalised dashboard, search and individual question views. Use `npm run build` and `npm run preview` to test the generated files.

For each topic, set two codes in `src/pathways.ts`. Choose an immediate application for **Next** and a longer-term goal for **Beyond**. At Grade 8/9, suggest related applications at the same level. Neither suggestion should repeat a prerequisite.

Write one short teaching hint per topic in `src/prerequisites.ts`. Follow the hint with the codes of one or two useful earlier skills. Place Value gives students a starting exercise. Run `npm test` to check coverage, grade order and links, including circular paths.

Use the exact **Exam Questions Booklet** and **Solutions** destinations for each row. The separate worksheet links and video links serve different purposes. Some solution filenames differ from their question filenames. Topics 3.17 and 5.1 offer multiple pairs. Topic 5.13 links to a lesson only. If the provider adds a booklet, review the pair and update the registry and tests.

`npm run check:links` checks the directory against the local names, codes and ordered pairs. The weekly and manual resource checks include `--booklets` to check the PDF response headers at a limited rate. The checks need access to `old.mathsgenie.co.uk` and `old-asset.mathsgenie.co.uk`. No PDFs are saved. Set the directory entry’s `verified` field to null to hide the links during review.

### Individual Edexcel exercises

Topic search, diagnostic recommendations and links such as `#topic/4.1` all open the same topic page. Below the hint, students see Maths Genie resources followed by Edexcel past questions. The student's tier comes first within the Edexcel list. The separate frequency list includes all matched references, even those without worked solutions. Existing `#edexcel/4.1` and `#question/november-2024-3h-12` bookmarks still work.

Each entry in `src/topic-exercises.ts` links to an original question in a Pearson 1MA1 paper. The question opens in a new tab. The expandable steps and any solution sketches are by SpawnPoint Maths. Keep question wording and artwork on Pearson’s site. Review [Pearson’s copyright policy](https://qualifications.pearson.com/en/support/support-topics/exams/past-papers/pearson-copyright-policy.html) before considering any use of screenshots.

To add a link, check the topic code against `src/question-topics.ts`. Use the [1MA1 index](https://github.com/tanyoganand-ops/edexcel-gcse-maths-1ma1-question-bank-index) for initial navigation, then verify the number and all parts against the original paper. Record the 1-based PDF page or a pair of first and last pages for a multi-page question. The viewer may ignore the page fragment and other questions may share a page, so show the full-paper notice and the page and question numbers. Write an independent worked solution and check it against the mark scheme.

### Exam countdown

`src/timetables.ts` lists final standard UK dates by specification, oldest series first. Check the [Pearson final timetables](https://qualifications.pearson.com/en/support/support-topics/exams/exam-timetables.html) and [AQA timetables](https://www.aqa.org.uk/exams-administration/dates-and-timetables) before adding each series. Verify both tiers, each session, duration and paper number against the linked PDFs. Update `tests/timetables.test.ts` when extending coverage. The countdown follows London calendar days, keeps today's paper highlighted and stops after the last verified exam. Regional and modular papers are outside its scope.

Saved choices default to Edexcel GCSE and preserve older level and progress data. The archive can show other boards for extra practice. Only an explicit preference change updates the countdown. OCR remains available as an archive filter.

### Past series appearances

Only Edexcel GCSE has a reviewed dataset. Static HTML omits the statistics until the browser applies the student's board. To support another board, add its own reviewed series, question mappings, methodology and tests before enabling the corresponding views in `src/Topics.tsx`.

Maths Genie supplies the topic names, grade groupings and booklets. SpawnPoint Maths classifies the questions and calculates the estimates independently. Only standard Pearson Edexcel GCSE Maths (1MA1) papers contribute. The sample covers 11 complete series, 33 papers per tier. It includes June 2019, June 2022–2025 and November 2019–2024. There were no summer exams in 2020 or 2021. Exam practice still includes all 15 series. The four 2017–2018 sittings are excluded pending a full paired review. The previous estimates for three of these relied on text indicators alone.

#### Evidence and limitations

- The sample contains 1,683 numbered question positions across 66 papers. This counts a question shared by Foundation and Higher once at each position. Subparts belong to the parent question.
- The review used extracted mathematical notation and text from Pearson papers alongside matching mark scheme methods. A second pass looked for inconsistent tags and ambiguous cases, including diagrams, shared questions and the poorly encoded November 2019 paper 2F. The [independent 1MA1 index](https://github.com/tanyoganand-ops/edexcel-gcse-maths-1ma1-question-bank-index) helped cross-check filenames, numbering, marks and shared question positions. Only topic references and links are shipped.
- Use a tag when a question or subpart assesses the skill. Include several tags when the mark scheme requires several distinct skills. For example, June 2025 3H Q18 tests both Venn diagrams and conditional probability. Avoid tagging incidental calculations, possible alternative methods or a topic mentioned only in the setting. Naming parts of a circle alone does not test circumference.
- Classification requires judgement. Text extraction can obscure signs and diagrams. The data has not had an independent teacher sign-off. A 0% figure means that no match was identified for that tier in the reviewed series. Past frequency cannot predict a future paper.

#### Updating a topic match

`src/question-topics.ts` holds three rows per tier, one per paper. Count space-separated entries from Q1. Commas separate topic codes for a single question. Keep a dash for a reviewed question without a suitable directory topic to preserve the numbering. Check the paper and mark scheme, change the entry and check any shared question on the other tier. Record the session, tier, question and reason in the pull request. Keep exam text, diagrams and mark schemes on the publisher’s site.

`src/appearances.ts` counts each topic once per tier per series and rounds the resulting percentage to the nearest integer. June 2025 Foundation 1F Q19 and 2F Q20 both test HCF or LCM. Together they contribute one series for topic 4.3. June and November count separately. Foundation sees the Foundation rate, Higher and Higher Plus see Higher, and Foundation Plus sees both.

To add a series, confirm the six public paper and mark scheme pairs and review all six papers before adding the series to the question map. The archive alone never changes the denominator. Record the last question numbers in `tests/appearances.test.ts`. Tests check the length of each paper, valid codes, known examples and every displayed percentage against a separate count.

### Random exam questions

Every dashboard links to `/random-exam-questions/`. The initial selection uses the student's current grade band. A grade override applies only to this activity. Rerolls draw without replacement until the pool is exhausted and avoid an immediate repeat on restarting. A new grade or level starts a fresh draw. The history entry stores the current ID, level, grade override and seen IDs for Back and reload. A copied link includes only the question ID and opens at its estimated grade. Hints, working and final answers reset with the question.

`src/exam-references.ts` covers the June 2023, 2024 and 2025 and November 2023 and 2024 Pearson Edexcel 1MA1 papers. The 636 entries each store the question number, estimated practice grade, marks and first PDF page for the question and mark scheme. The page numbers include the cover. The [1MA1 index](https://github.com/tanyoganand-ops/edexcel-gcse-maths-1ma1-question-bank-index) helped locate questions and identify shared items. The page references were checked against the Pearson documents. Add only one copy of a shared question. The existing November 2024 3F Q23 and 3H Q7 links both remain valid. The draw treats them as the same task. Omit entries without a suitable topic or a confirmed mark scheme page.

`src/exam-draw.ts` joins the first topic tag in `src/question-topics.ts` to the Maths Genie topic title and uses existing paper URLs. Check both PDF pages and the mark allocation before adding a reference. Some PDF viewers ignore page fragments, so the interface includes the page and question numbers. Grades are editorial estimates based on the skills, position in the paper and marks available. They have no official status or independent teacher calibration.

Use `npm run report:solutions` for the grade breakdown and `npm run --silent report:solutions -- --csv > missing.csv` for a review list with paper and scheme links. Keep generated reports out of the source tree. Check conflicts before publishing. `src/worked.ts` requires both the stable ID and printed reference, first PDF page and primary topic. `src/WorkingSteps.tsx` also renders the existing solution diagrams. `src/ExamHelp.tsx` adds a skill reminder, an optional further hint and related topics. Similar questions must be unseen, in the same tier and on the same primary topic. Prefer the exact grade. In level mode allow an adjacent grade only within the student's selected band.

Use the typed entries in `src/workings/` and the checks in `tests/series-answers.test.ts` for new material. Wire new collections into `src/topic-exercises.ts`. Supply an independent answer check for each new question, verify all subparts and include all pages. Refresh expected coverage in `tests/worked.test.ts` and the README. See the [solution handover](complete-solutions.md) for coverage, diagram conventions and how the production build loads answers.

### Spicy Questions

Higher Plus links to `/spicy-questions/`. All levels can find optional challenges on matching topic pages. `src/spicy-topics.ts` maps original question numbers to one or more Maths Genie topic codes. The mappings are SpawnPoint Maths recommendations based on mathematical terms and notation in the PDFs. They are independent of the provider's ratings. Check the skills assessed when adding or revising a match. Keep the original numbers and reuse the shared links. Topic pages sort by increasing chilli count and then question number. Unmatched topics omit the panel.

Record the numbered 1st Class Maths question IDs, their published chilli ratings and the paired YouTube IDs in `src/spicy-questions.ts`. Set the challenge registry entry's verification date to null to hide links during review. The resource check compares each stored rating with the corresponding image identifier in the provider directory. If the provider replaces these graphics, confirm the count of red chillies before updating the ordered identifiers in `scripts/check-spicy.ts`. The site draws its own icons and includes a screen reader label. Check the order and numbering against the [provider directory](https://www.1stclassmaths.com/spicy-questions). Run `npm run check:links -- --spicy` to also check PDF headers and compare YouTube titles with the question numbers. This requires access to the provider and YouTube. Questions and videos stay on their original sites.

### Corbettmaths 5-a-day

`src/corbett-calendar.ts` stores the reviewed PDF paths for the Corbettmaths entry in `src/resources.ts`. Each month has four levels in the order above. Each level has a worksheet and a solutions path. A `#` represents the day number. Use an exception for any filename that differs from the monthly pattern.

Run `npm run check:links -- --calendar` to check the registered landing pages and compare every PDF link with the GCSE index and its 12 monthly answer indexes. The weekly workflow runs this check without downloading the PDFs. If a link changes, confirm the date and level on both indexes, check that the updated URL returns a PDF, then update the path and regression tests. Setting the directory or terms entry’s `verified` field to null hides the daily links during review.

## Tests

The Node suite independently checks 24,000 prompts using inverse operations, substitution, group totals and enumeration. It also checks answer keys, exact marking, bounds, seeds and registry integrity. Playwright exercises phone and desktop Chromium, blocked storage, keyboard navigation and axe WCAG 2.0/2.1 A and AA checks. Automated checks cannot replace screen reader testing, teacher review or sessions with students.
