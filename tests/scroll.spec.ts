import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { empty, observe } from '../engine/scroll/model.ts'
import { storageKey, levelPool, type Book } from '../src/scroll/store.ts'
const pageURL = './scroll-revision/'
const book = (): Book => ({
  salt: 47,
  feed: { model: empty() },
  Higher: { model: empty() },
  Foundation: { model: empty() },
})
async function seed(page: Page, b: Book) {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [storageKey, JSON.stringify(b)])
}
const read = (page: Page): Promise<Book> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), storageKey)
const btn = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: !['Next question', 'Skip question', 'Forward', 'Change level'].includes(name) })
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
  await expect(page.locator('.levels .level')).toHaveCount(4)
  await expect(page.locator('.levels + .sr-invite')).toBeVisible()
  await page.getByText('Start Scrolling').click()
  await expect(page.locator('.sr-viewport .sr-plot')).toBeVisible()
  await expect(page.locator('.sr-app')).not.toContainText(/grade|streak|rating/i)
  await accessible(page)
  await page.locator('.sr-options button').first().press('Enter')
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  await page.reload()
  await expect(page.locator('.sr-feedback')).toContainText('That’s right')
  await btn(page, 'Explore this topic').click()
  await btn(page, 'Share Scroll Revision').click()
  await btn(page, 'Copy link').click()
  await expect(page.getByLabel('Copy this link manually')).toHaveValue(
    'https://spawnpointmaths.com/scroll-revision/',
  )
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await btn(page, 'Next question').click()
  await page.locator('.sr-show').click()
  const plan = page.getByRole('link', { name: 'Ready to sit down and revise? Open my revision plan' })
  await expect(plan).toBeInViewport({ ratio: 1 })
  await plan.click()
  await expect(page.locator('.rp-level')).toContainText('Still exploring')
  await expect(page.locator('.rp')).toContainText('No repeated gaps')
  await page.getByText('Back to For You').click()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await btn(page, 'Next question').click()
  await expect(btn(page, 'Next question')).toBeHidden()
  expect((await read(page)).feed.model.count).toBe(2)
})
test('Scroll Revision evidence, exam links, PDF layout and topic suggestions', async ({ page }) => {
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
  await expect(page.locator('article').first().getByText('Maths Genie questions')).toHaveAttribute(
    'href',
    /^https:.*mathsgenie/,
  )
  const link = page
    .locator('article')
    .first()
    .getByRole('link', { name: /Edexcel/ })
  await expect(link).toHaveAttribute('href', /past-papers\/edexcel\//)
  await expect(page.getByRole('checkbox')).toHaveCount(0)
  await page.reload()
  await expect(page.locator('.rp')).not.toContainText(/task|checklist/i)
  await accessible(page)
  const more = page.locator('[aria-controls=other-topics]')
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
  b.Foundation.current = { id: 'triangle', seed: 1 }
  b.Higher.current = { id: 'circle-eq', seed: 1 }
  await seed(page, b)
  await page.evaluate(() => localStorage.setItem('spawnpointmaths.theme', 'dark'))
  await page.goto(pageURL + 'formula-recall/')
  await page.locator('.sr-pick button').first().click()
  await page.getByLabel('Your answer').fill('bh/2')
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
  await expect(page.locator('.sr-viewport .g-diagram')).toHaveCount(0)
  await page.locator('.sr-options button').first().click()
  await expect(page.locator('.sr-viewport .g-diagram')).toBeVisible()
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
  await page.locator('.sr-show').click()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await page.locator('.sr-viewport').evaluate((el) => (el.scrollTop = el.scrollHeight))
  await page.locator('.sr-window').evaluate((el) => {
    const point = (y: number) => new Touch({ identifier: 1, target: el, clientX: 122, clientY: y })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [point(448)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(174)], bubbles: true }))
  })
  await expect(page.locator('#sr-question')).not.toContainText('stationary')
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
  await btn(page, 'Explore this topic').click()
  await btn(page, 'Share Scroll Revision').click()
  await btn(page, 'Share invitation').click()
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('invitation')!))).toEqual({
    title: 'Scroll Revision',
    text: 'Try a few GCSE maths questions with me on SpawnPoint Maths.',
    url: 'https://spawnpointmaths.com/scroll-revision/',
  })
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await page.locator('.sr-planlink').click()
  await expect(page.locator('.rp-level h2')).toContainText('Foundation')
  await expect(page.locator('article').filter({ hasText: 'Completing the Square' })).toHaveCount(0)
  await expect(page.locator('.rp-tags a').filter({ hasText: 'Completing the Square' })).toHaveCount(1)
})

