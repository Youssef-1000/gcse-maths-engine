import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  // Keep automated test visits out of the live Google Analytics property.
  await page.route('https://www.googletagmanager.com/**', (route) =>
    route.fulfill({ contentType: 'application/javascript', body: '' }),
  )
  await page.goto('./')
})

test('first visits load only the scripts for the current activity', async ({ page }) => {
  // Decoded sizes measure the code a phone must parse, independent of server compression.
  for (const [path, budget] of [
    ['', 85_000],
    ['daily-warm-up/', 105_000],
    ['scroll-revision/', 216_000],
    ['scroll-revision/formula-recall/', 216_000],
    ['scroll-revision/plan/', 232_000],
    ['equation-forge/', 155_000],
    ['gauntlet/', 185_000],
    ['connections/', 125_000],
    ['topics/', 160_000],
    ['topics/cylinders/', 220_000],
  ] as const) {
    if (path) await page.goto('./' + path)
    await expect(page.locator('main#content')).toBeVisible()
    const { bytes, scripts, hinted } = await page.evaluate(() => {
      const scripts = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter((entry) => entry.name.startsWith(document.baseURI) && entry.name.endsWith('.js'))
      return {
        bytes: scripts.reduce((total, script) => total + script.decodedBodySize, 0),
        scripts: scripts.map((entry) => entry.name).sort(),
        hinted: Array.from(document.querySelectorAll<HTMLLinkElement>('head link[rel=modulepreload]'),
          (link) => link.href).sort(),
      }
    })
    expect(bytes, path).toBeGreaterThan(0)
    expect(bytes, path).toBeLessThan(budget)
    // Each direct link should discover its dependencies in HTML, without a second round trip.
    const entry = await page.locator('script[type=module]').evaluate((tag: HTMLScriptElement) => tag.src)
    expect(scripts, path).toEqual([entry, ...hinted].sort())
  }
})

test('the GA4 tag is configured once per document and stays in place during navigation', async ({ page }) => {
  const tag = page.locator('script[src*="googletagmanager.com/"]')
  const check = async () => {
    await expect(tag).toHaveCount(1)
    await expect(page.locator('head > script:first-child[async]')).toHaveAttribute(
      'src', 'https://www.googletagmanager.com/gtag/js?id=G-KGPJ7SLQWF',
    )
    const commands = await page.evaluate(() =>
      Reflect.get(window, 'dataLayer').map((args: unknown[]) => Array.from(args)),
    )
    expect(commands).toEqual([['js', expect.any(Date)], ['config', 'G-KGPJ7SLQWF']])
  }
  await check()
  await page.locator('.level').first().click()
  await expect(page.locator('.dashboard-cards')).toBeVisible()
  await check()
  await page.goto('./topics/gradient-of-a-line/')
  await check()
  await mockPortrait(page)
  await page.goto('./youssef-bentley/')
  await check()
})

test('homepage link previews include the site artwork and current features', async ({ page }) => {
  await expect(page).toHaveTitle('SpawnPoint Maths')
  await expect(page.locator('.brand')).toHaveText('SpawnPoint Maths')
  const footer = page.getByRole('contentinfo')
  await expect(footer).toContainText('Created by Youssef Bentley')
  await expect(footer.getByRole('link', { name: 'Youssef Bentley', exact: true })).toBeVisible()
  await expect(page.locator('a[href*="youssef-bentley"]')).toHaveCount(1)
  await expect(page.locator('h1')).toContainText('Start here.')
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    'content',
    'SpawnPoint Maths',
  )
  for (const selector of ['property="og:description"', 'name="twitter:description"']) {
    await expect(page.locator(`meta[${selector}]`)).toHaveAttribute('content', /Scroll Revision.*daily maths challenges.*past papers/)
  }
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
  const image = 'https://spawnpointmaths.com/spawnpoint-maths-share.jpg'
  for (const selector of ['property="og:image"', 'name="twitter:image"']) {
    await expect(page.locator(`meta[${selector}]`)).toHaveAttribute('content', image)
  }
  // Social crawlers need the preview in the original response, before hydration.
  const html = await (await page.request.get('./')).text()
  expect(html).toContain(`property="og:image" content="${image}"`)
  expect(html).toContain(`name="twitter:image" content="${image}"`)
  const size = await page.evaluate(async () => {
    const preview = new Image()
    preview.src = './spawnpoint-maths-share.jpg'
    await preview.decode()
    return [preview.naturalWidth, preview.naturalHeight]
  })
  expect(size).toEqual([1200, 630])
})

// Keep browser checks independent of the portrait host and use the source photo's aspect ratio.
const portraitUrl =
  'https://youssefmaths.com/_next/image?url=%2F_next%2Fstatic%2Fimmutable%2Fmedia%2Fyoussef-bentley-gcse-maths-tutor.1_0h1416th-h5.jpg&w=828&q=85'
async function mockPortrait(page: Page) {
  await page.route(portraitUrl, (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1280"><rect width="960" height="1280" fill="navy"/></svg>',
    }),
  )
}

test('creator credit and search metadata are available without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL })
  try {
    await mockPortrait(page)
    await page.goto('./')
    await expect(page.getByRole('contentinfo')).toContainText('Created by Youssef Bentley')
    await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', 'Youssef Bentley')
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /Created by Youssef Bentley/,
    )
    const url = 'https://spawnpointmaths.com/'
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url)
    const data = await page.locator('script[type="application/ld+json"]').textContent()
    const site = JSON.parse(data!)
    expect(site).toMatchObject({
      '@type': 'WebSite',
      name: 'SpawnPoint Maths',
      url,
      creator: {
        '@type': 'Person',
        '@id': 'https://youssefmaths.com/#person',
        name: 'Youssef Bentley',
        url: url + 'youssef-bentley/',
      },
    })
    await page.getByRole('link', { name: 'Youssef Bentley', exact: true }).click()
    await expect(page).toHaveURL(baseURL! + 'youssef-bentley/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.creator.name)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site.creator.url)
    const profile = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(profile).toMatchObject({
      '@type': 'ProfilePage',
      url: site.creator.url,
      mainEntity: { ...site.creator, image: portraitUrl },
      isPartOf: { '@id': site['@id'], creator: { '@id': site.creator['@id'] } },
    })
    const photo = page.getByRole('img', { name: 'Youssef Bentley in his graduation gown' })
    await expect(photo).toHaveAttribute('src', portraitUrl)
    await photo.evaluate((img: HTMLImageElement) => img.decode())
    await expect(page.getByRole('link', { name: 'Youssef Maths' })).toHaveAttribute(
      'href',
      'https://youssefmaths.com/',
    )
    await page.getByRole('link', { name: 'Home', exact: true }).click()
    await expect(page).toHaveURL(baseURL!)
  } finally {
    await page.close()
  }
})

