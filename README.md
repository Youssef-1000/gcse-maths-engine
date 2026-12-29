# SpawnPoint Maths

**Don't know where to begin? Start here.**

SpawnPoint Maths is a free, independent GCSE maths revision site and an open-source TypeScript question engine. Students can choose a starting level or use Scroll Revision to build a personalised study plan, then go directly to a Corbettmaths daily worksheet, a Maths Genie topic booklet or a past paper and its mark scheme. There are no accounts, adverts or paid APIs. The site loads Google Analytics 4 directly using measurement ID `G-KGPJ7SLQWF`.

## First release

- **[Scroll Revision](docs/scroll-revision.md)** at `/scroll-revision/` opens a GCSE question immediately. Swipe up or tap **Skip** to move on without revealing the answer or changing your level estimate. Swipe down to revisit a card. For You adapts across 76 topics. Formula Recall helps students remember facts missing from the reviewed sheets, with separate Foundation and Higher histories. **My plan** suggests topics with prerequisites, Maths Genie practice, Edexcel exam questions and a print / PDF option.

- **[Grade 9 Gauntlet](docs/grade-9-gauntlet.md)** at `/gauntlet/` gives everyone the same nine daily non-calculator challenges. Solve each one to unlock its successor, then review worked solutions and revisit the topics you found hard.

- **[Maths Connections](docs/maths-connections.md)** at `/connections/` gives players a daily Foundation board and a daily Higher board. Find four hidden links in 16 tiles and share the colour pattern without revealing answers.

- **[Equation Forge](docs/equation-forge.md)** at `/equation-forge/` challenges students to uncover a clue, define the unknown, build an equation and solve it. The daily puzzle rotates across 27 families. Results and streaks stay on the device.