test('Scroll Revision keeps the page still, supports back gestures, drafts and one mark per card', async ({
  page,
}) => {
  await seed(page, book())
  await page.goto(pageURL)
  const view = page.locator('.sr-viewport')
  const next = btn(page, 'Next question')
  const current = btn(page, 'Current')
  await expect(page.locator('.sr-actions')).toHaveCount(0)
  await expect(next).toBeHidden()
  await expect(current).toBeHidden()
  await expect(btn(page, 'Skip question')).toBeVisible()
  await page.locator('.sr-options button').first().click()
  await expect(next.locator('svg.lucide')).toBeVisible()
  await expect(current).toBeHidden()
  await next.click()
  await expect(btn(page, 'Back')).toHaveCount(0)
  await expect(next).toBeHidden()
  await page.getByLabel('Your answer').fill('7')
  await page.getByRole('link', { name: 'For You' }).click()
  await expect(page.getByLabel('Your answer')).toHaveValue('7')
  const swipeDown = () => view.evaluate((el) => {
    const point = (y: number) => new Touch({ identifier: 1, target: el, clientX: 150, clientY: y })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [point(120)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(340)], bubbles: true }))
  })
  await swipeDown()
  await expect(current).toBeVisible()
  await expect(page.locator('.sr-viewport .sr-plot')).toBeVisible()
  await expect(page.locator('.sr-options button').first()).toBeDisabled()
  await btn(page, 'Forward').click()
  await expect(page.getByLabel('Your answer')).toHaveValue('7')
  await page.keyboard.press('PageDown')
  await expect(next).toBeHidden()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(page.getByLabel('Your answer')).toHaveValue('7')
  await page.getByLabel('Your answer').fill('5')
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-correct')).toBeVisible()
  await btn(page, 'Forward').click()
  await page.locator('.sr-viewport').press('PageUp')
  await page.reload()
  await expect(page.locator('.sr-correct')).toBeVisible()
  await view.evaluate(el => { el.scrollTop = 0 })
  await swipeDown()
  await expect(page.locator('.sr-viewport .sr-plot')).toBeVisible()
  await btn(page, 'Current').click()
  expect((await read(page)).feed.model.count).toBe(2)
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await expect(current).toBeHidden()
  await expect(next).toBeHidden()
})

test('Scroll Revision reset is scoped and confirmed, and old supplied recall questions retire', async ({
  page,
}) => {
  const b = book()
  b.tier = 'Foundation'
  b.Foundation.current = { id: 'disc', seed: 4 }
  b.feed.model = observe(empty(), 'feed', { id: 'discount', seed: 4 }, false, 0)
  await seed(page, b)
  await page.evaluate(() => localStorage.setItem('spawnpointmaths.theme', 'dark'))
  await page.goto(pageURL + 'formula-recall/')
  await expect(btn(page, 'Reveal formula')).toBeVisible()
  await expect(page.locator('.sr-window')).not.toContainText('((a + c)')
  await btn(page, 'Reveal formula').click()
  await expect(page.locator('.sr-flash')).toContainText('((a + c)')
  await btn(page, 'Show again soon').click()
  await expect(page.locator('.sr-feedback')).toContainText('revisit')
  await btn(page, 'Reset Scroll Revision').click()
  await btn(page, 'Cancel').click()
  expect((await read(page)).Foundation.model.count).toBe(1)
  await btn(page, 'Reset Scroll Revision').click()
  await btn(page, 'Reset and start fresh').click()
  await expect(page.locator('.sr-pick')).toBeVisible()
  const next = await read(page)
  expect(next.salt).not.toBe(b.salt)
  expect(next.feed.model.count + next.Foundation.model.count + next.Higher.model.count).toBe(0)
  expect(next.tier).toBeUndefined()
  expect(await page.evaluate(() => localStorage.getItem('spawnpointmaths.theme'))).toBe('dark')
})