test('creator banner fills the page and keeps the whole summit in view', async ({ page }) => {
  await mockPortrait(page)
  await page.goto('./youssef-bentley/')
  const banner = page.locator('.skyline')
  await banner.evaluate((image: HTMLImageElement) => image.decode())
  for (const width of [320, 768, 1366, 2560]) {
    await page.setViewportSize({ width, height: 850 })
    const frame = await banner.evaluate((image: HTMLImageElement) => ({
      width: image.clientWidth,
      height: image.clientHeight,
      fullHeight: image.clientWidth * image.naturalHeight / image.naturalWidth,
    }))
    expect(frame.width).toBe(width)
    expect(frame.height).toBeGreaterThanOrEqual(frame.fullHeight - 1)
    const portrait = await page.locator('.portrait').boundingBox()
    const boundary = (await banner.boundingBox())!.y + frame.height
    expect(portrait!.width).toBe(portrait!.height)
    expect(portrait!.y).toBeLessThan(boundary)
    expect(portrait!.y + portrait!.height).toBeGreaterThan(boundary)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('creator page respects theme and offers a route back to revision', async ({ page }) => {
  const attempts: string[] = []
  await page.route('https://youssefmaths.com/**', (route) => {
    attempts.push(route.request().url())
    return route.abort()
  })
  await page.locator('.theme').click()
  await page.getByRole('link', { name: 'Youssef Bentley', exact: true }).click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('.portrait img')).toBeHidden()
  await expect(page.getByText('YB', { exact: true })).toBeVisible()
  const original = new URL(portraitUrl).searchParams.get('url')!
  expect(attempts).toEqual([portraitUrl, new URL(original, portraitUrl).href])
  await expect(page.locator('article h2')).toHaveText(['Why build SpawnPoint Maths?'])
  await expect(page.locator('article details')).toHaveCount(0)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await page.getByRole('link', { name: 'Back to GCSE maths revision' }).click()
  await expect(page).toHaveTitle('SpawnPoint Maths')
  await expect(page.locator('h1')).toBeVisible()
})

test('homepage resource map loads with readable resource names', async ({ page }) => {
  await expect(page.locator('#purpose-title')).toHaveText('Free GCSE maths resources, it’s all here')
  await expect(page.locator('.hero p')).toHaveText(
    'Discover the right resources for your level, so you can improve in Mathematics',
  )
  const resources = page.getByRole('list', { name: 'Revision resources' })
  await expect(resources.getByRole('listitem')).toHaveText([
    'Daily questions',
    'Topic questions',
    'Exam papers',
  ])
  await expect(page.getByText('and more…', { exact: true })).toBeVisible()
  const pin = page.locator('.resource-pin')
  await expect(pin).toBeVisible()
  await expect(pin).toHaveAttribute('aria-hidden', 'true')
  const pinBox = (await pin.boundingBox())!
  const icons = resources.locator('li svg[aria-hidden="true"]')
  await expect(icons).toHaveCount(3)
  for (const icon of await icons.all()) {
    await expect(icon).toBeVisible()
    const box = (await icon.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(pinBox.x + pinBox.width)
  }
})

test('each level keeps its sky diagram when switching from the home cards to the dashboard', async ({
  page,
}) => {
  const diagrams = [
    ['120°', 'x°'],
    ['r', 'h'],
    ['y', 'x', 'y = kx', 'y =', 'k', 'x'],
    ['O', 'A', 'B', '2a', '3b'],
  ]
  for (const [index, labels] of diagrams.entries()) {
    const card = page.locator('.level').nth(index)
    const diagram = card.locator('.sky-diagram')
    await expect(diagram).toBeVisible()
    await expect(diagram).toHaveAttribute('aria-hidden', 'true')
    await expect(diagram.locator('text')).toHaveText(labels)
    const grades = await card.locator('.grades').boundingBox()
    expect((await diagram.boundingBox())!.y).toBeGreaterThan(grades!.y + grades!.height)
  }

  await page.locator('.level').first().click()
  for (const [index, labels] of diagrams.entries()) {
    await page.getByLabel('Practice level').selectOption(String(index))
    const diagram = page.locator('.welcome .sky-diagram')
    await expect(diagram).toBeVisible()
    await expect(diagram.locator('text')).toHaveText(labels)
  }
})

test('only Higher Plus adds Spicy Questions and every level recommends the daily warm-up', async ({
  page,
}) => {
  const level = page.getByLabel('Practice level')
  await expect(page.locator('nav a')).toHaveText(['Home', 'Topics', 'Exam papers', 'Revision plan'])
  for (let i = 0; i < 4; i++) {
    await page.locator('.level').nth(i).click()
    await expect(page.getByRole('heading', { name: 'What are you looking for today?' })).toBeVisible()
    await expect(level).toHaveValue(String(i))
    await expect(page.locator('main h2')).toHaveText([
      'Daily warm-up',
      'Topic support',
      'Random exam questions',
      ...(i === 3 ? ['Spicy Questions'] : []),
      'Exam practice',
    ])
    const exam = page.locator('.dashboard-cards a[href="./past-papers/"]')
    const grid = await page.locator('.dashboard-cards').boundingBox()
    const bottom = await exam.boundingBox()
    expect(bottom!.width).toBeCloseTo(grid!.width, 0)
    expect(bottom!.y + bottom!.height).toBeCloseTo(grid!.y + grid!.height, 0)
    await expect(page.locator('nav a')).toHaveText(['Home', 'Dashboard', 'Topics', 'Exam papers', 'Revision plan'])
    const recommended = page.getByRole('link', { name: /Recommended/ })
    await expect(recommended).toBeVisible()
    await expect(recommended).toHaveAttribute('href', './daily-warm-up/')
    await page.locator('.brand').click()
  }
  await page.locator('.level').nth(3).click()
  const spicy = page.getByRole('link', { name: /Spicy Questions.*1st Class Maths/ })
  await expect(spicy).toBeVisible()
  await expect(spicy).toHaveAttribute('href', './spicy-questions/')
  await level.selectOption('1')
  await expect(spicy).toHaveCount(0)
  await page.reload()
  await expect(level).toHaveValue('1')
  await page.getByText('Exam practice').click()
  await expect(page.getByLabel('Exam tier')).toHaveValue('Foundation')
})

test('old bookmarks for retired features fall back to the homepage', async ({ page }) => {
  for (const route of ['practice', 'challenge', 'roadmap']) {
    await page.goto('./#dashboard')
    await expect(page.locator('.welcome')).toBeVisible()
    await page.goto('./#' + route)
    await expect(page.getByText('Start Scrolling')).toBeVisible()
  }
})

test('diagnostic includes skips, explanations and an override', async ({ page }) => {
  await page.goto('./find-your-level/')
  for (const answer of ['9', '15', '14', '40', '8', '45', '120', '10', '2/6', '99', '', '']) {
    if (answer) {
      await page.getByLabel('Your answer').fill(answer)
      await page.getByText('Next question').click()
    } else await page.getByRole('button', { name: 'Skip' }).click()
  }
  await expect(page.getByText('9 correct · 1 incorrect · 2 skipped')).toBeVisible()
  await expect(page.getByText('Try Higher', { exact: true })).toBeVisible()
  await page.locator('summary').nth(9).click()
  await expect(page.getByText('Answer: 27')).toBeVisible()
  await page.getByText('Start Higher').click()
  await expect(page.getByLabel('Practice level')).toHaveValue('2')
  await page.getByLabel('Practice level').selectOption('1')
  await page.getByText('Daily warm-up').click()
  await expect(page.getByRole('heading', { name: 'Corbettmaths 5-a-day' })).toBeVisible()
  await expect(page.locator('.daily-date')).toContainText('Foundation Plus')
})

test('daily warm-up links straight to today’s Corbettmaths PDFs at every level', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 14, 12))
  const files = [
    ['2021/02/Dec-Foundation-Book_Part14.pdf', '2021/02/Foundation-Ans-Dec-14.pdf'],
    ['2021/07/Dec-FP_Part14.pdf', '2016/10/dec-14-fp.pdf'],
    ['2021/08/Higher-Dec_Part14.pdf', '2021/08/Higher-Ans-Dec_Part14.pdf'],
    ['2021/08/Higher-Plus-Dec_Part14.pdf', '2021/09/Higher-Plus-Ans-Dec_Part14.pdf'],
  ]
  for (const [i, [worksheet, solutions]] of files.entries()) {
    await page.locator('.level').nth(i).click()
    await page.getByRole('link', { name: /Corbettmaths 5-a-day/ }).click()
    await expect(page.getByRole('heading', { name: '14 December' })).toBeVisible()
    await expect(page.getByText(/A great resource/)).toBeVisible()
    await expect(page.getByRole('link', { name: 'Open worksheet' })).toHaveAttribute(
      'href',
      'https://corbettmaths.com/wp-content/uploads/' + worksheet,
    )
    await expect(page.getByRole('link', { name: 'View solutions' })).toHaveAttribute(
      'href',
      'https://corbettmaths.com/wp-content/uploads/' + solutions,
    )
    await expect(page.getByRole('button', { name: 'Start warm-up' })).toHaveCount(0)
    await expect(page.locator('.quiz')).toHaveCount(0)
    await page.locator('.brand').click()
  }
})

test.describe('local daily calendar', () => {
  test.use({ timezoneId: 'Europe/London' })

  test('today changes at local midnight during British Summer Time', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-06-30T22:59:00Z') })
    await page.goto('./#daily')
    await expect(page.getByRole('heading', { name: '30 June' })).toBeVisible()
    const worksheet = page.getByRole('link', { name: 'Open worksheet' })
    const solutions = page.getByRole('link', { name: 'View solutions' })
    const juneSheet = await worksheet.getAttribute('href')
    const juneAnswers = await solutions.getAttribute('href')
    await page.clock.fastForward(61_000)
    await expect(page.getByRole('heading', { name: '1 July' })).toBeVisible()
    await expect(worksheet).not.toHaveAttribute('href', juneSheet!)
    await expect(solutions).not.toHaveAttribute('href', juneAnswers!)
  })
})

