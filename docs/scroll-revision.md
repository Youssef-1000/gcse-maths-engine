# Scroll Revision

**Scroll anywhere. Know what to study next.** Students can start on a bus, check a method before an exam or look for a manageable first step when a worksheet feels overwhelming. The aim is to take a short list of things to practise back to a desk.

| Route | Purpose |
| --- | --- |
| `/scroll-revision/` | For You opens on a distance–time graph. No level, board or account is required. Share always sends this public URL. |
| `/scroll-revision/?level=set` | First visit shows all four levels. The feed menu remembers the choice on this browser. Use the arrow beside the level name to change it. |
| `/scroll-revision/?level=0` through `?level=3` | Set level limits questions by difficulty to Foundation (1–3), Foundation Plus (4–5), Higher (6–7) or Higher Plus (8–9). Each level remembers its current card and history. Select For You to return to adaptive practice. |
| `/scroll-revision/formula-recall/` | Choose Foundation or Higher. Change tier from the question card. Each has its own review history. |
| `/scroll-revision/plan/` | Reopen via My plan on the homepage. Browse topic suggestions, explore linked resources and use Print / Save PDF. Saving a file uses the device print dialog. |

Fixed levels share the For You estimate and revision plan. Selecting a feed leaves the dashboard preference unchanged. Once For You has enough evidence, the practice level follows its estimate across pages and open tabs on this browser. A saved level or an explicit choice on the homepage, quiz results or practice picker takes priority. Choose Auto in the picker or revision plan to resume updates. Reset removes the estimate and keeps manual choices. The original quiz stays at `/find-your-level/` during validation. The new feature uses GCSE content, including when a student has an iGCSE preference elsewhere. The plan names Edexcel papers explicitly, including when AQA is selected. These questions have topic matches and worked solutions in the local catalogue.

## Navigating the feed

Use the feed name at the top to switch between For You, your chosen level and Formula Recall. The same menu contains Share and Reset. The map opens the revision plan from practice. The site logo links home.

Tap the **book** on the Liquid Silk background to explore the current topic. The teaching note is available immediately. The topic guide, practice questions or lesson and related skills load on demand. These links open in another tab so the draft stays in place. **Get a hint** shows the teaching note without marking an attempt.

<img src="screenshots/visual-feed.png" width="280" alt="Full-screen distance–time graph with a book button and a preview of the next question"> <img src="screenshots/visual-explore.png" width="280" alt="Explore panel with the graph guide, practice questions and related skills">

Tap **Up next** or swipe up at the bottom to skip without viewing the solution. The preview uses the question that a skip would bring up. An answer can change that prediction. Skipping advances the question order and leaves the level estimate, answer count and topic evidence unchanged. **Show answer** shows the method and records a retrieval miss. Formula Recall also lets you reveal and rate a flashcard.

Swipe down at the top or tap Back to revisit previous questions. Skipped questions can be answered once. Completed questions are read-only. Text drafts stay in memory while you move between questions in the same feed. Current returns you to the latest question. Page Up, Page Down and the mouse wheel also work.

Long questions scroll inside `.sr-viewport`. A wheel gesture scrolls the content before moving between questions. The preview shows a swipe cue only at the bottom. On short landscape screens the graph, diagram or expression sits beside the answer controls. When the phone keyboard opens, the feed hides the mode menu, plan link and preview to make room for the answer and maths keys. Pinch zoom stays under browser control.

Both feeds share the same Liquid Silk background at every difficulty. A correct answer tints the silk green. A wrong attempt tints it red and briefly shakes the card. Reviewing an answer restores its colour without replaying the shake. On browsers with vibration support, a correct answer gives one short tap and a wrong attempt gives two. Skips, solution reveals and history navigation never vibrate. Reduced motion disables vibration and keeps the card and reflections still. The visual indicators work independently of device support.

## Evidence and recommendations

`engine/scroll/model.ts` makes decisions locally. Find the question by stable ID and seed. **Show answer** shows the method and records a miss. Invalid input can be corrected. A multiple-choice success carries 0.55 of the weight of typed success. Do not interpret a single answer as mastery.

