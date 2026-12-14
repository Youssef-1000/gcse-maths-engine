# SpawnPoint Maths

**Don't know where to begin? It’s All Here.**

SpawnPoint Maths is a free, independent GCSE maths revision site and an open-source TypeScript question engine. Students can choose a starting level or take a short diagnostic, then go directly to a worked example, a practice set or an official exam board archive. There are no accounts, adverts, paid APIs or analytics.

## First release

- Four practice levels, from Foundation through Higher Plus. Grade ranges are approximate guides. Only Foundation and Higher are exam tiers.
- A 12-question diagnostic with skips, reviewable solutions, suggested topics and a recommendation students can override.
- Six topic families with four difficulty settings each. Try percentages, equations, ratio and proportion, area and length, probability, and averages and range.
- Daily warm-ups link directly to today’s Corbettmaths 5-a-day worksheet and solutions. **Check other days** lets students choose another date at the same level.
- Topic support with five-question drills and exam practice at every level.
- The selected level and practice totals are saved only in the current browser. Clearing site data resets them. Questions in progress and individual responses are not saved.
- Attributed links to external lessons, tools and official paper finders. The exam page identifies the codes to look for. Availability and access rules remain with each provider.

## Run locally

Use Node.js 24 (see `.nvmrc`) and npm. No API keys or backend services are needed.

```sh
npm ci
npm run dev
```

Use the address Vite prints. Choose **Find my level** to try the diagnostic, or select a level and open **Daily warm-up**. Press `/` to search topics from outside an input field.

## Check a change

```sh
npm test
npm run build
npm run test:browser
npm run check:links -- --calendar
```

The browser tests use Chromium at `/usr/bin/chromium` when available. Otherwise run `npx playwright install --with-deps chromium` first. The suite serves the production build under `/gcse-maths-engine/` on port 4173. Stop any personal preview on that port before running it. The link check needs curl and HTTPS access to the listed providers. All other tests run offline after installation.

For a manual production preview, run `npm run build` followed by `npm run preview`.

## GitHub Pages

Every push to `main`, including a merged pull request, triggers **Test and build**. The workflow publishes `dist/` only after the unit tests, production build, browser tests and external link checks pass. Pull requests and runs on other branches cannot deploy.

To redeploy manually, select **Actions → Test and build → Run workflow** and choose `main`. Automatic and manual runs on `main` share one concurrency group. An active run finishes before the next starts. If several changes arrive together, GitHub keeps the latest pending run.

Keep **Settings → Pages → Build and deployment → Source** set to **GitHub Actions** and the custom domain set to `spawnpointmaths.com`. The build includes the repository’s `CNAME`. After deployment, refresh [the equations page](https://spawnpointmaths.com/#topic/equations) and start a practice set to check navigation.

## Development

Read the [developer guide](docs/development.md), [contribution guidelines](CONTRIBUTING.md) and [roadmap](docs/roadmap.md). The original code, questions and illustrations are available under the [MIT licence](LICENSE). Third-party sites retain their own rights. Bundled icons, Preact and the locally served DM Sans font carry separate notices in the build.
