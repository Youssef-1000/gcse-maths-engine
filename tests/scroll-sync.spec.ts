import { test, expect } from '@playwright/test'
import { empty, observe } from '../engine/scroll/model.ts'
import { storageKey, type Book } from '../src/scroll/store.ts'

function readyBook(value: number): Book {
  let model = empty()
  const ids = [
    'g2-marbles', 'g1-rounding', 'g3-substitution', 'g1-ribbon', 'g2-one-step',
    'g3-unlike', 'discount', 'g2-percent', 'g1-clock', 'g5-trig', 'g4-tent', 'g8-minimum',
  ]
  ids.forEach((id, seed) => {
    model = observe(model, 'feed', { id, seed }, seed < 4, 0)
  })
  for (const rating of [model.rating, ...Object.values(model.areas)]) rating.value = value
  return {
    salt: 47,
    feed: { model },
    Higher: { model: empty() },
    Foundation: { model: empty() },
  }
}

test('Scroll Revision syncs practice across tabs, respects fixed levels and resumes Auto', async ({ page, context }) => {
  await context.route('https://www.googletagmanager.com/**', (route) => route.abort())
  await page.goto('./dashboard/')
  const picker = page.getByLabel('Practice level')
  await expect(picker).toHaveValue('0')
  const other = await context.newPage()
  await other.goto('./')
  const update = (value: number) => other.evaluate(
    ([key, data]) => localStorage.setItem(key, data),
    [storageKey, JSON.stringify(readyBook(value))],
  )
  await update(6)
  await expect(picker).toHaveValue('auto')
  await expect(page.locator('.welcome strong')).toContainText('Higher ·')
  await picker.selectOption('2')
  await update(3)
  await expect(picker.locator('[value=auto]')).toHaveText('Auto · Foundation')
  await page.reload()
  await expect(picker).toHaveValue('2')
  await page.goto('./scroll-revision/plan/')
  await page.getByRole('link', { name: 'Switch to Auto' }).click()
  await expect(picker).toHaveValue('auto')
  await expect(page.locator('.welcome strong')).toContainText('Foundation ·')
  await update(8)
  await expect(page.locator('.welcome strong')).toContainText('Higher Plus')
  await page.reload()
  await expect(picker).toHaveValue('auto')
  await other.goto('./scroll-revision/')
  await other.getByRole('button', { name: 'Reset Scroll Revision' }).click()
  await other.getByRole('button', { name: 'Reset and start fresh' }).click()
  await expect(picker).toHaveValue('0')
})

test('Scroll Revision follows a drag, cancels cleanly and accepts a short flick', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort())
  await page.goto('./scroll-revision/')
  const card = page.locator('.sr-page')
  await expect(card).toBeVisible()
  await page.locator('.sr-show').click()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await page.locator('.sr-viewport').evaluate(el => { el.scrollTop = el.scrollHeight })
  const offsets = await card.evaluate(el => {
    const send = (type: string, x: number, y: number) => {
      const point = new Touch({ identifier: 1, target: el, clientX: x, clientY: y })
      el.dispatchEvent(new TouchEvent(type, { touches: [point], changedTouches: [point], bubbles: true }))
    }
    send('touchstart', 120, 400)
    send('touchmove', 120, 360)
    const drag = (el as HTMLElement).style.translate
    const rect = el.getBoundingClientRect()
    const deck = el.closest('.sr-deck')!.getBoundingClientRect()
    const contained = rect.top < deck.top && rect.bottom < deck.bottom &&
      getComputedStyle(el.parentElement!).overflow === 'clip'
    send('touchcancel', 120, 360)
    const released = (el as HTMLElement).style.translate
    send('touchstart', 120, 400)
    send('touchend', 230, 315)
    send('touchstart', 120, 400)
    send('touchend', 120, 390)
    return { drag, released, contained }
  })
  expect(offsets.contained).toBe(true)
  expect(offsets.drag).toContain('-')
  expect(offsets.released).toBe('')
  await expect(page.locator('.sr-feedback')).toBeVisible()
  const flick = await card.evaluate(el => {
    const point = (clientY: number) => new Touch({ identifier: 1, target: el, clientX: 120, clientY })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [point(400)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchmove', { touches: [point(365)], bubbles: true }))
    const before = (el as HTMLElement).style.translate
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(362)], bubbles: true }))
    return { before, after: (el as HTMLElement).style.translate }
  })
  expect(flick.before).toContain('-')
  expect(flick.after).toBe(flick.before)
  await expect(page.locator('.sr-feedback')).toBeHidden()
  await expect(card).toHaveCSS('translate', 'none')
  await expect(page.locator('.sr-deck')).not.toHaveAttribute('data-slide')
  await page.locator('.sr-viewport').press('PageUp')
  await expect(page.locator('.sr-current')).toBeVisible()
  await expect(page.locator('.sr-feedback')).toBeVisible()
})

test('Scroll Revision applies a new estimate in the same tab and keeps a home choice on reset', async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', (route) => route.abort())
  await page.goto('./')
  const b = readyBook(6.8)
  b.feed.model.count = 11
  await page.evaluate(([key, data]) => localStorage.setItem(key, data), [storageKey, JSON.stringify(b)])
  await page.goto('./scroll-revision/')
  await page.locator('.sr-show').click()
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp-level')).toContainText('updates automatically')
  await page.getByRole('link', { name: 'Open dashboard' }).click()
  const picker = page.getByLabel('Practice level')
  await expect(picker).toHaveValue('auto')
  await page.goto('./')
  await page.locator('.level').last().click()
  await expect(picker).toHaveValue('3')
  await picker.selectOption('auto')
  await expect(page.locator('.welcome strong')).toContainText('Higher ·')
  await picker.selectOption('1')
  await page.goto('./scroll-revision/')
  await page.getByRole('button', { name: 'Reset Scroll Revision' }).click()
  await page.getByRole('button', { name: 'Reset and start fresh' }).click()
  await page.goto('./dashboard/')
  await expect(picker).toHaveValue('1')
  await expect(picker.locator('[value=auto]')).toHaveCount(0)
})