test('other days change both PDFs, keep the level and allow a return to today', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 0, 31, 12))
  await page.goto('./#daily')
  const level = page.getByLabel('Practice level')
  await level.selectOption('1')
  const choose = page.getByRole('button', { name: 'Check other days' })
  const day = page.getByRole('combobox', { name: 'Day' })
  const month = page.getByRole('combobox', { name: 'Month' })
  const worksheet = page.getByRole('link', { name: 'Open worksheet' })
  const solutions = page.getByRole('link', { name: 'View solutions' })
  await expect(day).toBeHidden()
  await choose.click()
  await month.selectOption('2')
  await expect(day).toHaveValue('29')
  await expect(worksheet).toHaveAttribute('href', /Feb-FP_Part29\.pdf$/)
  await expect(solutions).toHaveAttribute('href', /Feb-FP-Ans_29\.pdf$/)
  await month.selectOption('1')
  await day.selectOption('15')
  await expect(level).toHaveValue('1')
  await expect(worksheet).toHaveAttribute('href', /Jan-FP_Part15\.pdf$/)
  await expect(solutions).toHaveAttribute('href', /january-15th-fp\.pdf$/)
  await level.selectOption('3')
  await expect(worksheet).toHaveAttribute('href', /Higher-Plus-Jan_Part15\.pdf$/)
  await expect(solutions).toHaveAttribute('href', /Higher-Plus-Ans-Jan_Part15\.pdf$/)
  await page.getByRole('button', { name: 'Today' }).click()
  await expect(day).toHaveValue('31')
  await expect(worksheet).toHaveAttribute('href', /Higher-Plus-Jan_Part31\.pdf$/)
  await expect(solutions).toHaveAttribute('href', /Higher-Plus-Ans-Jan_Part31\.pdf$/)
  await choose.click()
  await expect(month).toBeHidden()
})