test('Scroll Revision accepts unsimplified fractions and keeps oversized questions scrollable', async ({
  page,
}) => {
  const b = book()
  b.feed.current = { id: 'g1-shaded', seed: 89 }
  await seed(page, b)
  await page.setViewportSize({ width: 320, height: 545 })
  await page.goto(pageURL)
  await expect(page.locator('.sr-exact')).toContainText('don’t need simplifying')
  await page.getByLabel('Your answer').fill('3/12')
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-correct')).toBeVisible()
  const v = page.locator('.sr-viewport')
  await v.evaluate((e) => (e.scrollTop = e.scrollHeight))
  expect(await page.evaluate(() => scrollY)).toBe(0)
  const point = await v.boundingBox()
  await page.mouse.move(point!.x + 50, point!.y + 35)
  await page.mouse.wheel(0, 120)
  await expect.poll(async () => (await read(page)).feed.history).toHaveLength(1)
  await page.waitForTimeout(240)
  await page.mouse.wheel(0, -120)
  await expect(page.locator('.sr-correct')).toBeVisible()
  expect((await read(page)).feed.model.count).toBe(1)
})

test('Scroll Revision skips without showing solutions or changing the level', async ({ page }) => {
  await seed(page, book())
  await page.goto(pageURL)
  const card = page.locator('.sr-viewport')
  const next = btn(page, 'Next question')
  await expect(next).toBeHidden()
  const folds = page.locator('.sr-viewport .sr-reflection')
  await expect(folds).toHaveCount(2)
  for (const fold of await folds.all()) await expect(fold).toHaveCSS('animation-name', 'none')
  await card.evaluate(el => {
    el.scrollTop = el.scrollHeight
    const point = (clientY: number) => new Touch({ identifier: 1, target: el, clientX: 120, clientY })
    el.dispatchEvent(new TouchEvent('touchstart', { touches: [point(420)], bubbles: true }))
    el.dispatchEvent(new TouchEvent('touchend', { changedTouches: [point(110)], bubbles: true }))
  })
  await expect.poll(async () => (await read(page)).feed.history).toHaveLength(1)
  await expect(card.locator('#sr-question')).not.toContainText('stationary')
  await card.press('PageDown')
  await expect.poll(async () => (await read(page)).feed.history?.length).toBe(2)
  await btn(page, 'Skip question').click()
  await expect.poll(async () => (await read(page)).feed.history?.length).toBe(3)
  await card.evaluate(el => { el.scrollTop = el.scrollHeight })
  await card.hover()
  await page.mouse.wheel(0, 220)
  await expect.poll(async () => (await read(page)).feed.history?.length).toBe(4)
  const skipped = (await read(page)).feed
  expect(skipped.history!.every(entry => !entry.result)).toBe(true)
  expect(skipped.model).toMatchObject({ count: 0, turn: 4, rating: empty().rating, seen: {}, wrong: 0 })
  await expect(page.locator('.sr-feedback')).toHaveCount(0)
  await page.reload()
  for (let i = 0; i < 4; i++) await page.locator('.sr-viewport').press('PageUp')
  await expect(card.locator('#sr-question')).toContainText('stationary')
  await expect(page.locator('.sr-feedback')).toHaveCount(0)
  await btn(page, 'Skip question').click()
  await page.locator('.sr-viewport').press('PageUp')
  expect((await read(page)).feed.model.turn).toBe(4)
  await card.locator('.sr-options button').first().click()
  await expect(page.locator('.sr-app')).toHaveAttribute('data-outcome', 'correct')
  await btn(page, 'Current').click()
  await expect(page.locator('.sr-app')).not.toHaveAttribute('data-outcome')
  const resumed = (await read(page)).feed
  expect(resumed.current).toEqual(skipped.current)
  expect(resumed.model.count).toBe(1)
  expect(resumed.history![0].result?.hit).toBe(true)
})

test('Answer colours stay on the current question and leave the preview neutral', async ({ page }) => {
  const tints = (selector: string) => page.locator(selector + ' .sr-silk').evaluate(el =>
    ['::before', '::after'].map(layer => Number(getComputedStyle(el, layer).opacity)))
  for (const correct of [true, false]) {
    await seed(page, book())
    await page.goto(pageURL)
    const choices = page.locator('.sr-options button')
    await (correct ? choices.first() : choices.last()).click()
    await expect.poll(() => tints('.sr-viewport')).toEqual(correct ? [1, 0] : [0, 0.94])
    expect(await tints('.sr-preview')).toEqual([0, 0])
    await expect(page.locator('.sr-cue svg')).toHaveCSS('animation-name', 'none')
    await btn(page, 'Next question').click()
    await expect(btn(page, 'Skip question')).toBeVisible()
    expect(await tints('.sr-viewport')).toEqual([0, 0])
  }
})

