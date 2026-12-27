import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { empty, observe } from '../engine/scroll/model.ts'
import { storageKey, type Book } from '../src/scroll/store.ts'
const pageURL = './scroll-revision/'
const book = (): Book => ({
  salt: 47,
  feed: { model: empty() },
  Higher: { model: empty() },
  Foundation: { model: empty() },
  tasks: {},
})
async function seed(page: Page, b: Book) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [storageKey, JSON.stringify(b)])
}
const read = (page: Page): Promise<Book> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), storageKey)
const btn = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (e) => {
    throw e
  })
  await page.route('https://www.googletagmanager.com/**', (r) => r.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
})
test('Scroll Revision starts without setup, saves feedback, shares a clean link and resumes', async ({
  page,
}) => {
  await seed(page, book())
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
    Object.defineProperty(navigator, 'share', { value: undefined })
  })
  await expect(page.getByText('Find my level')).toHaveCount(0)
  expect(
    await page
      .locator('.sr-invite')
      .evaluate((el) => !!el.nextElementSibling?.classList.contains('home')),
  ).toBe(true)
  await page.getByText('Start Scrolling').click()
  await expect(page.locator('.sr-plot')).toBeVisible()
  await expect(page.locator('.sr-app')).not.toContainText(/grade|streak|rating/i)
  await accessible(page)
  await page.locator('.sr-options button').first().press('Enter')
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  await page.reload()
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  await btn(page, 'Share Scroll Revision').click()
  await btn(page, 'Copy link').click()
  await expect(page.getByLabel('Copy this link manually')).toHaveValue(
    'https://spawnpointmaths.com/scroll-revision/',
  )
  await page.keyboard.press('Escape')
  await btn(page, 'Next question').click()
  await page.locator('.sr-show').click()
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp-level')).toContainText('Still exploring')
  await expect(page.locator('.rp')).toContainText('No repeated gaps')
  await page.getByText('Back to For You').click()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await btn(page, 'Next question').click()
  await btn(page, 'Skip').click()
  expect((await read(page)).feed.model.count).toBe(2)
})
test('Scroll Revision evidence, exam links, PDF layout and completed tasks', async ({ page }) => {
  const b = book()
  for (const [i, id] of [
    'equal',
    'g3-brackets',
    'g4-both-sides',
    'g2-one-step',
    'discount',
    'g3-sale-price',
    'g2-marbles',
    'g1-rounding',
    'g3-unlike',
    'g5-trig',
    'g4-tent',
    'g1-clock',
    'g2-percent',
    'g5-sale',
    'g3-substitution',
  ].entries()) {
    b.feed.model = observe(
      b.feed.model,
      'feed',
      { id, seed: i },
      !['discount', 'g3-sale-price'].includes(id),
      0,
    )
  }
  await seed(page, b)
  await page.goto(pageURL + 'plan/')
  await expect(page.locator('.rp-level')).not.toContainText('Still exploring')
  await expect(page.locator('article').first()).toContainText('Percentage Change')
  await expect(page.locator('.rp-tags')).not.toHaveCount(0)
  await expect(
    page.locator('article').first().getByText('Try three Maths Genie questions'),
  ).toHaveAttribute('href', /^https:.*mathsgenie/)
  const link = page
    .locator('article')
    .first()
    .getByRole('link', { name: /Edexcel/ })
  await expect(link).toHaveAttribute('href', /past-papers\/edexcel\//)
  await page.getByRole('checkbox').first().check()
  await page.reload()
  await expect(page.getByRole('checkbox').first()).toBeChecked()
  await accessible(page)
  const more = page.locator('.rp-more')
  await expect(page.locator('#other-topics')).toBeHidden()
  await more.click()
  await expect(page.locator('#other-topics')).toBeVisible()
  await more.click()
  await page.emulateMedia({ media: 'print' })
  await expect(more).toBeHidden()
  await expect(page.locator('#other-topics')).toBeVisible()
  await expect(page.locator('.rp-menu')).toBeHidden()
  await expect(page.locator('.rp-print').first()).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  await page.goto((await link.getAttribute('href'))!)
  await expect(page.getByText('Worked solution', { exact: false }).first()).toBeVisible()
})
test('Scroll Revision recall tier, formula input, memory, component ordering and theme', async ({
  page,
}) => {
  const b = book()
  b.Foundation.current = { id: 'disc', seed: 1 }
  b.Higher.current = { id: 'circle-eq', seed: 1 }
  await seed(page, b)
  await page.evaluate(() => localStorage.setItem('spawnpointmaths.theme', 'dark'))
  await page.goto(pageURL + 'formula-recall/')
  await page.locator('.sr-pick button').first().click()
  await page.getByLabel('Your answer').fill('pi*r^2')
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  await expect(page.locator('.sr-sheet')).toContainText('Edexcel 2026')
  await btn(page, 'Foundation').click()
  await page.locator('.sr-pick button').last().click()
  await accessible(page)
  for (const s of ['x²', '+', 'y²', '=', 'r²']) await btn(page, s).click()
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  const saved = await read(page)
  expect(saved.feed.model.count).toBe(0)
  expect(saved.Higher.model.count).toBe(1)
  expect(saved.Foundation.model.count).toBe(1)
  saved.Foundation.current = { id: 'area', seed: 1 }
  delete saved.Foundation.result
  saved.tier = 'Foundation'
  await seed(page, saved)
  await page.reload()
  await btn(page, 'Hide diagram and try').click()
  await expect(page.locator('.g-diagram')).toHaveCount(0)
  await page.locator('.sr-options button').first().click()
  await expect(page.locator('.g-diagram')).toBeVisible()
})
test('Scroll Revision works without storage and supports an upward swipe', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('unavailable')
      },
    }),
  )
  await page.goto(pageURL)
  await expect(page.getByText(/Storage unavailable/)).toBeVisible()
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.locator('.sr-window').evaluate((el) => {
    const point = (y: number) => new Touch({ identifier: 1, target: el, clientX: 122, clientY: y })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [point(448)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(174)], bubbles: true }))
  })
  await expect(page.locator('.sr-window h2')).not.toContainText('stationary')
  await page.locator('.sr-show').click()
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp')).toContainText('1 answer in For You')
})

test('Scroll Revision native sharing keeps answers private, and one stretch miss does not take over a plan', async ({
  page,
}) => {
  const b = book()
  for (const [i, id] of [
    'journey',
    'g2-marbles',
    'g1-rounding',
    'g3-substitution',
    'g1-ribbon',
    'g2-one-step',
    'g3-unlike',
    'discount',
    'g2-percent',
    'g1-clock',
    'g5-trig',
    'g4-tent',
    'g8-minimum',
  ].entries()) {
    b.feed.model = observe(b.feed.model, 'feed', { id, seed: i }, i < 4, 0)
  }
  await seed(page, b)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: async (data: ShareData) => {
        sessionStorage.setItem('invitation', JSON.stringify(data))
      },
    })
  })
  await page.goto(pageURL)
  await btn(page, 'Share Scroll Revision').click()
  await btn(page, 'Share invitation').click()
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('invitation')!))).toEqual({
    title: 'Scroll Revision',
    text: 'Try a few GCSE maths questions with me on SpawnPoint Maths.',
    url: 'https://spawnpointmaths.com/scroll-revision/',
  })
  await page.keyboard.press('Escape')
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp-level h2')).toContainText('Foundation')
  await expect(page.locator('article').filter({ hasText: 'Completing the Square' })).toHaveCount(0)
  await expect(page.locator('.rp-tags a').filter({ hasText: 'Completing the Square' })).toHaveCount(1)
})
