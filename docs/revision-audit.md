# Revision audit and technical handover

> This is the earlier audit. The [worked solutions handover](complete-solutions.md) records the subsequent review of all 444 gaps.

Compared with `33c6fd7` on main, after the cleanup and mobile loading changes. Measurements use Node 24 and the production GitHub Pages build. The site remains static, free and independent. No change to the domain, deployment workflow, analytics, licences or dependencies.

## Review the two student journeys

- From the homepage, follow **Recommended websites** near the bottom. Filter by **Worked solutions** or **Daily practice**. The permanent route is `/recommended-websites/`. Its static HTML includes all seven providers, even without JavaScript.
- Open `/random-exam-questions/?question=june-2025-3h-22`. Check the original question on Pearson page 21, then request one hint at a time, working and the final answer. The mark scheme starts the answer on page 27. Try a similar question, change the grade, or follow a prerequisite and return. For a question without local working use `june-2025-1f-7`.

[Mobile working](screenshots/tangent-390-light.png) · [Diagram in dark mode](screenshots/graph-390-dark.png) · [Desktop directory](screenshots/websites-1280-light.png) · [Filtered directory](screenshots/filtered-390-dark.png)

## Baseline and changes

| Measure | Main | Review branch |
| --- | ---: | ---: |
| Random Edexcel GCSE questions | 636 | 636 |
| Local worked solutions matched to the pool | 152 (23.9%) | 192 (30.2%) |
| Matches previously visible inside random practice | 0 | 192 |
| Random questions without a local solution | 484 | 444 |
| Local Pearson worked solutions across topic pages | 165 | 205 |
| GCSE / iGCSE topic pages | 134 / 119 | 134 / 119 |
| Maths Genie booklet and solution pairs | 257 | 257 |
| GCSE / iGCSE papers | 161 / 48 | 161 / 48 |
| Mark schemes / external model answer links | 209 / 151 | 209 / 151 |
| Unique external destinations in the study inventory | 4,167 | 4,167 |
| Reviewed registry entries | 8 | 10 |
| Generated HTML files including the profile / sitemap entries | 429 / 262 | 470 / 263 |
| Passing Node / Chromium tests | 49 / 94 | 55 / 106 |
| Line / branch / function coverage (%) | 99.74 / 98.74 / 96.00 | 99.75 / 98.48 / 96.48 |
| Total production build, one local run | 4.79 s | 4.24 s |

**Counting rules.** Count an exam question once by ID regardless of its number of parts. Five series and 30 papers supply the random draw. The wider historical frequency data covers 1,683 numbered items in 11 complete Edexcel series, including shared questions by paper. Never use that as the random pool size. There are 132 primary topic codes in the draw and 130 distinct titles. Preserve the codes when names repeat. Cubic/reciprocal graph drawing and Quadratic Formula currently have no primary draw. The two provider indexes added to the registry already existed as answer sources. Destination counts deduplicate complete URLs after removing PDF fragments. They include terms, calendar, video, timetable and boundary sources. They exclude app routes, creator links, analytics and developer references.

**Engine and assessment.** Six original generator families at four levels support deterministic sets of 1–20 distinct prompts, with finite template ranges. The standalone engine also has 12 challenge items. The site uses 12 diagnostic questions across six areas and 50 external Spicy Questions. Daily practice uses 1,464 Corbettmaths worksheet and answer pairs across the repeating calendar. These collections are separate from Pearson working. Skips, score cutoffs and review were checked. The short diagnostic offers a starting point and cannot establish mastery or predict a grade.

## Matching, teaching and mathematics

The audit independently joined on series, tier, paper code and number, printed question number, first PDF page, primary tag and stable ID. No duplicate or conflicting match was found. All 13 unmatched legacy solutions are from 2021–22, outside the pool. `solutionFor` withholds working on mismatches. The coverage report also fails on duplicate IDs and conflicting references.

The 40 new explanations cover 34 primary topic codes, 25 Foundation and 15 Higher questions. The review used the public Pearson June 2025 1MA1 papers and corresponding mark schemes for all six components. Each added item was checked for page, question, subparts, notation and result. No original papers, question screenshots or mark schemes are stored here. The automated checks in `tests/june-2025.test.ts` pin all 40 answers and use substitution, inverse operations, independent counts and alternate formulae where applicable. Unit choices and written justifications also need human review. The legacy match audit verified references. It did not independently re-solve every legacy item or reclassify all historical questions.

- For 3H Q22, the point (12, −8) satisfies 3x − 2y = 52. Its radius vector has zero dot product with the tangent direction (2, 3).
- For 2H Q20 the gradient is √3. Substituting f = 6 − 6√3 recovers that gradient and gives f ≈ −4.392, below −4.
- For 3H Q21 both coordinate pairs satisfy both equations. For 1H Q14 enumeration checks the two probabilities over all 36 unordered pairs.

Every draw has a skill reminder and a topic link. A second, question-specific hint is available on 55 draws. Five have existing illustrated solutions. Foundational skills may have no earlier topic. The final answer panel opens separately, though intermediate calculations can establish the result. Unmatched draws retain the Pearson question and scheme, revision links, applicable provider model answers and similar-question support.

Similarity uses primary skill and tier, avoids seen IDs and prefers the same grade. In a fresh session 486 questions have an exact-grade alternative and 551 have an alternative in level mode, which allows a one-grade difference within the band. The others explain why only reroll is offered. A saved shared URL could previously restore a stale question after changing level. The history entry now records the draw and seen IDs for Back, and the new question resets all help. No attempts are added to copied URLs.