test('The swipe arrow gives a brief delayed hint only after feedback', async ({ page }) => {
  await seed(page, book())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(pageURL)
  const arrow = page.locator('.sr-cue svg')
  await expect(arrow).toHaveCSS('animation-name', 'none')
  await page.locator('.sr-options button').first().click()
  await expect(arrow).toHaveCSS('animation-name', 'srNudgeUp')
  await expect(arrow).toHaveCSS('animation-iteration-count', '2')
  await expect(arrow).toHaveCSS('animation-delay', '1.5s')
  await btn(page, 'Next question').click()
  await expect(btn(page, 'Skip question')).toBeVisible()
  await expect(arrow).toHaveCSS('animation-name', 'none')
  await page.locator('.sr-show').click()
  await expect(arrow).toHaveCSS('animation-name', 'srNudgeUp')
})

test('Scroll Revision distinguishes a wrong attempt from revealing a solution', async ({ page }) => {
  await seed(page, book())
  await page.goto(pageURL)
  const app = page.locator('.sr-app')
  await page.locator('.sr-options button').last().click()
  await expect(app).toHaveAttribute('data-outcome', 'incorrect')
  await expect(page.locator('.sr-wrong')).toHaveCount(1)
  expect(await page.locator('.sr-window').evaluate(el => el.getAnimations().length)).toBe(0)
  await btn(page, 'Next question').click()
  await page.locator('.sr-show').click()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await expect(app).not.toHaveAttribute('data-outcome')
  await page.locator('.sr-viewport').press('PageUp')
  await expect(app).toHaveAttribute('data-outcome', 'incorrect')
  expect((await read(page)).feed.model.count).toBe(2)
})

test('Scroll Revision shakes the card only on a new wrong answer with motion enabled', async ({ page }) => {
  await seed(page, book())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(pageURL)
  const card = page.locator('.sr-window')
  const shook = await card.evaluate(el => {
    el.querySelectorAll<HTMLButtonElement>('.sr-options button')[3].click()
    return el.getAnimations().some(animation =>
      (animation.effect as KeyframeEffect).getKeyframes().some(frame => frame.transform === 'translateX(-5px)'))
  })
  expect(shook).toBe(true)
  await btn(page, 'Next question').click()
  await expect(btn(page, 'Skip question')).toBeVisible()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(page.locator('.sr-app')).toHaveAttribute('data-outcome', 'incorrect')
  expect(await card.evaluate(el => el.getAnimations().every(a => a instanceof CSSAnimation))).toBe(true)
})

test('Scroll Revision skips a fixed level and an unrevealed formula independently', async ({ page }) => {
  const b = book()
  b.tier = 'Foundation'
  b.Foundation.current = { id: 'disc', seed: 4 }
  await seed(page, b)
  await page.goto(pageURL + '?level=2')
  await btn(page, 'Skip question').click()
  const fixed = (await read(page)).levels![2]!
  expect(fixed.history).toHaveLength(1)
  expect(levelPool(2).some(item => item.id === fixed.current!.id)).toBe(true)
  await page.getByRole('link', { name: 'Formula Recall' }).click()
  await expect(btn(page, 'Reveal formula')).toBeVisible()
  await btn(page, 'Skip question').click()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(btn(page, 'Reveal formula')).toBeVisible()
  await expect(page.locator('.sr-feedback')).toHaveCount(0)
  const saved = await read(page)
  expect(saved.Foundation.model).toMatchObject({ count: 0, turn: 1, seen: {} })
  expect(saved.feed.model).toMatchObject({ count: 0, turn: 1, seen: {} })
  expect(saved.levels![2]).toEqual({ ...fixed, back: 0 })
})

