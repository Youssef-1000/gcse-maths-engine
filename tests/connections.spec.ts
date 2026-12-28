import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { puzzle } from '../engine/connections/puzzles.ts'
import { storageKey } from '../src/connections/data.ts'

const game = './connections/'
const epoch = '2026-12-27'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const tile = (page: Page, id: number) => page.locator('.mc-tile[value="' + id + '"]')
async function select(page: Page, ids: number[]) {
  for (const id of ids) await tile(page, id).click()
}
async function guess(page: Page, ids: number[]) {
  await select(page, ids)
  await button(page, 'Submit').click()
}
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect
    .soft(violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]))
    .toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (err) => {
    throw err
  })
  await page.route('https://www.googletagmanager.com/**', (r) => r.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('Maths Connections daily board, feedback, shuffle, saved progress, tier isolation and sharing', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(epoch + 'T12:00Z'))
  await page.addInitScript(() => {
    localStorage.setItem('spawnpointmaths.theme', 'dark')
    Object.defineProperty(navigator, 'clipboard', { value: undefined })
    Object.defineProperty(navigator, 'share', { value: undefined })
  })
  await page.goto('./')
  await page.getByRole('link', { name: /Play Maths Connections/ }).click()
  await expect(page.locator('.mc-title')).toContainText('Daily #1')
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
    'href',
    'https://spawnpointmaths.com/connections/',
  )
  await expect(page.locator('.mc-tile')).toHaveCount(16)
  await audit(page)
  await button(page, 'How to play').click()
  await expect(page.getByRole('dialog')).toContainText('grade 5')
  await page.keyboard.press('Escape')
  await tile(page, 0).press('Enter')
  await expect(tile(page, 0)).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Submit')).toBeDisabled()
  await button(page, 'Deselect').click()
  await guess(page, [0, 1, 2, 4])
  await expect(page.locator('.mc-info')).toHaveText('One away!')
  await expect(page.locator('.mc-bar .lit')).toHaveCount(3)
  await guess(page, [4, 1, 0, 2])
  await expect(page.locator('.mc-info')).toContainText('Already tried')
  await expect(page.locator('.mc-bar .lit')).toHaveCount(3)
  await button(page, 'Deselect').click()
  await select(page, [0, 1])
  const original = await page.locator('.mc-tile').allTextContents()
  await button(page, 'Shuffle').click()
  const after = await page.locator('.mc-tile').allTextContents()
  expect(after).not.toEqual(original)
  await page.reload()
  await expect(page.locator('.mc-tile')).toHaveText(after)
  await expect(page.locator('.mc-tile[aria-pressed=true]')).toHaveCount(2)
  await guess(page, [2, 3])
  await expect(page.locator('.mc-solved')).toHaveCount(1)
  await expect(page.locator('.mc-tile')).toHaveCount(12)
  await button(page, 'Higher').click()
  await expect(page).toHaveURL(/connections\/\?level=higher/)
  await expect(page.locator('.mc-tile')).toHaveCount(16)
  await expect(page.locator('.mc-bar .lit')).toHaveCount(4)
  await audit(page)
  for (let i = 0; i < 4; i++) await guess(page, [i, 4 + i, 8 + i, 12 + i])
  await expect(page.locator('.mc-end')).toContainText('Out of mistakes')
  await expect(page.locator('.mc-reason')).toHaveCount(4)
  await page.reload()
  await expect(page.locator('.mc-end')).toContainText('0/4 groups')
  await button(page, 'Copy result').click()
  await expect(page.getByLabel('Result to copy')).toHaveValue(/Higher[\s\S]*🟨🟩🟦🟪[\s\S]*level=higher/)
  await button(page, 'Foundation').click()
  for (const start of [12, 4, 8]) await guess(page, [start, start + 1, start + 2, start + 3])
  await expect(page.locator('.mc-end')).toContainText('All four connected!')
  await expect(page.locator('.mc-tile')).toHaveCount(0)
  await expect(page.locator('.mc-reason')).toHaveCount(4)
  await audit(page)
  await button(page, 'Share result').click()
  const text = await page.getByLabel('Result to copy').inputValue()
  expect(text).toContain('🟨🟨🟨🟩\n🟨🟨🟨🟨\n🟪🟪🟪🟪')
  expect(text).toContain('1-day streak')
  for (const group of puzzle(epoch, 'Foundation').groups) expect(text).not.toContain(group.name)
  await page.reload()
  await button(page, 'Statistics').click()
  await expect(page.locator('.mc-stats')).toContainText('Win rate100%')
  await audit(page)
  await page.keyboard.press('Escape')
  await expect(page.locator('.mc-end')).toContainText('4/4 groups')
})

test('Maths Connections UK midnight, alternate date and no storage', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-07-01T22:59:40Z') })
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('disabled')
      },
    }),
  )
  await page.goto(game + '?level=higher')
  await expect(page.locator('.mc-tile')).toHaveCount(16)
  const previous = await page.locator('.mc-tile').allTextContents()
  const id = await page.locator('.mc-title p').textContent()
  await guess(page, [0, 1, 2, 3])
  await expect(page.locator('.mc-solved')).toHaveCount(1)
  await button(page, 'Foundation').click()
  await button(page, 'Higher').click()
  await expect(page.locator('.mc-solved')).toHaveCount(1)
  await page.clock.fastForward(22000)
  await expect(page.locator('.mc-tile')).toHaveCount(16)
  await expect(page.locator('.mc-title p')).not.toHaveText(id!)
  expect(await page.locator('.mc-tile').allTextContents()).not.toEqual(previous)
})

test('Maths Connections day 2 starts fresh across all three daily maths challenges', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-28T00:00:01Z'))
  await page.goto(game + '?level=higher')
  await expect(page.locator('.mc-title p')).toHaveText('Daily #2')
  await expect(page.locator('.mc-tile')).toHaveCount(16)
  await guess(page, [0, 1, 2, 3])
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), storageKey('Higher'))
  expect(saved.date).toBe('2026-12-28')
  await page.goto('./gauntlet/')
  await expect(page.locator('.g-meta b')).toHaveText('Daily #2')
  await page.goto('./equation-forge/')
  await expect(page.locator('.ef-meta span').first()).toHaveText('Daily #2')
})

test('Maths Connections long Higher expressions fit a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 665 })
  for (const day of [5, 7, 8]) {
    await page.clock.setFixedTime(new Date(Date.UTC(2026, 11, 26 + day, 12)))
    await page.goto(game + '?level=higher')
    await expect(page.locator('.mc-tile')).toHaveCount(16)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.mc-split').first()).toBeVisible()
    const clipped = await page
      .locator('.mc-tile')
      .evaluateAll((tiles) =>
        tiles
          .filter((tile) => tile.scrollWidth > tile.clientWidth || tile.scrollHeight > tile.clientHeight)
          .map((tile) => tile.textContent),
      )
    expect(clipped).toEqual([])
  }
})