- A bounded Elo-style update uses the residual between observed and expected success. Expectation is logistic with a scale of 3.25 difficulty steps. Gains decrease with accumulated evidence. Six separate strand ratings borrow from the global rating while evidence is sparse.
- Per-topic weighted successes and attempts decay by 0.89 on each observation. Mastery starts with one success and one miss as a prior. Confidence increases with effective sample size. Two recent misses can flag a priority. Repeated success, sufficient weight and smoothed mastery over 0.64 are needed for a strength.
- The scheduler samples a stretch roughly every six turns and easier items between probes. It promotes prerequisites after repeated difficulty, favours less recently tested strands and avoids the most recent 40 question variants when possible. Misses become due after four turns or about 43 minutes. Success intervals grow from 10 to 100 turns or from one to 16 days. Being due increases the chance of review.
- Level guidance needs at least 12 marked responses, nine weighted observations, six different topics and three strands. Boundaries of 3.65, 5.65 and 7.65 map the blended estimate to the site's practice categories. These are design choices awaiting student calibration. They cannot predict a qualification result. Ratings never appear in the UI.
- `src/RevisionPlan.tsx` orders repeated gaps, giving a weak prerequisite priority. Uncertain topics within the suggested range fill remaining places before consolidation. The plan highlights up to three topics. Each includes an earlier skill or method, Maths Genie practice or a lesson, and a numbered Edexcel question with worked solution. The selection updates as evidence changes.
- Storage key `spawnpointmaths.scroll.v1` holds the three models, current cards and answers, recent variant keys, tier, random salt and the last 100 cards for each feed. The previous format is read without its checklist. Retired questions drop out of the active card and history. Reset requires confirmation and replaces only this storage key. It contains no account details. Clearing site data removes progress. With storage blocked, progress lasts only within the loaded app. No answers or ratings are added to URLs or sent to an assessment service. Existing site analytics are unchanged. A plan printed or saved as a PDF contains private study information.

## Authoring and verification

| Strand | Families | Topics |
| --- | ---: | ---: |
| Algebra | 24 | 18 |
| Data and probability | 15 | 13 |
| Geometry | 13 | 13 |
| Graphs | 9 | 8 |
| Number | 15 | 15 |
| Proportion and measures | 13 | 9 |
| **Total** | **89** | **76** |

1. Extend `engine/scroll/bank.ts` with a stable ID, GCSE topic code, estimated demand, prompt, exact answer and short explanation. Choose plausible distractors with a single best answer. Keep work to one mental step or a short chain. Check `area()`, the prerequisite list, the Maths Genie destination and the exam catalogue. Reuse an existing generator only when the task works on a phone. The current bank includes 39 shared with Gauntlet and 50 new families.
2. Add an independent check in `tests/scroll.test.ts` using the displayed quantities. The seed sweep covers 1,024 seeds per family, 91,136 generated instances and 14,138 distinct combinations of wording, expression and diagram. Many share a method. Gauntlet also has independent generator tests.
3. For a fact use `engine/scroll/recall.ts`. F and H mark Foundation and Higher-only content. Exclude anything supplied on either reviewed tier sheet for the relevant level. Foundation has 64 prompts. Higher mixes all 90. The 26 new flashcards prompt recall before revealing the answer. “Show again soon” schedules an earlier review. “I knew it” counts as successful retrieval. Neither changes the For You estimate. Typed expressions use a bounded list of specified forms and common notation. Add equivalent forms explicitly. Order tasks should specify a starting term when necessary. Include a tap alternative to drag. Verify the sheets before changing a year or tier.
4. Run `npm test`, `npm run build` and `npm run test:browser`. The model tests include 40 simulated 100-turn sessions with four different abilities and uneven strand strengths. Use `npm run test:browser -- --grep 'Scroll Revision'` for targeted keyboard, swipe, share, storage, accessibility, tier and plan checks. Inspect a printed example as well. Simulations test behaviour under assumptions. Compare future recommendations against teacher-reviewed written work before retiring the original quiz.

## Exam evidence

We sampled June papers 1 and 2 on both tiers across three series. The focus was the decision a student could isolate from a longer question. Examples include choosing a multiplier, correcting a misconception, interpreting a gradient and deciding which class value to use. All feed text and figures are original SpawnPoint Maths materials. The following links open the boards’ source papers.

