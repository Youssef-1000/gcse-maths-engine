import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('./')
})

test('site title and link previews use the updated name and slogan', async ({ page }) => {
  await expect(page).toHaveTitle('SpawnPoint Maths')
  await expect(page.locator('.brand')).toHaveText('SpawnPoint Maths')
  await expect(page.locator('h1')).toContainText('It’s All Here.')
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    'content',
    'SpawnPoint Maths',
  )
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    "Don't know where to begin? It’s All Here.",
  )
  for (const selector of ['property="og:description"', 'name="twitter:description"']) {
    await expect(page.locator(`meta[${selector}]`)).toHaveAttribute('content', 'It’s All Here.')
  }
})

test('homepage resource map loads with readable resource names', async ({ page }) => {
  await expect(page.locator('.hero p')).toHaveText(
    'Discover resources at the level that suits you, so you can improve in mathematics.',
  )
  const resources = page.getByRole('list', { name: 'Revision resources' })
  await expect(resources.getByRole('listitem')).toHaveText([
    'Daily questions',
    'Topic questions',
    'Exam papers',
  ])
  await expect(page.getByText('and more…', { exact: true })).toBeVisible()
  await page.locator('.resource-map img').evaluate((img: HTMLImageElement) => img.decode())
})

test('every dashboard has three options and recommends only the daily warm-up', async ({ page }) => {
  const level = page.getByLabel('Practice level')
  await expect(page.locator('nav a')).toHaveText(['Home', 'Topics', 'Exam papers'])
  for (let i = 0; i < 4; i++) {
    await page.locator('.level').nth(i).click()
    await expect(page.getByRole('heading', { name: 'What are you looking for today?' })).toBeVisible()
    await expect(level).toHaveValue(String(i))
    await expect(page.locator('main h2')).toHaveText(['Daily warm-up', 'Topic support', 'Exam practice'])
    await expect(page.locator('nav a')).toHaveText(['Home', 'Dashboard', 'Topics', 'Exam papers'])
    const recommended = page.getByRole('link', { name: /Recommended/ })
    await expect(recommended).toBeVisible()
    await expect(recommended).toHaveAttribute('href', '#daily')
    await page.locator('.brand').click()
  }
  await page.locator('.level').nth(3).click()
  await level.selectOption('1')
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
    await expect(page.getByText('Find my level')).toBeVisible()
  }
})

test('diagnostic includes skips, explanations and an override', async ({ page }) => {
  await page.getByText('Find my level').click()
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
  await page.locator('input[type=date]').fill('2026-01-15')
  await page.getByText('Start warm-up').click()
  await expect(page.getByText('Question 1 of 5')).toBeVisible()
  await page.getByText('Show solution').click()
  await expect(page.locator('.solution')).toBeVisible()
})

test('keyboard, level help, search and independent study', async ({ page, isMobile }) => {
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to content')).toBeFocused()
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'How levels work' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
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
  await box.fill('algebra')
  await expect(page.locator('.action')).toHaveCount(1)
  await page.locator('.action').click()
  await page.getByRole('button', { name: /Factorising/ }).click()
  const first = await page.locator('.question').textContent()
  await page.getByText('New example').click()
  await expect(page.locator('.question')).not.toHaveText(first!)
  await page.getByText('Practise this skill').click()
  await expect(page.locator('.question')).toContainText('positive solution')
})

test('topic drills give feedback and offer more topics after a perfect score', async ({ page }) => {
  await page.goto('./#drill/equations')
  const answer = page.getByLabel('Your answer')
  await answer.fill('1/0')
  await page.getByText('Check answer').click()
  await expect(page.getByRole('alert')).toBeVisible()
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText('Question ' + i + ' of 5')).toBeVisible()
    const [a, b] = (await page.locator('.question').innerText()).match(/\d+/g)!.map(Number)
    await answer.fill(String(b - a))
    await page.getByText('Check answer').click()
    await expect(page.getByText('That’s right!')).toBeVisible()
    await page.getByText(i === 5 ? 'See results' : 'Next question').click()
  }
  await expect(page.getByText('5 correct · 0 incorrect · 0 skipped')).toBeVisible()
  await expect(page.getByText('Foundation total · 5 correct from 5 attempts')).toBeVisible()
  await page.getByText('Explore more topics').click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('exam filters reflect board and calculator rules', async ({ page }) => {
  await page.goto('./#exam')
  await page.getByLabel('Exam board').selectOption('OCR')
  await page.getByLabel('Exam tier').selectOption('Higher')
  await page.getByLabel('Year').selectOption('2023')
  await page.getByLabel('Paper type').selectOption('Non-calculator')
  await expect(page.locator('.archive')).toHaveCount(1)
  await expect(page.locator('.archive')).toContainText('June 2023 · Higher')
  await expect(page.locator('.archive')).toContainText('J560/05')
  await expect(page.locator('.archive')).not.toContainText('J560/04')
  await page.getByLabel('Exam board').selectOption('Pearson Edexcel')
  await expect(page.locator('.archive')).toContainText('1MA1/1H')
  await page.getByLabel('Exam board').selectOption('AQA')
  await expect(page.locator('.archive')).toContainText('8300/1H')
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
  await page.locator('.level').first().click()
  await expect(page.getByText(/Browser storage unavailable/)).toBeVisible()
  await page.getByText('Topic support').click()
  await expect(page.getByRole('searchbox')).toBeVisible()
})

test('check accessible markup and responsive layouts', async ({ page }) => {
  for (const route of [
    'home',
    'dashboard',
    'topics',
    'topic/ratio',
    'drill/equations',
    'diagnostic',
    'exam',
    'search',
    'daily',
  ]) {
    await page.goto('./#' + route)
    await expect(page.locator('h1')).toBeVisible()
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
      .soft(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), route)
      .toBe(true)
  }
})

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
  await page.getByText('Area and length').click()
  await expect(page.getByLabel('Practice level')).toHaveValue('3')
  await expect(page.locator('.question')).toContainText('similar solids')
})