test('The graph, choices and reveal control fit when browser bars or rotation change the space', async ({ page }) => {
  await seed(page, book())
  await page.goto(pageURL)
  const card = page.locator('.sr-viewport')
  await expect(card.locator('.sr-plot')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [392, 640], [375, 667], [320, 568], [390, 844], [430, 740],
    [540, 690], [768, 1024], [640, 360], [844, 390], [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    await expect.poll(() => card.evaluate(el =>
      Math.max(el.scrollHeight - el.clientHeight, el.scrollWidth - el.clientWidth),
    ), { message: `Card overflow at ${width} × ${height}` }).toBeLessThanOrEqual(1)
    for (const selector of ['.sr-type', '.sr-show', '.sr-skip', '.sr-planlink']) {
      await expect(page.locator(selector)).toBeInViewport({ ratio: 0.99 })
    }
  }
})

// Simulate browsers that pan and resize the visual viewport independently of the document.
async function keyboard(page: Page, height: number, offsetTop = 0) {
  await page.evaluate(([h, y]) => {
    const viewport = window.visualViewport!
    Object.defineProperties(viewport, {
      height: { value: h, configurable: true },
      offsetTop: { value: y, configurable: true },
    })
    viewport.dispatchEvent(new Event('resize'))
    viewport.dispatchEvent(new Event('scroll'))
  }, [height, offsetTop])
}

async function expectReadable(page: Page) {
  await expect.poll(() => page.locator('.sr-viewport').evaluate(card => {
    const { offsetTop, height } = window.visualViewport!
    const form = card.querySelector('.sr-input')!.getBoundingClientRect()
    const parts = card.querySelectorAll('#sr-question, .g-diagram, .sr-maths')
    return form.bottom <= offsetTop + height + 1 && form.top >= offsetTop &&
      Array.from(parts).every(el => {
        const box = el.getBoundingClientRect()
        return box.height > 0 && box.top >= offsetTop && box.bottom <= form.top + 1
      })
  })).toBe(true)
}

test('Text questions use the artwork space and dismissing the keyboard keeps the draft', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g4-bus-times', seed: 42 }
  await seed(page, b)
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await expect(page.locator('.sr-art #sr-question')).toBeInViewport({ ratio: 1 })
  await expect(page.locator('.sr-show')).toBeInViewport({ ratio: 1 })
  await field.fill('12')
  await keyboard(page, 251, 100)
  await expectReadable(page)
  await field.press('PageDown')
  await btn(page, 'Hide keyboard').click()
  await expect(field).not.toBeFocused()
  await keyboard(page, 568)
  await expect(page.locator('.sr-planlink')).toBeVisible()
  await expect(field).toHaveValue('12')
  await expect(page.locator('#sr-question')).toBeInViewport({ ratio: 1 })
  expect((await read(page)).feed.model.turn).toBe(0)
})

test('Rotating with an open keyboard keeps the table, prompt and validation visible', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g3-clubs', seed: 45 }
  await seed(page, b)
  await page.setViewportSize({ width: 667, height: 375 })
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await field.fill('1/0')
  await keyboard(page, 170)
  await expectReadable(page)
  await page.setViewportSize({ width: 320, height: 568 })
  await keyboard(page, 251)
  await field.press('Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  await expectReadable(page)
  await field.fill('10')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await btn(page, 'Check answer').click()
  await keyboard(page, 568)
  await expect(page.locator('.sr-correct strong')).toBeInViewport({ ratio: 1 })
})

test('A panning software keyboard keeps the maths keys and Check visible without losing the draft', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g5-trig', seed: 42 }
  await seed(page, b)
  await page.setViewportSize({ width: 392, height: 640 })
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await expect(field).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.locator('.sr-show')).toBeInViewport({ ratio: 0.99 })
  await field.fill('2')
  for (const [height, offset] of [[335, 64], [260, 120]]) {
    await keyboard(page, height, offset)
    await expect(page.locator('.sr-planlink')).toBeHidden()
    await expectReadable(page)
  }
  await btn(page, '.').click()
  await expect(field).toHaveValue('2.')
  await keyboard(page, 640, 0)
  await expect(page.locator('.sr-planlink')).toBeInViewport({ ratio: 0.99 })
  await expect(field).toHaveValue('2.')
  await field.fill('26')
  await keyboard(page, 300, 80)
  await expect(page.locator('.sr-tabs')).toBeHidden()
  await btn(page, 'Check answer').click()
  await keyboard(page, 640, 0)
  await expect(page.locator('.sr-feedback strong')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.sr-tabs')).toBeVisible()
  expect((await read(page)).feed.model.count).toBe(1)
})

test('A full-window keyboard resize on a tablet keeps the answer in view', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g4-bus-times', seed: 42 }
  await seed(page, b)
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await field.fill('1')
  await page.setViewportSize({ width: 768, height: 580 })
  await expect(btn(page, 'Hide keyboard')).toBeVisible()
  await field.press('2')
  await expectReadable(page)
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect(page.locator('.sr-tabs')).toBeVisible()
  await expect(field).toHaveValue('12')
})