- Four practice levels, from Foundation through Higher Plus. Grade ranges are approximate guides. Only Foundation and Higher are exam tiers.
- The [grade boundary explorer](https://spawnpointmaths.com/grade-boundaries/) checks complete sets of marks against Pearson and AQA qualification boundaries. Select a target grade to compare historical marks and percentages. Its median and range include all listed series for that tier and paper version. They are a guide for revision, not a prediction.
- Copy links to a particular topic booklet, exam question, Spicy Questions or grade comparison. Marks stay in memory and never appear in shared links.
- Choose Edexcel GCSE (default), AQA GCSE or Edexcel iGCSE Maths A. The homepage counts down to the next paper using the final UK summer and November 2027 timetables. The archive opens on your saved board. Browsing other papers leaves your preference in place unless you explicitly save a change.
- The older 12-question quiz stays available at `/find-your-level/` for existing bookmarks.
- With Edexcel iGCSE A selected, topic support and search use the 119 topics in [Maths Genie’s Edexcel iGCSE directory](https://mathsgenie.co.uk/igcse/maths/edexcel/worksheets). Open a topic for its exam booklet, solutions, prerequisites and suggested next steps.
- Try a broad search such as **3D shapes** or describe several skills together, such as **angles and probability**. Search keeps relevant matches in your chosen syllabus and grade filter.
- For GCSE, search the [Maths Genie GCSE directory](https://old.mathsgenie.co.uk/gcse.php) by topic or grade. Recommended grades appear first. Choose **Questions** or **Solutions** to open the corresponding exam booklet on Maths Genie.
- With Edexcel GCSE selected, check past series appearances next to each grade-labelled topic. Explore [how we counted](docs/development.md#past-series-appearances) 1,683 numbered questions in 11 complete Edexcel GCSE series from June 2019 to June 2025. Compare both tiers on Foundation Plus. Expand a tier in a topic to see the paper and question numbers behind each percentage.
- Each topic has a shareable page with a **Topic prerequisites** hint. Follow a link to brush up on an earlier skill, then return to the same booklet. **What to learn next** suggests two follow-up topics at the end of each page. GCSE pages include Maths Genie resources and **Edexcel past questions** below the hint. The 649 links across 134 topics open the original pages in Pearson’s full PDFs so students can see the published wording, graphs and diagrams. Each link has an expandable worked solution by SpawnPoint Maths. Page and question numbers are visible if the PDF viewer ignores the link’s page setting.
- **Random exam questions** draws from 636 questions in 30 Pearson Edexcel GCSE papers. Practise at your level or choose an estimated grade from 1 to 9. Open the paper and mark scheme at the relevant pages. Ask for a hint, revisit a prerequisite or try another question on the same topic when available. All 636 entries have [worked solutions](docs/complete-solutions.md) by SpawnPoint Maths. Reveal the method and final answer separately.
- **Recommended websites** at `/recommended-websites/` brings seven maths providers together. Select a provider’s name to visit its homepage or use the buttons to open specific resources. The link is on the homepage.
- Higher Plus pairs each numbered [Spicy Question](https://www.1stclassmaths.com/spicy-questions) with its video solution. Relevant topic pages also show these optional, exceptionally difficult challenges before **What to learn next**. The question, video and one-to-five chilli rating are all from 1st Class Maths. SpawnPoint Maths assigns the topic links.
- Daily warm-ups link directly to today’s Corbettmaths 5-a-day worksheet and solutions. **Check other days** lets students choose another date at the same level.
- **Add to Home Screen** below the four homepage levels opens the browser’s install prompt or shows instructions for Safari and Chrome. The shortcut opens the main SpawnPoint Maths site. An internet connection is still required.
- The site follows your device’s light or dark mode until you choose a theme. Use the moon or sun in the header to switch. The browser remembers your level, exam board and theme. Earlier practice totals stay in the browser. Scroll Revision saves progress and the current answer in this browser. The older quiz does not save diagnostic responses. The site does not track work on external sites.
- Browse the paper archive from newest to oldest or select a single year. Edexcel GCSE includes 15 series from June 2017 to June 2025 with summer and November filters. Filter GCSE papers by board, tier and calculator use. Open a question paper or the matching mark scheme directly. Older Edexcel papers credit Maths Genie or Physics & Maths Tutor where applicable. Official board archives remain available. Where published, worked answers appear beside the paper and credit Maths Genie for Edexcel GCSE and Physics & Maths Tutor for AQA and OCR.
- Switch to Edexcel IGCSE for Maths A papers and mark schemes from Physics & Maths Tutor. Select standard or regional papers and open matching Maths A model answers where available.

## Run locally

Use Node.js 24 (see `.nvmrc`) and npm. No API keys or backend services are needed.

```sh
npm ci
npm run dev
```

Use the address Vite prints. Choose **Start Scrolling** to try the adaptive feed, or select a level and open **Daily warm-up**. Press `/` to search topics from outside an input field.

## Check a change

```sh
npm test
npm run verify:forge
npm run build
npm run test:browser
npm run report:solutions
npm run report:resources
npm run check:links -- --calendar
```

The browser tests use Chromium at `/usr/bin/chromium` when available. Otherwise run `npx playwright install --with-deps chromium` first. The suite serves the production build under `/gcse-maths-engine/` on port 4173. Stop any personal preview on that port before running it. The link check needs curl and HTTPS access to the listed providers. Add `--booklets` after `--calendar` to check the GCSE booklet PDF headers and iGCSE booklet and solutions page titles. Run `node scripts/check-papers.ts` to verify the GCSE paper and mark scheme headers. Run `node scripts/check-answer-indexes.ts` to verify model answers, additional Edexcel GCSE archive pairs and IGCSE documents against their provider directories and PDF headers. All other tests run offline after installation.

For a manual production preview, run `npm run build` followed by `npm run preview`.

## GitHub Pages

Every push to `main`, including a merged pull request, triggers **Test and build**. The workflow publishes `dist/` only after the unit tests, production build, browser tests and external link checks pass. Pull requests and runs on other branches cannot deploy.

To redeploy manually, select **Actions → Test and build → Run workflow** and choose `main`. Automatic and manual runs on `main` share one concurrency group. An active run finishes before the next starts. If several changes arrive together, GitHub keeps the latest pending run.

Keep **Settings → Pages → Build and deployment → Source** set to **GitHub Actions** and the custom domain set to `spawnpointmaths.com`. The build includes the repository’s `CNAME`. After deployment, refresh [Topic support](https://spawnpointmaths.com/topics/), search for Surds and check both Maths Genie links.

## Development

See the [revision audit and handover](docs/revision-audit.md) for coverage, measurement details, screenshots and follow-up work. Read the [developer guide](docs/development.md), [contribution guidelines](CONTRIBUTING.md) and [roadmap](docs/roadmap.md). The original code, questions and illustrations are available under the [MIT licence](LICENSE). Third-party sites retain their own rights. Bundled icons, Preact and the locally served DM Sans font carry separate notices in the build.


## Maintaining the grade boundary explorer

The archive in `src/boundary-data.ts` contains 17 Edexcel GCSE series from June 2017, five AQA GCSE series from June 2024 and 17 Edexcel International GCSE Maths A series from June 2018, all through June 2026. Thirteen of the international series also have separate regional paper boundaries.

Check each new series against the **subject** table in the [Pearson](https://qualifications.pearson.com/en/support/support-topics/results-certification/grade-boundaries.html) or [AQA](https://www.aqa.org.uk/exams-administration/results-days/grade-boundaries) publication. Save the official PDF URL with the thresholds, newest series first. Confirm the specification, maximum mark, tier and paper codes. Record 5 through 1 for Foundation and 9 through 3 for Higher in descending order. Omit unavailable grades, the U column and notional component boundaries. For 4MA1, match both paper codes and keep R rows separate. Never substitute standard rows for missing regional results.

Check the entries against the source again before review. Run `npm test` to exercise every threshold and the mark immediately below it. Revisit the calculation in `src/boundaries.ts` before adding qualifications with different weightings or paper formats.
