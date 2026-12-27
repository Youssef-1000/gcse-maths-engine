# Edexcel worked solutions

The random practice pool at `11b9cdb` contained 636 question references and 192 local worked solutions. This review supplied the other 444. All 636 now have working, with 13 further entries from older series available through topic pages. In total, 134 GCSE topics have 649 linked entries.

| Pearson 1MA1 series | Foundation added | Higher added | Total added |
| --- | ---: | ---: | ---: |
| June 2025 | 18 | 13 | 31 |
| November 2024 | 65 | 30 | 95 |
| June 2024 | 63 | 31 | 94 |
| November 2023 | 68 | 37 | 105 |
| June 2023 | 77 | 42 | 119 |
| **Total** | **291** | **153** | **444** |

These counts refer to entries in the selected pool. Some exam questions fall outside it. One calculator problem already has two public references, November 2024 3F Q23 and 3H Q7. Keep both links working. A draw across tiers counts them as the same task to prevent repetition.

## Evidence and limits

- The evidence for this batch is the 30 original Pearson papers and their 30 mark schemes, linked by `src/edexcel.ts` and `src/exam-references.ts`. Check the printed question number and every part, including continuation pages. PDF page numbers count the cover. Twenty of the new entries span two pages.
- The review used the paper and marking guidance together. Page images resolved notation, scale and diagram details lost in text extraction. A separate local PDF check found each question number on its opening page and the specified scheme page, and the question total on its closing page. No exam files or extracts are distributed.
- Each new entry includes an original hint, at least two steps and a final answer. There are 47 new SVG illustrations. They illustrate methods and results. Use the original Pearson sheet at actual size for ruler, compass and protractor work.
- A graph reading, valid example or construction represents one acceptable response. Allow for the intervals, equivalent forms and required marks on the actual scheme. Calculator examples use ten significant digits where the display is requested. Model-specific displays can differ.
- These are SpawnPoint Maths explanations. An independent teacher has yet to sign them off. The answer checks guard the reviewed results and selected recalculations. They cannot establish that every line of a free-text proof is valid. The estimated practice grades remain editorial.

## Review and maintenance

1. Run `npm run report:solutions`. Conflicting IDs, pages, topics or paper references must be resolved. Use `npm run --silent report:solutions -- --csv` for any gaps. It gives a header alone when coverage is complete.
2. Enter each new explanation in its series module in `src/workings/` using the tuple in `types.ts`. Register the series in `src/topic-exercises.ts`. Store the primary topic, starting page and optional last page independently from the draw references. Use the actual paper and scheme for both.
3. For diagrams, use mathematical coordinates in `plots.ts`, class edges and densities in `charts.ts` or a labelled SVG in `ExamDiagram.tsx`. Keep scales equal for transformations and circles. Supply text equivalents and check labels at phone width in both themes.
4. Test results against independent answer keys. The batch in `tests/series-answers.test.ts` checks significant results in part order and adds calculations, substitution, enumeration, coordinate and histogram checks. Give future batches their own keys and coverage assertions.
5. Run `npm test`, `npm run build` and `npm run test:browser`. Test a shared URL such as `/random-exam-questions/?question=june-2025-3h-18` and the matching topic page. Try the second hint, reveal the method and answer, then reroll. Check `/past-papers/edexcel/june-2025-3h-18/` with JavaScript disabled.

## Delivery on GitHub Pages

The development server, tests and static HTML generator use the full catalogue. The production client build replaces `src/exercise-catalogue.ts` with a compact index via `scripts/working-assets.ts`. It emits 38 content-addressed JSON files, one per paper including the older topic links. The largest is under 8 kB. Use the document base so repository subpaths work. Deploy the complete build together.

The first skill reminder is local. Requesting the specific hint or opening working fetches that paper once. `use-working.tsx` shares requests, discards late results after navigation and provides a retry for failed loads. Direct static pages include the working inside closed details for readers without JavaScript. Keep the question and mark scheme links available if a request fails.