test('Typing after a scroll reveals the field even with validation in a tiny viewport', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g4-bus-times', seed: 42 }
  await seed(page, b)
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await field.fill('1/0')
  await keyboard(page, 115, 138)
  await field.press('Enter')
  await expect(page.getByRole('alert')).toBeVisible()
  const visible = () => field.evaluate(el => {
    const box = el.getBoundingClientRect()
    const { offsetTop, height } = window.visualViewport!
    return box.top >= offsetTop && box.bottom <= offsetTop + height &&
      document.elementFromPoint(box.left + 10, box.top + 5) === el
  })
  await expect.poll(visible).toBe(true)
  await page.locator('.sr-input').evaluate(form => { form.scrollTop = form.scrollHeight })
  await field.press('2')
  await expect.poll(visible).toBe(true)
  await expect(field).toHaveValue('1/02')
  await keyboard(page, 290, 56)
  await expect.poll(visible).toBe(true)
})

test('Formula Recall remains usable when the keyboard resizes the whole browser', async ({ page }) => {
  const b = book()
  b.tier = 'Foundation'
  b.Foundation.current = { id: 'triangle', seed: 1 }
  await seed(page, b)
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(pageURL + 'formula-recall/')
  const field = page.getByLabel('Your answer')
  await field.fill('bh')
  await page.setViewportSize({ width: 320, height: 312 })
  await expect(page.locator('.sr-input')).toBeInViewport({ ratio: 0.99 })
  await expectReadable(page)
  await expect(btn(page, 'Hide keyboard')).toBeVisible()
  expect(await page.locator('.sr-input > div + div').evaluate(el => el.clientHeight)).toBeLessThan(50)
  await field.fill('bh'.repeat(24))
  await btn(page, '/').click()
  await expect.poll(() => field.evaluate(el => el.scrollWidth - el.clientWidth - el.scrollLeft))
    .toBeLessThanOrEqual(1)
  await field.fill('bh')
  await btn(page, '/').click()
  await field.press('2')
  await expect(field).toHaveValue('bh/2')
  await field.press('Enter')
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(page.locator('.sr-correct')).toBeVisible()
  await expect(page.locator('.sr-tabs')).toBeVisible()
})