test('keyboard, level help, search and independent study', async ({ page, isMobile }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  const help = page.getByRole('button', { name: 'How levels work' })
  await expect(help).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(help).toBeFocused()
  for (const name of [
    /^Foundation Grades/,
    /^Foundation Plus Grades/,
    /^Higher Grades/,
    /^Higher Plus Grades/,
    'Start Scrolling',
    'My plan',
  ]) {
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name })).toBeFocused()
  }
  if (isMobile) {
    await page.getByLabel('Menu').click()
    await page.keyboard.press('Tab')
    await expect(page.locator('nav a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.getByLabel('Menu')).toBeFocused()
  }
  await page.keyboard.press('/')
  const box = page.getByRole('searchbox')
  await expect(box).toBeFocused()
  await box.fill('zzzz')
  await page.getByText('Show all topics').click()
  await box.fill('surds')
  const topic = page.getByRole('link', { name: /Surds/ })
  await topic.focus()
  await page.keyboard.press('Enter')
  const detail = page.locator('.topic-page')
  await expect(page).toHaveURL(/\/topics\/surds\/$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(detail.locator('h1')).toHaveText('Surds')
  await expect(detail.getByText(/Maths Genie · Grade 7/)).toBeVisible()
  await expect(detail.getByRole('link', { name: 'Questions' })).toHaveAttribute(
    'href',
    'https://old-asset.mathsgenie.co.uk/resources/7-surds.pdf',
  )
  await expect(detail.getByRole('link', { name: 'Solutions' })).toHaveAttribute(
    'href',
    'https://old-asset.mathsgenie.co.uk/resources/7-surdsans.pdf',
  )
  await page.goBack()
  await expect(box).toHaveValue('surds')
  await expect(topic).toBeFocused()
  await expect(page.getByLabel('Practice level')).toHaveValue('0')
  await topic.click()
  await expect(detail.locator('h1')).toHaveText('Surds')
})

test('prerequisite links lead back to the lesson and the filtered topic list', async ({ page }) => {
  await page.goto('./#topics')
  await page.getByLabel('Practice level').selectOption('1')
  await page.getByLabel('Filter by grade').selectOption('5')
  await page.getByRole('searchbox').fill('forming line equations')
  const row = page.getByRole('link', { name: /Equation of a Line/ })
  await expect(row).toHaveAttribute('href', './topics/equation-of-a-line/')
  await row.click()
  await expect(page).toHaveTitle(/Equation of a Line/)
  await expect(page.locator('h1')).toHaveText('Equation of a Line')
  const hint = page.getByRole('complementary', { name: 'Topic prerequisites' })
  await expect(hint).toContainText('m in y = mx + c')
  await hint.getByRole('link', { name: 'Gradient of a Line' }).click()
  await expect(page).toHaveURL(/\/topics\/gradient-of-a-line\/$/)
  await expect(page.locator('h1')).toHaveText('Gradient of a Line')
  await expect(page.getByLabel('Practice level')).toHaveValue('1')
  await page.reload()
  await page.getByRole('link', { name: 'Back to Equation of a Line' }).click()
  await expect(page.locator('h1')).toHaveText('Equation of a Line')
  await page.getByRole('link', { name: 'Back to results' }).click()
  await expect(row).toBeFocused()
  await expect(page.getByRole('searchbox')).toHaveValue('forming line equations')
  await expect(page.getByLabel('Filter by grade')).toHaveValue('5')
  await page.goto('./#topic/1.6')
  await expect(hint).toContainText('counting')
  await expect(hint.getByRole('link')).toHaveCount(0)
  await page.goto('./#topic/3.17/999')
  await expect(page.getByLabel('Booklet')).toHaveValue('0')
})

test('every level offers the full Maths Genie list with its own recommended groups first', async ({
  page,
}) => {
  await page.goto('./#topics')
  await expect(page.getByText(/has a great selection of topic questions/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Maths Genie', exact: true })).toHaveAttribute(
    'href',
    'https://old.mathsgenie.co.uk/gcse.php',
  )
  const filter = page.getByLabel('Filter by grade')
  for (const [level, recommended] of [
    ['Grade 1', 'Grade 2', 'Grade 3'],
    ['Grade 4', 'Grade 5'],
    ['Grade 6', 'Grade 7'],
    ['Grade 8/9'],
  ].entries()) {
    await page.getByLabel('Practice level').selectOption(String(level))
    await expect(page.locator('a.topic-row')).toHaveCount(134)
    const order = ['12345678', '45678123', '67812345', '87654321'][level]
    await expect(page.locator('.grade-heading h2')).toHaveText(
      [...order].map((g) => (g === '8' ? 'Grade 8/9' : 'Grade ' + g)),
    )
    await expect(page.locator('.topic-percent')).toHaveCount(level === 1 ? 268 : 134)
    await expect(page.locator('.grade-recommended')).toHaveCount(recommended.length)
    await filter.selectOption('recommended')
    await expect(page.locator('.grade-heading h2')).toHaveText(recommended)
    await filter.selectOption('all')
  }
  await filter.selectOption('5')
  await expect(page.locator('.grade-heading h2')).toHaveText(['Grade 5'])
  await page.getByRole('link', { name: /Midpoint of a Line Segment.*Lesson only/ }).click()
  await expect(page.getByRole('link', { name: 'Open lesson' })).toHaveAttribute(
    'href',
    'https://old.mathsgenie.co.uk/mid-point.php',
  )
  await expect(page.locator('.topic-page')).toContainText('Past series appearances')
  await page.getByRole('link', { name: 'Back to results' }).click()
  await expect(filter).toHaveValue('5')
  await page.getByRole('link', { name: /Grade 5 Writing a Ratio/ }).click()
  await page.getByLabel('Booklet').selectOption('1')
  await expect(page.getByRole('link', { name: 'Questions' })).toHaveAttribute(
    'href',
    /5-ratio-problems2\.pdf$/,
  )
  await expect(page.getByRole('link', { name: 'Solutions' })).toHaveAttribute(
    'href',
    /5-ratio-problems2ans\.pdf$/,
  )
  await page.getByRole('link', { name: 'Back to results' }).click()
  await expect(page.locator('.quiz, .question')).toHaveCount(0)
})

test('multi-booklet topics keep questions and answers paired and open PDFs externally', async ({
  page,
}) => {
  await page.goto('./#topics')
  await page.getByRole('searchbox').fill('reflections')
  await page.getByRole('link', { name: /Transformations/ }).click()
  await expect(page).toHaveURL(/\/topics\/transformations\/\?booklet=reflections$/)
  await page.reload()
  const picker = page.getByLabel('Booklet')
  await expect(picker).toHaveValue('1')
  for (const [i, file] of [
    'rotations',
    'reflections',
    'enlargements',
    'translations',
    'transformations',
  ].entries()) {
    await picker.selectOption(String(i))
    for (const [name, suffix] of [
      ['Questions', ''],
      ['Solutions', 'ans'],
    ]) {
      const link = page.getByRole('link', { name })
      await expect(link).toHaveAttribute(
        'href',
        `https://old-asset.mathsgenie.co.uk/resources/3-${file}${suffix}.pdf`,
      )
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', /noreferrer/)
    }
  }
  await expect(page).toHaveURL(/\/topics\/transformations\/\?booklet=mixed-transformations$/)
  await page.locator('.topic-hint a').click()
  await page.getByRole('link', { name: 'Back to Transformations' }).click()
  await expect(picker).toHaveValue('4')
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})

test('retired drill bookmarks and diagnostic review open relevant Maths Genie choices', async ({
  page,
}) => {
  await page.goto('./#drill/equations')
  await expect(page.getByRole('heading', { name: 'Solving One Step Equations' })).toBeVisible()
  await expect(page.locator('.quiz,.question')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Questions' })).toHaveAttribute(
    'href',
    /3-solving-one-step-equations\.pdf$/,
  )
  await page.getByLabel('Practice level').selectOption('3')
  await page.goto('./#diagnostic')
  await page.getByLabel('Your answer').fill('1/0')
  await page.getByText('Next question').click()
  await expect(page.getByRole('alert')).toBeVisible()
  for (let i = 0; i < 12; i++) await page.getByRole('button', { name: 'Skip' }).click()
  await page.getByRole('link', { name: /Review Percentages/ }).click()
  await expect(page.getByLabel('Practice level')).toHaveValue('3')
  await expect(page.getByRole('link', { name: 'Questions' })).toHaveAttribute(
    'href',
    /3-percentages\.pdf$/,
  )
  await expect(page.getByRole('link', { name: 'Solutions' })).toHaveAttribute(
    'href',
    /3-percentagesans\.pdf$/,
  )
  await page.getByRole('link', { name: 'All topics' }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('exam filters reflect board and calculator rules', async ({ page }) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam board').selectOption('OCR')
  await page.getByLabel('Exam tier').selectOption('Higher')
  await page.getByLabel('Year').selectOption('2023')
  await page.getByLabel('Paper type').selectOption('Non-calculator')
  await expect(page.locator('.archive')).toHaveCount(1)
  await expect(page.locator('.paper-year h2')).toHaveText('June 2023')
  await expect(page.locator('.archive')).toContainText('Higher')
  await expect(page.locator('.archive')).toContainText('J560/05')
  await expect(page.locator('.paper-link')).toHaveAttribute(
    'href',
    'https://www.ocr.org.uk/Images/705054-question-paper-paper-5.pdf',
  )
  await expect(page.locator('.scheme-link')).toHaveAttribute(
    'href',
    'https://www.ocr.org.uk/Images/705061-mark-scheme-paper-5.pdf',
  )
  await expect(page.locator('.archive')).not.toContainText('J560/04')
  await page.getByLabel('Exam board').selectOption('Pearson Edexcel')
  await page.getByLabel('Exam series').selectOption('June')
  await expect(page.locator('.archive')).toContainText('1MA1/1H')
  await page.getByLabel('Exam board').selectOption('AQA')
  await expect(page.locator('.archive')).toContainText('8300/1H')
})

test('the Edexcel shortcut and paired PDF links follow all the exam filters', async ({ page }) => {
  await page.goto('./#exam')
  await expect(page.getByText(/Not sure which exam board/)).toBeVisible()
  await expect(page.getByLabel('Exam board')).toHaveValue('Pearson Edexcel')
  await page.getByLabel('Exam board').selectOption('All boards')
  await expect(page.getByLabel('Year')).toHaveValue('All years')
  await expect(page.locator('.paper-year h2')).toHaveText([
    'June 2025',
    'November 2024',
    'June 2024',
    'November 2023',
    'June 2023',
    'November 2022',
    'June 2022',
    'November 2021',
    'November 2020',
    'November 2019',
    'June 2019',
    'November 2018',
    'June 2018',
    'November 2017',
    'June 2017',
  ])
  await expect(page.locator('.archive')).toHaveCount(27)
  await expect(page.locator('.paper-link')).toHaveCount(80)
  await expect(page.locator('.board-archive')).toHaveCount(3)
  await page.getByLabel('Year').selectOption('2025')
  await expect(page.locator('.archive')).toHaveCount(3)
  await page.getByRole('button', { name: 'start with Edexcel' }).click()
  await expect(page.getByLabel('Exam board')).toBeFocused()
  await expect(page.getByLabel('Exam board')).toHaveValue('Pearson Edexcel')
  await expect(page.locator('.archive')).toHaveCount(1)
  const paper = page.getByRole('link', { name: /^Paper 1 / })
  const scheme = page.getByRole('link', { name: /^Mark scheme for Paper 1,/ })
  await expect(paper).toHaveAttribute('href', /1ma1-1f-que-20250516\.pdf$/)
  await expect(scheme).toHaveAttribute('href', /1ma1-1f-rms-20250821\.pdf$/)
  for (const link of [paper, scheme]) {
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noreferrer/)
  }
  await page.getByLabel('Exam tier').selectOption('Higher')
  await page.getByLabel('Exam series').selectOption('June')
  await page.getByLabel('Year').selectOption('2024')
  await expect(paper).toHaveAttribute('href', /1ma1-1h-que-20240517\.pdf$/)
  await expect(scheme).toHaveAttribute('href', /1ma1-1h-rms-20240822\.pdf$/)
  await page.getByLabel('Paper type').selectOption('Calculator')
  await expect(page.locator('.paper-link')).toHaveCount(2)
  await expect(page.locator('.scheme-link')).toHaveCount(2)
  await expect(paper).toHaveCount(0)
  await page.getByLabel('Year').selectOption('2019')
  await page.getByLabel('Exam tier').selectOption('Foundation')
  await expect(page.locator('.paper-link')).toContainText(['1MA1/2F', '1MA1/3F'])
  await expect(page.locator('.paper-link').first()).toHaveAttribute('href', /1MA1_2F_que_20190607.pdf$/)
  await expect(page.locator('.scheme-link').first()).toHaveAttribute('href', /1ma1-2f-rms-20190822.pdf$/)
  await expect(page.locator('.archive')).not.toContainText('couldn’t verify both files')
})

test('November papers have matching mark schemes and optional Maths Genie answers', async ({ page }) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam series').selectOption('November')
  await expect(page.locator('.archive')).toHaveCount(8)
  await expect(page.locator('.archive h3')).toHaveText(Array(8).fill('Pearson Edexcel'))
  await page.getByLabel('Year').selectOption('2017')
  await page.getByLabel('Paper type').selectOption('Non-calculator')
  await expect(page.locator('.paper-link')).toHaveAttribute('href', /Paper-1F\/QP\/Nov%202017%20QP.pdf$/)
  await expect(page.locator('.scheme-link')).toHaveAttribute(
    'href',
    /Paper-1F\/MS\/Nov%202017%20MS.pdf$/,
  )
  await expect(page.locator('.answer-link')).toHaveAttribute('href', /1fnov2017ans.pdf$/)
  await page.getByLabel('Year').selectOption('2020')
  await expect(page.locator('.answer-link')).toHaveCount(0)
  await expect(page.locator('.paper-link')).toHaveCount(1)
  await page.getByLabel('Exam series').selectOption('June')
  await expect(page.getByLabel('Year')).toHaveValue('All years')
  await expect(page.locator('.paper-year')).toHaveCount(7)
  await page.getByLabel('Exam board').selectOption('OCR')
  await expect(page.getByLabel('Exam series')).toHaveCount(0)
  await expect(page.locator('.archive')).toHaveCount(6)
})

test('navigation works even if browser storage is blocked', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Unavailable')
      },
    }),
  )
  await page.reload()
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.locator('.level').first().click()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.getByText(/Browser storage unavailable/)).toBeVisible()
  await page.getByText('Topic support').click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`check accessible markup and responsive layouts in ${colorScheme} mode`, async ({ page }) => {
    if (colorScheme === 'dark') await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme)
    for (const route of [
      'home',
      'dashboard',
      'random',
      'spicy',
      'topics',
      'topic/ratio',
      'edexcel/4.1',
      'question/november-2024-3h-12',
      'drill/equations',
      'diagnostic',
      'boundaries',
      'exam',
      'search',
      'daily',
    ]) {
      await page.goto('./#' + route)
      await expect(page.locator('h1')).toBeVisible()
      if (route === 'dashboard') await page.getByLabel('Practice level').selectOption('3')
      if (route.startsWith('question/')) await page.getByText('Worked solution').click()
      if (route === 'daily') await page.getByRole('button', { name: 'Check other days' }).click()
      await page.evaluate(() => document.fonts.ready)
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect
        .soft(
          violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
          route,
        )
        .toEqual([])
      expect
        .soft(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          route,
        )
        .toBe(true)
    }
  })
}

