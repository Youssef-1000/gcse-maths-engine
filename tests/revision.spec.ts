import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', (r) => r.abort())
  page.on('pageerror', (error) => { throw error })
})

const draw = './random-exam-questions/?question='
const tangent = 'june-2025-3h-22'

test('shared tangent question, progressive hints, working, Back and a close match', async ({ page }) => {
  await page.goto(draw + tangent)
  await expect(page.getByLabel('Practice grade')).toHaveValue('8')
  await expect(page.getByRole('link', { name: 'Open question' })).toHaveAttribute('href', /3h-que-.*pdf#page=21$/)
  await expect(page.getByRole('link', { name: /mark scheme/ })).toHaveAttribute('href', /3h-rms-.*pdf#page=27$/)
  await expect(page.locator('#exam-steps ol')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show hint' }).press('Enter')
  await expect(page.locator('#exam-hints p')).toHaveCount(1)
  await page.getByRole('button', { name: 'Next hint' }).press('Space')
  await expect(page.locator('#exam-hints p')).toHaveCount(2)
  await page.getByRole('button', { name: 'Show working' }).press('Enter')
  await expect(page.locator('#exam-steps ol')).toContainText('negative reciprocal')
  await expect(page.locator('.exam-answer')).toHaveCount(0)
  await page.getByRole('button', { name: 'Show final answer' }).press('Enter')
  await expect(page.locator('.exam-answer')).toContainText('(12, −8)')
  await page.getByRole('link', { name: 'Equation of a Line', exact: true }).click()
  await expect(page.locator('main#content h1')).toHaveText('Equation of a Line')
  await page.getByRole('link', { name: 'Back to question' }).click()
  await expect(page.locator('.draw-result')).toContainText('Question 22')
  await page.getByRole('button', { name: 'Show working' }).click()
  await page.getByRole('button', { name: /Try another similar/ }).click()
  await expect(page).toHaveURL(/question=june-2023-3h-23$/)
  await expect(page.locator('.draw-result')).toContainText('Estimated grade 8')
  await expect(page.locator('.draw-result')).toBeFocused()
  await expect(page.locator('#exam-steps ol')).toHaveCount(0)
  await expect(page.locator('.similar-note')).toBeVisible()
  await page.reload()
  await expect(page.locator('.draw-result')).toContainText('Question 23')
  await page.getByLabel('Practice level').selectOption('1')
  await expect(page.getByLabel('Practice grade')).toHaveValue('0')
  await expect(page.locator('.draw-result')).toContainText(/Estimated grade [45]/)
})

test('rerolls, grade changes and level changes reset help on a shared draw', async ({ page }) => {
  for (const action of ['Reroll', 'Practice grade', 'Practice level']) {
    await page.goto(draw + tangent)
    await page.getByRole('button', { name: 'Show hint' }).click()
    await page.getByRole('button', { name: 'Show working' }).click()
    await page.getByRole('button', { name: 'Show final answer' }).click()
    if (action === 'Reroll') await page.getByText('Reroll').click()
    else await page.getByLabel(action).selectOption('2')
    await expect(page).not.toHaveURL(/june-2025-3h-22/)
    await expect(page.locator('#exam-hints p, #exam-steps ol, .exam-answer')).toHaveCount(0)
    await expect(page.getByLabel('Practice grade')).toHaveValue(
      action === 'Reroll' ? '8' : action === 'Practice grade' ? '2' : '0')
  }
})

test('newly matched, multi-page, multi-part and graphical questions keep their own support', async ({ page }) => {
  await page.goto(draw + 'june-2025-1f-7')
  await expect(page.locator('.draw-result')).toContainText('Bar Charts')
  await expect(page.getByText('Show working')).toBeVisible()
  await expect(page.locator('.booklet-links a')).toHaveCount(2)
  await page.getByText('Show hint').click()
  await expect(page.locator('#exam-hints p')).toBeVisible()
  await expect(page.locator('.exam-revise a').first()).toHaveText('Bar Charts')
  await page.goto(draw + 'june-2024-3f-24')
  await expect(page.locator('.panel .pdf-note')).toContainText('continues to page 21')
  await expect(page.locator('.booklet-links a').first()).toHaveAttribute('href', /#page=20$/)
  await page.goto(draw + 'june-2025-1f-9')
  await page.getByText('Show working').click()
  await expect(page.locator('#exam-steps li')).toHaveCount(3)
  await page.getByText('Show final answer').click()
  await expect(page.locator('.exam-answer strong')).toHaveText('(a) x − 5. (b) 2x. (c) y = 3.')
  await page.goto(draw + 'june-2025-2f-28')
  await expect(page.locator('.exam-sketch')).toHaveCount(0)
  await page.getByText('Show working').click()
  await expect(page.getByRole('img', { name: /U-shaped curve/ })).toBeVisible()
})

test('directory is reachable, filterable and attributed, with direct HTTPS destinations', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Recommended websites' }).press('Enter')
  await expect(page).toHaveURL(/\/recommended-websites\/$/)
  await expect(page.locator('.directory article')).toHaveCount(7)
  const links = await page.locator('.directory article a').evaluateAll((nodes) =>
    nodes.map((a) => [a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')]))
  expect(links).toHaveLength(16)
  const homepages = await page.locator('.provider-heading a').evaluateAll(nodes => nodes.map(a => a.getAttribute('href')))
  expect(homepages).toEqual([
    'https://mathsgenie.co.uk/', 'https://corbettmaths.com/', 'https://qualifications.pearson.com/en/home.html',
    'https://www.physicsandmathstutor.com/', 'https://www.1stclassmaths.com/', 'https://www.aqa.org.uk/', 'https://www.ocr.org.uk/',
  ])
  await expect(page.locator('.provider-actions a')).toHaveCount(9)
  for (const [href, target, rel] of links) {
    expect(href).toMatch(/^https:\/\//)
    expect(target).toBe('_blank')
    expect(rel).toContain('noopener')
  }
  await page.getByLabel('I’m looking for').selectOption({ label: 'Worked solutions' })
  await expect(page.locator('.directory h2')).toHaveText(['Maths Genie', 'Physics & Maths Tutor', '1st Class Maths'])
  await page.getByLabel('I’m looking for').selectOption({ label: 'Daily practice' })
  await expect(page.locator('.directory h2')).toHaveText(['Corbettmaths'])
  await page.reload()
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', 'https://spawnpointmaths.com/recommended-websites/')
  await expect(page.locator('.directory article')).toHaveCount(7)
})

for (const theme of ['light', 'dark']) {
  test('keyboard, accessibility and layout for new content in ' + theme, async ({ page }) => {
    await page.addInitScript((theme) => localStorage.setItem('spawnpointmaths.theme', theme), theme)
    for (const path of ['./recommended-websites/', draw + 'june-2025-2f-28']) {
      await page.goto(path)
      await expect(page.locator('#content')).toBeVisible()
      if (path.startsWith(draw)) {
        await page.getByText('Show hint').press('Space')
        await page.getByText('Show working').press('Enter')
        await page.getByText('Show final answer').press('Enter')
      }
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
      const report = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
  })
}

test('working is requested on demand, retries after a failure and is reused for hints', async ({ page }) => {
  let requests = 0
  await page.route('**/assets/working-*.json', async route => {
    requests++
    if (requests === 1) await route.fulfill({ status: 503 })
    else await route.continue()
  })
  await page.goto(draw + 'june-2025-1f-7')
  await page.getByText('Show hint').press('Enter')
  await expect(page.getByText('Next hint')).toBeVisible()
  expect(requests).toBe(0)
  await page.getByText('Next hint').press('Enter')
  await expect(page.getByRole('alert')).toContainText('Couldn’t load')
  await page.getByText('Try again', { exact: true }).press('Enter')
  await expect(page.locator('#exam-hints')).toContainText('Use pence throughout')
  await expect(page.locator('.exam-sketch, .exam-answer')).toHaveCount(0)
  await page.getByText('Show working').press('Enter')
  await expect(page.getByRole('img', { name: /50p has height 8/ })).toBeVisible()
  await page.getByText('Show final answer').press('Enter')
  await expect(page.locator('.exam-answer')).toContainText('£9.60')
  expect(requests).toBe(2)
})

test('a late paper cannot reveal the old solution after a reroll', async ({ page }) => {
  const pattern = '**/assets/working-june-2025-1f-*.json'
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route(pattern, async route => {
    await gate
    await route.continue()
  })
  await page.goto(draw + 'june-2025-1f-7')
  await page.getByText('Show working').click()
  await expect(page.getByText('Loading working…')).toBeVisible()
  await page.getByText('Reroll').click()
  const response = page.waitForResponse(pattern)
  release()
  await (await response).finished()
  await expect(page.getByText('Show working')).toBeVisible()
  await expect(page.locator('#exam-steps ol, .exam-answer, .exam-sketch')).toHaveCount(0)
  await page.getByText('Show working').click()
  await expect(page.locator('#exam-steps ol')).toBeVisible()
  await expect(page.locator('#exam-steps')).not.toContainText('50p bar')
})