test('Short screens fit the graph choices and show the answer above long feedback', async ({ page }) => {
  await seed(page, book())
  await page.setViewportSize({ width: 320, height: 568 })
  await page.goto(pageURL)
  const card = page.locator('.sr-window')
  await expect(card.locator('.sr-plot')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(await card.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1)
  await page.setViewportSize({ width: 640, height: 360 })
  await card.locator('.sr-show').click()
  await expect(card.locator('.sr-feedback strong')).toBeInViewport({ ratio: 0.95 })
})

test('Long cards keep navigation available and only suggest swiping at the bottom', async ({ page }) => {
  await seed(page, book())
  await page.setViewportSize({ width: 640, height: 360 })
  await page.goto(pageURL)
  const card = page.locator('.sr-window')
  const next = btn(page, 'Next question')
  const home = page.getByRole('link', { name: 'Home', exact: true })
  await card.locator('.sr-show').click()
  await card.evaluate(el => { el.scrollTop = el.scrollHeight })
  await expect(next.locator('svg.lucide')).toBeVisible()
  const first = await card.boundingBox()
  expect((await next.boundingBox())!.y).toBeGreaterThanOrEqual(first!.y + first!.height)
  await card.evaluate(el => { el.scrollTop = 0 })
  await expect(next).toContainText('Next')
  await expect(next.locator('svg.lucide')).toBeHidden()
  await next.click()
  await expect(home.locator('svg')).toBeVisible()
  const homeBox = await home.boundingBox()
  expect(homeBox!.y + homeBox!.height).toBeLessThanOrEqual((await card.boundingBox())!.y)
  await card.evaluate(el => { el.scrollTop = el.scrollHeight })
  await expect(home).toBeInViewport()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(card.locator('.sr-feedback')).toBeVisible()
  await expect(btn(page, 'Current')).toBeInViewport()
})

test('The feed toolbar fits one row and adds Current beside Home only in history', async ({ page }) => {
  await seed(page, book())
  await page.goto(pageURL)
  const bar = page.getByRole('navigation', { name: 'Scroll Revision' })
  const controls = bar.locator('a:visible, button:visible')
  await expect(controls).toHaveCount(7)
  const names = ['Home', 'For You', 'Set level', 'Formula Recall', 'Reset Scroll Revision',
    /Open my revision plan/, /Switch to (dark|light) mode/]
  for (const [index, name] of names.entries()) await expect(controls.nth(index)).toHaveAccessibleName(name)
  await page.goto(pageURL + '?level=1')
  await btn(page, 'Skip question').click()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(controls).toHaveCount(8)
  await expect(controls.nth(1)).toHaveAccessibleName('Current')
  await page.evaluate(() => document.fonts.ready)
  for (const width of [320, 360, 375, 390, 430, 480, 481, 560, 561, 610]) {
    await page.setViewportSize({ width, height: 740 })
    expect(await bar.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    const labels = bar.locator('.sr-tabs > a, .sr-mode > span')
    expect(await labels.evaluateAll(items => items.every(label => {
      const range = document.createRange()
      range.selectNodeContents(label)
      return range.getClientRects().length === 1
    }))).toBe(true)
    const rects = await controls.evaluateAll(items => items.map(el => el.getBoundingClientRect()))
    for (const [i, rect] of rects.entries()) {
      expect(rect.width).toBeGreaterThanOrEqual(24)
      if (i) expect(rect.left).toBeGreaterThanOrEqual(rects[i - 1].right)
    }
  }
  await btn(page, 'Current').click()
  await expect(controls).toHaveCount(7)
  await expect(btn(page, 'Current')).toBeHidden()
})

test('Set level offers four bounded feeds with separate positions and shared progress', async ({ page }) => {
  await seed(page, book())
  await page.goto(pageURL)
  const tab = page.getByRole('link', { name: 'Set level' })
  const change = btn(page, 'Change level')
  const screen = page.locator('.sr-choose-level')
  const menu = page.locator('.sr-level-list')
  await tab.click()
  await expect(menu).toBeHidden()
  await expect(change).toBeHidden()
  await expect(screen.getByRole('link')).toHaveCount(4)
  await accessible(page)
  for (const level of [0, 1, 2, 3] as const) {
    if (level === 0) {
      await screen.getByRole('link').first().click()
    } else {
      await change.click()
      await expect(menu).toBeInViewport({ ratio: 1 })
      await menu.getByRole('link').nth(level).click()
    }
    await expect(page).toHaveURL(new RegExp('level=' + level + '$'))
    const label = page.locator('.sr-mode > span')
    await expect(label).toHaveText(['Foundation', 'Foundation Plus', 'Higher', 'Higher Plus'][level])
    await expect(menu).toBeHidden()
    await page.locator('.sr-show').click()
    const first = (await read(page)).levels![level]!.current!
    await btn(page, 'Next question').click()
    await expect(page.locator('.sr-show')).toBeVisible()
    const second = (await read(page)).levels![level]!.current!
    for (const question of [first, second]) {
      expect(levelPool(level).some(item => item.id === question.id)).toBe(true)
    }
  }
  const before = await read(page)
  await page.reload()
  await expect(page.locator('.sr-mode > span')).toHaveText('Higher Plus')
  await change.click()
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  await page.locator('.sr-viewport').press('PageUp')
  await expect(page.locator('.sr-feedback')).toBeVisible()
  await change.click()
  await page.getByRole('link', { name: 'For You' }).click()
  await expect(page.locator('.sr-viewport .sr-plot')).toBeVisible()
  const savedTab = page.getByRole('link', { name: 'Higher Plus', exact: true })
  await expect(savedTab).toBeVisible()
  await expect(tab).toBeHidden()
  await page.getByRole('link', { name: 'Formula Recall' }).click()
  await expect(page.locator('.sr-pick')).toBeVisible()
  await expect(savedTab).toBeVisible()
  await page.reload()
  await savedTab.click()
  await expect(page.locator('.sr-mode > span')).toHaveText('Higher Plus')
  await expect(screen).toBeHidden()
  await expect(page.locator('.sr-feedback')).toBeVisible()
  expect(before.feed.model.count).toBe(4)
  expect(before.feed.current?.id).toBe('journey')
})

test('Scroll Revision vibrates once for correct and twice for incorrect, only on new attempts', async ({ page }) => {
  await seed(page, book())
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', {
      value: (pattern: number | number[]) => {
        const calls = JSON.parse(sessionStorage.getItem('pulses') ?? '[]')
        sessionStorage.setItem('pulses', JSON.stringify([...calls, pattern]))
        return true
      },
    })
  })
  const pulses = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('pulses') ?? '[]'))
  await page.goto(pageURL)
  await page.locator('.sr-options button').first().click()
  expect(await pulses()).toEqual([24])
  await btn(page, 'Next question').click()
  await page.getByLabel('Your answer').fill('7')
  await btn(page, 'Check answer').click()
  expect(await pulses()).toEqual([24, [35, 60, 35]])
  await page.reload()
  await page.locator('.sr-viewport').press('PageUp')
  await btn(page, 'Forward').click()
  await btn(page, 'Next question').click()
  await btn(page, 'Skip question').click()
  await page.locator('.sr-show').click()
  expect(await pulses()).toEqual([24, [35, 60, 35]])
})