test('students can skip everything, see an explanation and restart', async ({ page }) => {
  await page.goto('./#diagnostic')
  for (let i = 0; i < 12; i++) await page.getByRole('button', { name: 'Skip' }).click()
  await expect(page.getByText(/With no answers yet/)).toBeVisible()
  await expect(page.getByText('0 correct · 0 incorrect · 12 skipped')).toBeVisible()
  await page.getByText('Retake diagnostic').click()
  await expect(page.getByText('Question 1 of 12')).toBeVisible()
})

test('search can open a skill beyond the current level', async ({ page }) => {
  await page.goto('./#search')
  await page.getByRole('searchbox').fill('similar solids')
  await page.getByRole('link', { name: /Similar Shapes .Area and Volume./ }).click()
  await expect(page.getByLabel('Practice level')).toHaveValue('0')
  await expect(page.getByRole('link', { name: 'Questions' })).toHaveAttribute(
    'href',
    /6-similar-shapes2\.pdf$/,
  )
  await expect(page.getByRole('link', { name: 'Solutions' })).toHaveAttribute(
    'href',
    /similarshapes2ans\.pdf$/,
  )
})

test('worked answers display the source and follow GCSE filters', async ({ page }) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam board').selectOption('All boards')
  await expect(page.locator('.answer-link')).toHaveCount(59)
  await expect(page.getByRole('button', { name: /model answers/i })).toHaveCount(0)
  await expect(page.locator('.paper-year').first()).not.toContainText(/model answers/i)
  await page.getByLabel('Exam tier').selectOption('Higher')
  await page.getByLabel('Paper type').selectOption('Non-calculator')
  const group = (name: string) => page.locator('.archive').filter({ hasText: name })
  await page.getByLabel('Exam series').selectOption('June')
  await page.getByLabel('Year').selectOption('2024')
  await expect(page.getByLabel('Year')).toHaveValue('2024')
  const answer = group('Pearson Edexcel').locator('.answer-link')
  await expect(answer).toHaveText(/by Maths Genie/)
  await expect(answer).toHaveAttribute('href', /\/1hmay2024ans.pdf$/)
  await expect(answer).toHaveAttribute('target', '_blank')
  await expect(answer).toHaveAttribute('rel', /noreferrer/)
  await expect(group('AQA').locator('.answer-link')).toHaveText(/by Physics & Maths Tutor/)
  await expect(group('AQA').locator('.answer-link')).toHaveAttribute(
    'href',
    /AQA\/Paper-1H\/MA\/June%202024%20MA.pdf$/,
  )
  await expect(group('OCR').locator('.answer-link')).toHaveCount(0)
  await page.getByLabel('Year').selectOption('2019')
  await expect(group('OCR').locator('.answer-link')).toHaveAttribute(
    'href',
    /OCR\/Paper-5\/MA\/June%202019%20MA.pdf$/,
  )
  await expect(group('OCR').locator('.answer-link')).toHaveText(/by Physics & Maths Tutor/)
})

test('Edexcel IGCSE has separate filters, regional papers and credited model answers', async ({
  page,
}) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam board').selectOption('OCR')
  await page.getByRole('button', { name: 'Edexcel iGCSE A' }).click()
  await expect(page.getByLabel('Exam board')).toHaveCount(0)
  await expect(page.getByLabel('Year')).toHaveValue('All years')
  await expect(page.locator('.archive')).toHaveCount(6)
  await expect(page.locator('.paper-year h2')).toHaveText([
    'June 2025',
    'June 2024',
    'June 2023',
    'June 2022',
    'June 2019',
    'June 2018',
  ])
  await expect(page.locator('.archive').first()).toContainText('via Physics & Maths Tutor')
  await expect(page.locator('.answer-link')).toHaveCount(8)
  await page.getByLabel('Exam tier').selectOption('Higher')
  await page.getByLabel('Paper version').selectOption('Regional (R)')
  await page.getByLabel('Year').selectOption('2023')
  await expect(page.locator('.answer-link')).toHaveCount(2)
  const paper = page.locator('.archive li').last()
  await expect(paper).toContainText('4MA1/2HR')
  for (const [link, kind] of [
    ['paper', 'QP'],
    ['scheme', 'MS'],
    ['answer', 'MA'],
  ]) {
    await expect(paper.locator('.' + link + '-link')).toHaveAttribute(
      'href',
      `https://pmt.physicsandmathstutor.com/download/Maths/GCSE/Past-Papers/Edexcel-IGCSE-A/Paper-2H/${kind}/June%202023%20(R)%20${kind}.pdf`,
    )
  }
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await expect(page.getByLabel('Specification')).toHaveCount(0)
  await expect(page.locator('.archive h3')).toHaveText('Edexcel IGCSE Maths A')
  await page.getByRole('button', { name: 'GCSE', exact: true }).click()
  await expect(page.getByLabel('Exam board')).toHaveValue('OCR')
  await expect(page.getByLabel('Year')).toHaveValue('All years')
  await expect(page.getByLabel('Exam tier')).toHaveValue('Foundation')
  await expect(page.getByLabel('Paper version')).toHaveCount(0)
})

test('whole grade labels and tier-specific frequencies follow Maths Genie topic searches and levels', async ({
  page,
}) => {
  await page.goto('./#topics')
  await expect(page.locator('.topic-grade')).toHaveCount(134)
  await expect(page.locator('.topic-percent')).toHaveCount(134)
  expect(
    (await page.locator('.topic-grade').allTextContents()).every((value) =>
      /^Grade ([1-7]|8\/9)$/.test(value),
    ),
  ).toBe(true)
  await page.getByText('How we counted').click()
  await expect(page.locator('.appearance-note')).toContainText('11 Edexcel GCSE Maths series')
  await page.getByRole('searchbox').fill('4.1')
  const row = page.getByRole('link', { name: /Grade 4 Compound Interest/ })
  await expect(row.locator('.topic-percent')).toHaveText('64%')
  await row.click()
  const detail = page.locator('.topic-page')
  await expect(detail).toContainText('7 of 11 series')
  await detail.locator('.tier-detail summary').click()
  await expect(detail.locator('.series-links strong')).toHaveText([
    'November 2024',
    'June 2024',
    'November 2023',
    'June 2023',
    'November 2022',
    'June 2022',
    'June 2019',
  ])
  const evidence = detail.locator('.series-links').nth(1)
  await expect(evidence).toContainText('Paper 3 · Q25')
  await expect(evidence.locator('a')).toHaveCount(0)
  await expect(detail.getByRole('group', { name: 'Question source' })).toHaveCount(0)
  const panels = detail.locator('.topic-resources > section.panel')
  await expect(panels).toHaveCount(3)
  await expect(panels.locator('h2')).toHaveText([
    'Maths Genie · Grade 4',
    'Edexcel past questions',
    'Past series appearances',
  ])
  await expect(detail.locator('.booklets').getByRole('link', { name: 'Questions' })).toBeVisible()
  await expect(detail.locator('.exam-choices a').first()).toContainText('Foundation')
  await expect(detail.getByRole('link', { name: /June 2024 · Paper 3F · Q25/ })).toHaveAttribute(
    'href',
    /1ma1-3f-que-20240611\.pdf#page=21&view=Fit$/,
  )
  await page.goBack()
  await expect(page.getByRole('searchbox')).toHaveValue('4.1')
  await page.getByLabel('Practice level').selectOption('2')
  await page.getByRole('searchbox').fill('Spheres and Cones')
  await expect(page.locator('.series-tier')).toHaveText('Higher papers')
  await expect(page.locator('.topic-percent')).toHaveText('91%')
  await page.getByLabel('Practice level').selectOption('0')
  await expect(page.locator('.topic-percent')).toHaveText('9%')
})