| June | Source | Foundation | Higher | Skills sampled |
| --- | --- | --- | --- | --- |
| 2023 | Pearson Edexcel | [1F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1f-que-20230520.pdf) · [2F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2f-que-20230608.pdf) | [1H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1h-que-20230520.pdf) · [2H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2h-que-20230608.pdf) | Estimation, error intervals and cumulative frequency |
| 2024 | Pearson Edexcel | [1F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1f-que-20240517.pdf) · [2F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2f-que-20240604.pdf) | [1H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1h-que-20240517.pdf) · [2H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2h-que-20240604.pdf) | Parallel gradients, grouped mean and rate of change |
| 2025 | Pearson Edexcel | [1F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1f-que-20250516.pdf) · [2F](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2f-que-20250605.pdf) | [1H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-1h-que-20250516.pdf) · [2H](https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/1ma1-2h-que-20250605.pdf) | Rounding, proportional powers and probability reasoning |
| 2023 | AQA | [1F](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2023.june.AQA-83001F-QP-JUN23_PDF/fcdbf36e862a5bace99010065418381a4c2955d0.pdf) · [2F](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2023.june.AQA-83002F-QP-JUN23_PDF/1170ee44760aa53249c184343b19e67944c49a52.pdf) | [1H](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2023.june.AQA-83001H-QP-JUN23_PDF/fc9ef8262b581fcc2228663a1afda68985a45db0.pdf) · [2H](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2023.june.AQA-83002H-QP-JUN23_PDF/d84b7dbd0b490f4c348b7cf95592c236d79cd4e0.pdf) | Common factors, gradients and overlap |
| 2024 | AQA | [1F](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2024.June.AQA-83001F-QP-JUN24_PDF/bd60c628aa17a534bae2727489938280a6c31b5b.pdf) · [2F](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2024.June.AQA-83002F-QP-JUN24_PDF/63461bda4970dae7086e06650c754cfa20e4ae17.pdf) | [1H](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2024.June.AQA-83001H-QP-JUN24_PDF/1b58e5d232e14318e35b984a2b4b2595dc4052e0.pdf) · [2H](https://www.aqa.org.uk/files/sample-papers-and-mark-schemes.2024.June.AQA-83002H-QP-JUN24_PDF/8e8aa692e965f0ef83fc92b68d04e9d106e1b9e0.pdf) | Mistake analysis, grouped estimates and factorisation |
| 2025 | AQA | [1F](https://www.aqa.org.uk/files/fHDU1dLPgDwvQhfFoL2Spm/e1b7736f029e91ae154d9a08fd85dfeed7d83e84.pdf) · [2F](https://www.aqa.org.uk/files/2vT3LmcUzNO62qpl9IkN5n/98aa5c29eb33cb6f531f21d21cb1c5d3e22e53e2.pdf) | [1H](https://www.aqa.org.uk/files/fHDU1dLPgDwvQhfFoL2X3n/ef44bde7a57ba657aa1fb1927098c8bb9a68314c.pdf) · [2H](https://www.aqa.org.uk/files/cRIpdimsSKiybuSFvPmF5G/1a0db540fc1f58053c5b625dc2c1d29d5ae58c32.pdf) | Overestimates, probability, intervals and histograms |

Formula labels refer to [AQA 2027 Foundation](https://www.aqa.org.uk/files/5930961b-6918-4dfe-b9cf-71740d1b3b0d/fabc493bf6d595e6b6e4b253dc282c23a714d69d.pdf) and [Higher](https://www.aqa.org.uk/files/3089b441-4202-4d84-b4ec-1d30e7713793/289d72256de6312191299efb73ec1331d421c5eb.pdf), and Edexcel 2026 [Foundation](https://qualifications.pearson.com/content/dam/pdf/GCSE/mathematics/2015/exam-materials/2026-exam-aid-foundation.pdf) and [Higher](https://qualifications.pearson.com/content/dam/pdf/GCSE/mathematics/2015/exam-materials/2026-exam-aid-higher.pdf). Check the next Pearson publication before updating `Sheet` in `src/ScrollRevision.tsx`. Both sheets supply trapezium area, circle area, circumference and prism volume, so Formula Recall excludes those. Students can still practise applying them in For You.