test('Scroll Revision supports reduced motion and browsers that block vibration', async ({ page }) => {
  await seed(page, book())
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'vibrate', {
      value: () => {
        sessionStorage.setItem('attempted', 'yes')
        throw new Error('Not supported')
      },
    })
  })
  await page.goto(pageURL)
  await page.locator('.sr-options button').first().click()
  expect(await page.evaluate(() => sessionStorage.getItem('attempted'))).toBeNull()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await btn(page, 'Next question').click()
  await page.getByLabel('Your answer').fill('7')
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-feedback')).toContainText('Answer')
  expect(await page.evaluate(() => sessionStorage.getItem('attempted'))).toBe('yes')
  expect((await read(page)).feed.model.count).toBe(2)
})

test('The book opens the current topic without marking the question or losing a draft', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'g1-shaded', seed: 89 }
  await seed(page, b)
  await page.goto(pageURL)
  const field = page.getByLabel('Your answer')
  await field.fill('3/12')
  const explore = btn(page, 'Explore this topic')
  await explore.click()
  const panel = page.getByRole('dialog', { name: /Ordering Fractions/ })
  await expect(panel).toContainText('numerator')
  await expect(panel.getByText('Open topic guide')).toHaveAttribute('href', './topics/writing-simplifying-and-ordering-fractions/')
  await expect(panel.getByText('Maths Genie practice questions')).toHaveAttribute('href', /fractions\.pdf$/)
  await expect(panel.getByText('Factors and Multiples')).toHaveAttribute('target', '_blank')
  await accessible(page)
  await page.keyboard.press('PageDown')
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(explore).toBeFocused()
  await expect(field).toHaveValue('3/12')
  await expect(page.locator('.sr-feedback')).toHaveCount(0)
  expect((await read(page)).feed.model.count).toBe(0)
  await btn(page, 'Check answer').click()
  await expect(page.locator('.sr-correct')).toBeVisible()
})

test('The visual feed previews the next draw and hints are ungraded', async ({ page }) => {
  const b = book()
  b.feed.current = { id: 'sample', seed: 42 }
  await seed(page, b)
  await page.goto(pageURL)
  await expect(page.locator('.sr-viewport .sr-plot')).toHaveAccessibleName(/positive correlation/)
  await expect(page.locator('.sr-viewport .sr-art > button')).toHaveCount(1)
  for (const [width, height] of [[720, 340], [640, 360], [667, 375], [320, 568]]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.sr-show')).toBeInViewport({ ratio: 0.99 })
  }
  await btn(page, 'Get a hint').click()
  await expect(page.locator('.sr-hint')).toBeInViewport()
  await btn(page, 'Hide hint').click()
  await btn(page, 'Explore this topic').click()
  await expect(page.getByRole('dialog').getByText('Open topic guide')).toHaveAttribute('href', './topics/scatter-graphs/')
  await page.keyboard.press('Escape')
  const title = await page.locator('.sr-peek span').first().innerText()
  await btn(page, 'Skip question').click()
  const area = await page.locator('.sr-viewport .sr-label').textContent()
  expect(title.replace('Up next', '').trim()).toBe(area)
  expect((await read(page)).feed.model.count).toBe(0)
  await page.locator('.sr-viewport').press('PageUp')
  await btn(page, 'Explore this topic').click()
  await expect(page.getByRole('dialog', { name: 'Scatter Graphs' })).toBeVisible()
})