test('Foundation Plus compares both tiers and opens a single Higher question with worked solution', async ({
  page,
}) => {
  await page.goto('./#topics')
  await page.getByLabel('Practice level').selectOption('1')
  await page.getByRole('searchbox').fill('4.1')
  const badges = page.locator('.topic-percent')
  await expect(badges).toHaveText(['F64%', 'H91%'])
  await expect(badges.first()).toHaveAccessibleName(/Foundation.*7 of 11/)
  await expect(badges.last()).toHaveAccessibleName(/Higher.*10 of 11/)
  const colors = await badges.evaluateAll((nodes) =>
    nodes.map((el) => getComputedStyle(el).backgroundColor),
  )
  expect(colors[0]).not.toBe(colors[1])
  await expect(page.locator('main')).not.toContainText('OCR')
  await page.getByRole('link', { name: /Compound Interest/ }).click()
  const detail = page.locator('.topic-page')
  await detail.locator('summary').filter({ hasText: 'Higher' }).click()
  await expect(detail.locator('details[open]')).toContainText('Paper 3 · Q12')
  const link = detail.getByRole('link', { name: /November 2024 · Paper 3H · Q12/ })
  const url = /1ma1-3h-que-20241112\.pdf#page=10&view=Fit$/
  await expect(link).toHaveAttribute('href', url)
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toContainText('Higher · Calculator · Page 10')
  const entry = detail.locator('.exam-entry').filter({ hasText: 'Paper 3H · Q12' })
  await expect(entry.locator('.exam-answer')).toBeHidden()
  await entry.getByText('Worked solution').click()
  await expect(entry.locator('.exam-answer')).toHaveText('Answer£4,775.38 and a 26% annual loss')
  await expect(detail.locator('.exam-working[open]')).toHaveCount(1)
  await expect(detail.getByRole('link', { name: 'Solutions' })).toBeVisible()
  await page.goto('./#question/november-2024-3h-12')
  await expect(page.getByRole('heading', { name: /Question 12/ })).toBeVisible()
  await expect(page.locator('.panel a')).toHaveAttribute('href', url)
  await expect(page.locator('.exam-answer')).toBeHidden()
  await page.getByText('Back to topic').click()
  await expect(page.locator('.booklets + .exam-choices')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Solutions' })).toBeVisible()
  await page.getByText('All topics').click()
  await page.getByRole('searchbox').fill('Histograms')
  await expect(badges).toHaveText(['F0%', 'H100%'])
  await page.getByLabel('Practice level').selectOption('0')
  await expect(badges).toHaveText('0%')
})

test('theme follows the device until an explicit choice is saved', async ({
  page,
}) => {
  const root = page.locator('html')
  const browserColour = page.locator('meta[name="theme-color"]')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await page.reload()
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.locator('.level').first().click()
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await page.reload()
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(browserColour).toHaveAttribute('content', '#0e141e')
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await page.reload()
  await expect(root).toHaveCSS('color-scheme', 'light')
  await expect(browserColour).toHaveAttribute('content', '#fff')
})

test('changing exam level keeps the chosen board, series, paper type and valid year', async ({
  page,
}) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam board').selectOption('Pearson Edexcel')
  await page.getByLabel('Exam series').selectOption('November')
  await page.getByLabel('Year').selectOption('2020')
  await page.getByLabel('Paper type').selectOption('Calculator')
  await page.getByLabel('Practice level').selectOption('3')
  await expect(page.getByLabel('Exam tier')).toHaveValue('Higher')
  await expect(page.getByLabel('Exam board')).toHaveValue('Pearson Edexcel')
  await expect(page.getByLabel('Exam series')).toHaveValue('November')
  await expect(page.getByLabel('Year')).toHaveValue('2020')
  await expect(page.locator('.paper-link')).toHaveCount(2)
  await page.getByLabel('Exam series').selectOption('June')
  await page.getByLabel('Exam series').selectOption('November')
  await expect(page.getByLabel('Year')).toHaveValue('All years')
})

test('topic search understands common synonyms, symbols and exact codes', async ({ page }) => {
  await page.goto('./#search')
  const field = page.getByRole('searchbox')
  for (const [query, topic] of [
    ['BODMAS', 'BIDMAS'],
    ['box and whisker', 'Box Plots'],
    ['5.1', 'Writing a Ratio'],
    ['soh cah toa', 'Trigonometry'],
  ]) {
    await field.fill(query)
    await expect(page.locator('.topic-row')).toHaveCount(1)
    await expect(page.locator('.topic-row')).toContainText(topic)
  }
  await field.fill('%')
  await expect(page.locator('.topic-row').first()).toContainText('Percentages')
  await page.getByLabel('Filter by grade').focus()
  await page.getByRole('link', { name: 'Search topics' }).click()
  await expect(field).toBeFocused()
  await field.fill('???')
  await expect(page.locator('.topic-row')).toHaveCount(0)
})

