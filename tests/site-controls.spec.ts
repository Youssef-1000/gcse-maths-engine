import { expect, test, type Page } from '@playwright/test'

import { empty } from '../engine/scroll/model.ts'
import { storageKey } from '../src/scroll/store.ts'

test.beforeEach(async ({ context, page }) => {
  await context.route('https://www.googletagmanager.com/**', route => route.abort())
  await context.route('https://youssefmaths.com/**', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

const toggle = (page: Page, mode: string) =>
  page.getByRole('button', { name: 'Switch to ' + mode + ' mode' })

test('activities and profile always offer Home and a live colour switch', async ({ page, baseURL }) => {
  for (const route of [
    'scroll-revision/', 'scroll-revision/formula-recall/', 'scroll-revision/plan/',
    'connections/', 'gauntlet/', 'equation-forge/', 'youssef-bentley/',
  ]) {
    await page.goto('./' + route)
    await toggle(page, 'dark').click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#0e141e')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await expect(toggle(page, 'light')).toBeInViewport()
    await toggle(page, 'light').click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
    const home = page.locator('.site-home, header .brand')
    await expect(home).toBeInViewport()
    await home.click()
    await expect(page).toHaveURL(baseURL!)
    await expect(page.locator('.levels')).toBeVisible()
  }
})

test('theme changes in a dialog and another tab preserve the current answer', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [storageKey, JSON.stringify({
    salt: 47,
    feed: { model: empty(), current: { id: 'g1-shaded', seed: 89 } },
    Higher: { model: empty() },
    Foundation: { model: empty() },
  })])
  await page.goto('./scroll-revision/')
  const answer = page.getByLabel('Your answer')
  await answer.fill('17')
  const other = await context.newPage()
  await other.goto('./youssef-bentley/')
  await page.getByRole('button', { name: 'Enlarge diagram' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(dialog).toBeVisible()
  await expect(toggle(other, 'light')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(toggle(page, 'light')).toBeVisible()
  await toggle(other, 'light').click()
  await expect(toggle(page, 'dark')).toBeVisible()
  await expect(answer).toHaveValue('17')
})

test('phone landscape retains navigation and the Gauntlet toolbar fits narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto('./scroll-revision/')
  await expect(page.locator('.site-home')).toBeInViewport()
  await expect(toggle(page, 'dark')).toBeInViewport()
  await expect(page.locator('.sr-planlink')).toBeInViewport()
  await page.goto('./gauntlet/')
  await page.getByRole('button', { name: 'Start today’s run' }).click()
  await expect(page.getByLabel('Your answer')).toBeVisible()
  for (const width of [320, 375, 700]) {
    await page.setViewportSize({ width, height: 670 })
    const top = page.locator('.g-top')
    expect((await top.boundingBox())!.height).toBeLessThan(100)
    expect(await top.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  }
})

test('long topic pages keep navigation and revision shortcuts within reach', async ({ page, isMobile }) => {
  await page.goto('./topics/')
  await page.locator('.grade-group').first().waitFor()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(page.locator('.brand')).toBeInViewport()
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('#primary').getByRole('link', { name: 'Revision plan' }).click()
  await expect(page.locator('.rp')).toBeVisible()
  await page.locator('.brand').click()
  await expect(page.locator('.hero')).toBeInViewport()
})

test('first revision plan invites practice and shows recommendations after an answer', async ({ page }) => {
  await page.goto('./scroll-revision/plan/')
  const start = page.getByRole('link', { name: 'Try Scroll Revision' })
  await expect(start).toBeInViewport()
  await expect(page.getByRole('button', { name: 'Reset Scroll Revision' })).toHaveCount(0)
  await start.click()
  const tabs = page.locator('.sr-tabs')
  const widths = await tabs.evaluate(nav => Array.from(nav.children, item => item.clientWidth))
  expect(widths[0]).toBeGreaterThan(Math.max(widths[1], widths[2]))
  await page.locator('.sr-show').click()
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp-list article').first()).toBeVisible()
  await expect(start).toHaveCount(0)
})

test('profile follows the system and shares a manual choice with the main site', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('./youssef-bentley/')
  await expect(toggle(page, 'light')).toBeVisible()
  await page.emulateMedia({ colorScheme: 'light' })
  await toggle(page, 'dark').click()
  await page.goto('./')
  await expect(toggle(page, 'light')).toBeVisible()
})
