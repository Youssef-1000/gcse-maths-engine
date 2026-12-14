import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => {
    throw error
  })
  await page.goto('./')
})

test('choose any level, change it, remember skills separately and return', async ({ page }) => {
  const level = page.getByLabel('Practice level')
  for (let i = 0; i < 4; i++) {
    await page.locator('.level').nth(i).click()
    await expect(page.getByRole('heading', { name: 'What are you looking for today?' })).toBeVisible()
    await expect(level).toHaveValue(String(i))
    await page.locator('.brand').click()
  }
  await page.locator('.level').nth(3).click()
  await page.getByText('View checklist').click()
  await page.getByRole('checkbox').first().check()
  await page.reload()
  await expect(page.getByRole('checkbox').first()).toBeChecked()
  await level.selectOption('1')
  await expect(page.getByRole('checkbox').first()).not.toBeChecked()
  await level.selectOption('3')
  await page.locator('.subnav a').click()
  await expect(page.getByText(/1 of 6 skills mastered/)).toBeVisible()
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

test('custom practice with feedback and saved attempt count', async ({ page }) => {
  await page.goto('./#practice')
  await page.getByText('Clear selection').click()
  await expect(page.getByText('Start practice')).toBeDisabled()
  await page.getByText('One-step equations').click()
  await page.getByLabel('Number of questions').selectOption('1')
  await page.getByText('Start practice').click()
  const [a, b] = (await page.locator('.question').innerText()).match(/\d+/g)!.map(Number)
  await page.getByLabel('Your answer').fill('1/0')
  await page.getByText('Check answer').click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Your answer').fill(String(b - a))
  await page.getByText('Check answer').click()
  await expect(page.getByText('That’s right!')).toBeVisible()
  await page.getByText('See results').click()
  await expect(page.getByText('1 correct · 0 incorrect · 0 skipped')).toBeVisible()
  await page.getByText('Back to dashboard').click()
  await expect(page.getByText(/1 correct from 1 practice/)).toBeVisible()
  await page.getByText('Challenge yourself').click()
  await expect(page.getByText('Question 1 of 3')).toBeVisible()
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
    'practice',
    'diagnostic',
    'exam',
    'roadmap',
    'challenge',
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