test('Higher Plus opens the 1st Class Maths directory with a video beside each question', async ({
  page,
}) => {
  await page.locator('.level').last().click()
  await page.getByRole('link', { name: /Spicy Questions/ }).click()
  await expect(page.locator('h1')).toHaveText('Spicy Questions')
  await expect(page.getByRole('link', { name: '1st Class Maths' })).toHaveAttribute(
    'href',
    'https://www.1stclassmaths.com/spicy-questions',
  )
  const rows = page.locator('.spicy-list li')
  await expect(rows).toHaveCount(50)
  await expect(rows.first().getByRole('img')).toHaveAccessibleName('2 out of 5 chillies')
  await expect(rows.last().getByRole('img')).toHaveAccessibleName('5 out of 5 chillies')
  await expect(rows.nth(4).locator('.chillies svg')).toHaveCount(1)
  await expect(rows.nth(9).locator('.chillies svg')).toHaveCount(5)
  await page.getByRole('button', { name: '41–50' }).click()
  await expect(page.getByRole('link', { name: 'Question 41 (PDF)' })).toBeFocused()
  await expect(page.getByRole('link', { name: 'Question 41 (PDF)' })).toBeInViewport()
  await expect(rows.first().getByRole('link', { name: 'Question 1 (PDF)' })).toHaveAttribute(
    'href',
    'https://www.1stclassmaths.com/_files/ugd/9f3fb0_b5a9715cf792498eb04a88bee622dc1a.pdf',
  )
  await expect(
    rows.first().getByRole('link', { name: /Video solution for question 1 / }),
  ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=aaJzCPCxoLc')
  await expect(rows.last().getByRole('link', { name: /Video solution for question 50 / })).toBeVisible()
  await expect(rows.locator('a[target="_blank"][rel="noopener noreferrer"]')).toHaveCount(100)
})

test('draw a question by level, choose a grade, reroll and switch level', async ({ page }) => {
  for (const [i, range] of ['1-3', '45', '67', '89'].entries()) {
    await page.locator('.level').nth(i).click()
    await page.getByRole('link', { name: /Random exam questions/ }).click()
    const result = page.locator('.draw-result')
    await expect(result).toContainText(new RegExp('Estimated grade [' + range + ']'))
    await page.getByLabel('Practice grade').selectOption('9')
    await expect(result).toContainText('Estimated grade 9')
    const before = await result.innerText()
    await page.getByRole('button', { name: 'Reroll' }).click()
    await expect(result).not.toHaveText(before)
    await expect(result).toContainText('Estimated grade 9')
    const note = await page.locator('.panel .pdf-note').innerText()
    const [paper, scheme, question] = note.match(/\d+/g)!
    await expect(result).toContainText('Question ' + question + ' ·')
    for (const [name, n] of [
      ['Open question', paper],
      ['View solution', scheme],
    ]) {
      const link = page.getByRole('link', { name })
      await expect(link).toHaveAttribute('target', '_blank')
      const url = new URL((await link.getAttribute('href'))!)
      expect(url.hostname).toBe('qualifications.pearson.com')
      expect(url.hash).toBe('#page=' + n)
    }
    await page.getByLabel('Practice level').selectOption(String((i + 1) % 4))
    await expect(page.getByLabel('Practice grade')).toHaveValue('0')
    await page.locator('.brand').click()
  }
})

test('shared pages, diagrams and multi-page questions open at the original Pearson page', async ({
  page,
}) => {
  await page.goto('./#question/november-2024-1f-5')
  await expect(page.locator('main')).not.toContainText('500 + 145 = ?')
  await expect(page.locator('.exam-entry a')).toHaveAttribute(
    'href',
    /1ma1-1f-que-20241107\.pdf#page=2&view=Fit$/,
  )
  await page.locator('.exam-working summary').press('Enter')
  await expect(page.locator('.exam-answer strong')).toHaveText('645')
  await page.goto('./#question/june-2024-3f-24')
  await expect(page.locator('.exam-entry a')).toContainText('Pages 20–21')
  await expect(page.locator('.exam-entry a')).toHaveAttribute('href', /\.pdf#page=20&view=Fit$/)
  await page.goto('./#question/june-2025-2f-28')
  await expect(page.locator('.exam-entry a')).toHaveAttribute(
    'href',
    /1ma1-2f-que-20250605\.pdf#page=21&view=Fit$/,
  )
  const graph = page.getByRole('img', { name: /U-shaped curve/ })
  await expect(graph).toBeHidden()
  await page.locator('.exam-working summary').press('Enter')
  await expect(graph).toBeVisible()
  await expect(graph).toHaveCSS('transform', 'none')
  await expect(graph.locator('text').first()).toHaveCSS('text-anchor', 'middle')
  await expect(page.locator('.exam-answer strong')).toHaveCount(1)
  await expect(page.locator('.exam-answer')).toContainText('vertex (0, 2)')
  await page.goto('./#question/invalid')
  await expect(page.getByText('Question unavailable')).toBeVisible()
  await page.getByText('Find another topic').click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('clean topic pages can be read without JavaScript and navigated from old bookmarks', async ({
  page, browser, baseURL,
}) => {
  const path = 'topics/gradient-of-a-line/'
  const plain = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    const response = await plain.goto('./' + path)
    expect(response?.status()).toBe(200)
    await expect(plain.locator('h1')).toHaveText('Gradient of a Line')
    await expect(plain.locator('.topic-hint')).toContainText('change in y')
    const data = JSON.parse((await plain.locator('#learning-resource').textContent())!)
    expect(data).toMatchObject({ '@type': 'LearningResource', url: 'https://spawnpointmaths.com/' + path })
    await expect(plain.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://spawnpointmaths.com/' + path)
    await plain.locator('.next-steps a').first().click()
    await expect(plain.locator('h1')).toHaveText('Equation of a Line')
    await expect(plain.locator('meta[property="og:url"]')).toHaveAttribute(
      'content', 'https://spawnpointmaths.com/topics/equation-of-a-line/',
    )
    const sitemap = await plain.request.get('./sitemap.xml')
    const xml = await sitemap.text()
    expect(xml.match(/<loc>https:\/\/spawnpointmaths\.com\/topics\/[^/]+\/<\/loc>/g)).toHaveLength(134)
    expect(xml).not.toContain('#')
  } finally {
    await plain.close()
  }
  await page.goto('./#topic/5.14')
  await expect(page).toHaveURL(baseURL + path)
  const steps = page.getByRole('region', { name: 'What to learn next' })
  await expect(steps.locator('strong')).toHaveText(['Equation of a Line', 'Parallel and Perpendicular Lines'])
  await steps.getByRole('link', { name: /Beyond/ }).click()
  await expect(page).toHaveURL(baseURL + 'topics/parallel-and-perpendicular-lines/')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href', 'https://spawnpointmaths.com/topics/parallel-and-perpendicular-lines/',
  )
  await page.reload()
  await page.getByRole('link', { name: 'Back to Gradient of a Line' }).click()
  await expect(page).toHaveURL(baseURL + path)
  await page.getByRole('link', { name: 'Dashboard' }).last().click()
  await expect(page).toHaveURL(baseURL + 'dashboard/')
  await expect(page.locator('#learning-resource')).toHaveCount(0)
  await page.locator('.dashboard-cards .warmup').click()
  await expect(page).toHaveURL(baseURL + 'daily-warm-up/')
})

test('matched topics offer optional 1st Class Maths challenges just before next steps', async ({ page }) => {
  await page.goto('./topics/averages-from-frequency-tables/')
  const section = page.getByRole('region', { name: 'Spicy Questions' })
  await expect(section).toContainText('Incredibly difficult')
  await expect(section.getByRole('link', { name: '1st Class Maths' })).toHaveAttribute(
    'href', 'https://www.1stclassmaths.com/spicy-questions',
  )
  await expect(page.locator('.topic-resources + .topic-spicy + .next-steps')).toBeVisible()
  const row = section.locator('li').filter({ has: page.locator('#spicy-9') })
  await expect(row.getByRole('img')).toHaveAccessibleName('2 out of 5 chillies')
  await expect(row.getByRole('link', { name: 'Question 9 (PDF)' })).toHaveAttribute(
    'href', 'https://www.1stclassmaths.com/_files/ugd/9f3fb0_96c8a1854a1847cbb1be8a3817743e31.pdf',
  )
  await expect(row.getByRole('link', { name: /Video solution/ })).toHaveAttribute(
    'href', 'https://www.youtube.com/watch?v=LO4MULTQmoo',
  )
  await page.getByLabel('Practice level').selectOption('3')
  await expect(section).toBeVisible()
  await page.goto('./topics/place-value/')
  await expect(page.locator('h1')).toHaveText('Place Value')
  await expect(section).toHaveCount(0)
})

test('saved exam board controls the countdown, archive and all topic views', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-05-13T12:00:00Z'))
  await page.reload()
  const board = page.getByRole('combobox', { name: 'Exam board', exact: true })
  const countdown = page.locator('.countdown')
  await expect(board).toHaveValue('edexcel')
  await expect(countdown).toContainText('1 day until Paper 1')
  await expect(countdown.locator('li')).toHaveCount(3)
  await board.selectOption('aqa')
  await expect(countdown).toContainText('8300')
  await expect(countdown.locator('.exam-source a')).toHaveAttribute('href', /^https:\/\/www.aqa.org.uk\//)
  await countdown.getByText('Practise past papers').click()
  await expect(board).toHaveValue('AQA')
  await expect(page.locator('.archive').first()).toContainText('8300/1F')
  await board.selectOption('OCR')
  await page.goto('./topics/')
  await expect(board).toHaveValue('aqa')
  const stats = page.locator('.topic-percent, .appearance-note, .series-tier, .series-detail')
  await expect(stats).toHaveCount(0)
  await page.getByRole('searchbox').fill('4.1')
  await page.locator('.topic-row').first().click()
  await expect(page.locator('.topic-page')).toContainText('Compound Interest')
  await expect(stats).toHaveCount(0)
  await board.selectOption('edexcel')
  await expect(page.locator('.series-detail')).toBeVisible()
  await board.selectOption('igcse')
  await page.reload()
  await expect(board).toHaveValue('igcse')
  await expect(stats).toHaveCount(0)
  await page.goto('./search/')
  await expect(page.locator('.topic-row').first()).toBeVisible()
  await expect(stats).toHaveCount(0)
  await page.locator('.brand').click()
  await expect(countdown.locator('li')).toHaveCount(2)
  await expect(page.getByLabel('iGCSE specification')).toHaveCount(0)
  await expect(countdown).toContainText('4MA1')
  await expect(countdown).toContainText('1 day until Paper 1')
  await page.locator('.level').nth(2).click()
  await expect(page.locator('.dashboard-cards')).toContainText('Edexcel iGCSE A papers')
  await page.getByText('Exam practice').click()
  await expect(page.locator('.archive').first()).toContainText('4MA1/1H')
  await page.getByRole('button', { name: 'GCSE', exact: true }).click()
  await page.getByRole('button', { name: /Use Edexcel GCSE/ }).click()
  await page.goto('./topics/')
  await expect(board).toHaveValue('edexcel')
  await expect(page.getByLabel('Practice level')).toHaveValue('2')
  await expect(page.locator('.topic-percent').first()).toBeVisible()
})

test('existing level and counters survive missing or invalid board choices', async ({ page }) => {
  for (const board of [undefined, 'unexpected', 'constructor']) {
    await page.evaluate((board) => {
      localStorage.setItem('spawnpointmaths.v1', JSON.stringify({
        level: 3, board, progress: Array(4).fill({ attempted: 6, correct: 2 }),
      }))
    }, board)
    await page.goto('./dashboard/')
    await expect(page.getByLabel('Practice level')).toHaveValue('3')
    await expect(page.getByLabel('Exam board')).toHaveValue('edexcel')
    await page.getByLabel('Exam board').selectOption('aqa')
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('spawnpointmaths.v1')!).progress[0]))
      .toEqual({ attempted: 6, correct: 2 })
  }
})