## Providers and archive checks

| Provider | What the site uses |
| --- | --- |
| Maths Genie | GCSE and iGCSE topics, booklets, worked solutions and Edexcel papers |
| Corbettmaths | 5-a-day worksheets and answers at all four levels |
| Pearson Edexcel | 1MA1 papers, schemes, page references, grade boundaries and timetables |
| Physics & Maths Tutor | Model answers, earlier Edexcel papers and international papers |
| 1st Class Maths | 50 Spicy Questions and their video solutions |
| AQA | 8300 papers, schemes, boundaries and dates |
| OCR | J560 papers and schemes |

GCSE includes 90 Pearson, 35 AQA and 36 OCR papers. June 2019 AQA 3F remains omitted pending verification. The 48 iGCSE papers include regional versions. The boundary explorer records 17 Edexcel GCSE, five AQA and 17 international series. Threshold tests check each grade and the mark immediately below it. Primary tags, paper grades and next-topic suggestions remain editorial. Historical percentages are Edexcel GCSE only.

Local proxy restrictions blocked some provider checks, including old.mathsgenie.co.uk and 1st Class Maths. The [resource workflow](https://github.com/Youssef-1000/gcse-maths-engine/actions/runs/52071502175) checked the ten registry entries, including all nine student directory links, calendar indexes, direct challenge destinations and 286 official GCSE paper and scheme files. The [archive workflow](https://github.com/Youssef-1000/gcse-maths-engine/actions/runs/52072463053) verified 283 of 283 additional PDFs. The calendar check compares provider index entries without downloading thousands of worksheets. A successful header or title check does not certify the mathematical content of a file. The directory uses provider names and generic icons. File CDNs and YouTube are delivery hosts. The creator's other website is a profile reference. UKMT has no integrated study resources.

## Mobile performance and delivery

Cold first-party JavaScript by route in bytes, raw / gzip, including module preloads. The shared stylesheets total 42.45 → 44.88 kB minified and 10.83 → 11.25 kB gzip. The separate profile stylesheet and local font are unchanged.

| Route | Main | Review branch | Median render time, main → branch |
| --- | ---: | ---: | ---: |
| Homepage | 65,972 / 25,196 | 67,742 / 25,829 | 1.46 → 1.40 s |
| Topic directory | 133,443 / 48,089 | 135,203 / 48,732 | — |
| Cylinders | 192,686 / 71,765 | 208,932 / 78,127 | 1.30 → 1.36 s |
| Random exam questions | 122,774 / 42,611 | 208,207 / 75,774 | 0.87 → 1.38 s |
| Recommended websites | — | 75,238 / 29,279 | — |

Timing used three alternating cold Chromium runs per build, local gzip HTTP/2, 390 × 844, 100 ms latency, 1.6 Mbps download, 4× CPU slowdown and third-party requests blocked. Measured time until the app rendered the main content. These are noisy lab samples, separate from field data and Core Web Vitals. The added working, diagrams and prerequisites cost about 33 kB compressed on random practice. The homepage loads none of the solution bank. Before substantially expanding it again, split the reference index from the worked steps and load those on demand. Keep accessible feedback and retry handling for slow connections.

## Verification and maintenance

- Ran `npm test`, `tsc --noEmit`, `npm run build` and `npm run test:browser` under the repository subdirectory. Chromium exercises desktop and touch layouts, keyboard operation, shared URLs, blocked storage, legacy URLs, multi-page and multi-part questions, and axe WCAG 2.0/2.1 A and AA checks in both themes. Screens checked at 320, 390, 768 and 1280 CSS pixels. Manual screen-reader and real-device testing remain useful.
- A separate 320 px production browser sweep opened all 636 IDs, checked both PDF targets, revision titles, hints, initial hidden state, answer availability, revealed answers and overflow. No discrepancies. A static scan of all 470 documents resolved 11,072 local href/src references without a missing file. Canonical URLs were unique. The directory has static content and a sitemap entry. The 40 new individual solutions follow the existing question-page indexing policy.
- Coverage uses Node's `--experimental-test-coverage` with `--test-coverage-include='src/**/*.ts'` and `--test-coverage-include='engine/**/*.ts'` over `tests/*.test.ts`. This measures loaded TypeScript modules only. UI, tooling and unloaded files are outside those percentages. Existing tests independently evaluate 24,000 generated prompts. The engine now rejects malformed or impossible daily dates, including 2100-02-29, while accepting genuine leap days.
- The static scan for unused code found no confirmed unused dependency or orphan module. DM Sans is referenced through the local font asset. Strict TypeScript checks unused locals and parameters. The engine, legacy routes and saved progress still serve compatibility and library users. Shared working and diagram rendering now live in one component.
- Board, level and theme are local preferences. GA4 still loads in the site and creator page. No new tracking was added. Review consent and data minimisation for school-age visitors before adding events. Real visitor, retention and search performance data were outside this code audit.
- Pull requests run checks only. Main deployments still require tests, build and link checks. The scheduled link workflows are separate. Recheck dates before the last listed 2027 sitting, keep provider reviews current and verify older or newly released paper pairs before enabling them. Prioritise the 444 missing explanations, further targeted hints and independent teacher calibration of grades and multi-skill tags.

See the [developer guide](development.md#random-exam-questions) for adding solutions and the two repeatable inventory commands.