test('iGCSE Maths A uses its own Maths Genie topics, booklets, links and grade groups', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('spawnpointmaths.v1', JSON.stringify({
    board: 'igcse', course: 'retired', level: 3, progress: Array(4).fill({ attempted: 5, correct: 3 }),
  })))
  await page.goto('./topics/')
  const board = page.getByLabel('Exam board')
  await expect(board).toHaveValue('igcse')
  await expect(page.locator('.topic-row')).toHaveCount(119)
  await expect(page.locator('.grade-heading h2').first()).toHaveText('Grade 8/9')
  await expect(page.locator('.topic-library .provider-credit')).toHaveAttribute(
    'href', 'https://mathsgenie.co.uk/igcse/maths/edexcel/worksheets',
  )
  await expect(page.locator('.topic-percent')).toHaveCount(0)
  await page.getByRole('searchbox').fill('calculus')
  await page.locator('.topic-row').click()
  await expect(page).toHaveURL(/\/topics\/igcse\/differentiation\/$/)
  await expect(page.locator('h1')).toHaveText('Differentiation')
  const base = 'https://mathsgenie.co.uk/igcse/maths/edexcel/grade-8-9-8-8-differentiation/'
  await expect(page.locator('.booklet-links a').first()).toHaveAttribute('href', base + 'booklet')
  await expect(page.locator('.booklet-links a').last()).toHaveAttribute('href', base + 'solutions')
  await expect(page.locator('.series-detail, .exam-choices')).toHaveCount(0)
  await page.reload()
  await page.locator('.topic-hint').getByText('Gradient of a Line').click()
  await expect(page.locator('.booklets h2')).toContainText('Grade 6')
  await page.locator('.next-steps a').first().click()
  await expect(page).toHaveURL(/\/topics\/igcse\/equation-of-a-line\/$/)
  await board.selectOption('edexcel')
  await expect(page).toHaveURL(/\/topics\/equation-of-a-line\/$/)
  await expect(page.locator('.booklets h2')).toContainText('Grade 5')
  await expect(page.locator('.series-detail')).toBeVisible()
  await page.goto('./search/')
  await board.selectOption('igcse')
  await page.getByRole('searchbox').fill('magnitude')
  await expect(page.locator('.topic-row')).toContainText('The Magnitude of a Vector')
  await page.locator('.topic-row').click()
  await board.selectOption('aqa')
  await expect(page.locator('.topic-row')).toHaveCount(134)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('spawnpointmaths.v1')!))).not.toHaveProperty('course')
})

test('everyday descriptions open the official topic and relevant booklet across boards', async ({ page }) => {
  const board = page.getByLabel('Exam board')
  const options = ['Edexcel GCSE', 'AQA GCSE', 'Edexcel iGCSE A']
  await expect(board.locator('option')).toHaveText(options)
  await board.selectOption('aqa')
  await page.locator('.level').last().click()
  await expect(board.locator('option')).toHaveText(options)
  await page.getByText('Topic support').click()
  const field = page.getByRole('searchbox')
  await field.fill('How do I flip a shape?')
  const first = page.locator('.topic-row').first()
  await expect(first.locator('.topic-name')).toHaveText('Transformations')
  await first.click()
  await expect(page.getByLabel('Booklet')).toHaveValue('1')
  await page.goBack()
  await expect(field).toHaveValue('How do I flip a shape?')
  await field.fill('how steep is a line')
  await expect(first).toContainText('Grade 5')
  await expect(first).toContainText('Gradient of a Line')
  await board.selectOption('igcse')
  await expect(first).toContainText('Grade 6')
  await expect(first).toHaveAttribute('href', './topics/igcse/gradient-of-a-line/')
  await page.goto('./search/')
  await field.fill('gradient of a curve')
  await expect(first).toContainText('Differentiation')
  await expect(page.locator('.topic-percent')).toHaveCount(0)
  await field.fill('pythagorus')
  await expect(first.locator('.topic-name')).toHaveText('Pythagoras')
})

async function copiedPath(page: Page) {
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (value: string) => document.body.dataset.copied = value },
    })
  })
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByText('Copied!')).toBeVisible()
  const link = new URL((await page.locator('body').getAttribute('data-copied'))!)
  expect(link.origin).toBe('https://spawnpointmaths.com')
  return '.' + link.pathname + link.search
}

test('grade explorer checks whole sets and shares only the selected boundaries', async ({ page }) => {
  await page.locator('.countdown').getByText('Grade boundary explorer').click()
  const select = (name: string) => page.getByRole('combobox', { name, exact: true })
  const paper = (i: number) => page.getByLabel('Paper ' + i, { exact: true })
  const feedback = page.locator('#mark-feedback')
  await select('Tier').selectOption('Higher')
  await select('Exam series').selectOption('June 2026')
  await paper(3).fill('42')
  await expect(feedback).toContainText('when all marks are in')
  await paper(1).fill('81')
  await expect(feedback).toContainText('whole numbers')
  await paper(1).fill('50')
  await paper(2).fill('53')
  await expect(feedback).toContainText('1 more mark for grade 7')
  await expect(page.locator('tr.achieved th')).toHaveText('6')
  await select('Exam board').selectOption('aqa')
  await expect(paper(3)).toHaveValue('')
  await expect(page.locator('.boundary-history li')).toHaveCount(5)
  await select('Exam board').selectOption('igcse')
  await select('Paper version').selectOption('regional')
  await expect(paper(3)).toHaveCount(0)
  await select('Target grade').selectOption('9')
  await paper(1).fill('85')
  await paper(2).fill('85')
  await expect(feedback).toContainText('1 more mark for grade 9')
  const path = await copiedPath(page)
  expect(path).toBe('./grade-boundaries/?board=igcse&tier=Higher&series=June+2026&grade=9&variant=regional')
  await page.goto(path)
  await expect(paper(1)).toHaveValue('')
  await expect(select('Paper version')).toHaveValue('regional')
  await expect(select('Target grade')).toHaveValue('9')
  await page.getByRole('button', { name: /June 2025/ }).click()
  await expect(select('Exam series')).toHaveValue('June 2025')
  await expect(page.locator('tbody tr').first()).toContainText('167')
})

test('copy link reopens the exact rerolled question and falls back to manual copy for a booklet', async ({ page }) => {
  await page.goto('./random-exam-questions/')
  await page.getByRole('button', { name: 'Reroll' }).click()
  const result = page.locator('.draw-result')
  const text = await result.textContent()
  await page.goto(await copiedPath(page))
  await expect(result).toHaveText(text!)
  await page.goto('./topics/transformations/')
  await page.getByLabel('Booklet').selectOption('1')
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByLabel('Copy this link manually')).toHaveValue(
    'https://spawnpointmaths.com/topics/transformations/' + new URL(page.url()).search,
  )
})

test('broad and mixed searches work in both search views and respect the active syllabus', async ({ page }) => {
  await page.goto('./search/')
  const query = page.getByRole('searchbox')
  const topic = (title: string) => page.locator('a.topic-row').filter({ hasText: title })
  await query.fill('3D shapes')
  await expect(topic('Volume of a Prism')).toBeVisible()
  await expect(topic('Cylinders')).toBeVisible()
  await expect(topic('Plans and Elevations')).toBeVisible()
  await page.getByRole('combobox', { name: 'Exam board' }).selectOption('igcse')
  await expect(topic('Plans and Elevations')).toHaveCount(0)
  await topic('Cylinders').click()
  await expect(page).toHaveURL(/topics\/igcse\/cylinders\/$/)
  await page.goto('./topics/')
  await query.fill('how do i find the volume of a prism and a cylinder')
  await expect(topic('Volume of a Prism')).toBeVisible()
  await expect(topic('Cylinders')).toBeVisible()
})

test('calendar follows the highlighted paper through UK midnight, board changes and resits', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-05-14T22:59:00Z'))
  await page.reload()
  const date = page.locator('.exam-date text')
  const current = page.locator('.countdown li[aria-current] time')
  const advance = async (instant: string) => {
    await page.clock.setFixedTime(new Date(instant))
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  }
  await expect(date).toHaveText(['MAY', '14'])
  await expect(page.locator('.next-exam')).toContainText('Paper 1 today')
  await advance('2027-05-14T23:00:00Z')
  await expect(date).toHaveText(['MAY', '27'])
  await expect(current).toHaveAttribute('datetime', '2027-05-27')
  await advance('2027-05-28T12:00:00Z')
  await expect(date).toHaveText(['JUN', '14'])
  await expect(current).toHaveAttribute('datetime', '2027-06-14')
  await page.getByRole('combobox', { name: 'Exam board' }).selectOption('igcse')
  await expect(date).toHaveText(['NOV', '3'])
  await expect(current).toHaveAttribute('datetime', '2027-11-03')
  await advance('2027-11-06T12:00:00Z')
  await expect(page.locator('.exam-date')).toHaveCount(0)
  await expect(page.locator('.countdown')).toContainText('next confirmed dates')
})
