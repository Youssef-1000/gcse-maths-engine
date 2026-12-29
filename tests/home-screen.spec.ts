import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.beforeEach(async ({ page }) => {
  await page.route('https://www.googletagmanager.com/**', r => r.abort())
})

test('home screen metadata on deep links always opens the main site with the branded icons', async ({ page, baseURL }) => {
  for (const path of ['./', './scroll-revision/formula-recall/', './youssef-bentley/']) {
    await page.goto(path)
    const links = await page.evaluate(() => {
      const link = (rel: string) => document.querySelector<HTMLLinkElement>('link[rel="' + rel + '"]')!.href
      return [link('manifest'), link('apple-touch-icon')]
    })
    expect(links).toEqual([baseURL + 'site.webmanifest', baseURL + 'apple-touch-icon.png'])
    await expect(page.locator('meta[name=apple-mobile-web-app-title]')).toHaveAttribute('content', 'SpawnPoint Maths')
  }
  const url = baseURL + 'site.webmanifest'
  const manifest = await (await page.request.get(url)).json()
  expect(manifest.name).toBe('SpawnPoint Maths')
  expect(manifest.display).toBe('standalone')
  for (const key of ['id', 'start_url', 'scope']) expect(new URL(manifest[key], url).href).toBe(baseURL)
  expect(manifest.icons.map((icon: {sizes: string}) => icon.sizes)).toEqual(['192x192', '512x512'])
  for (const icon of [...manifest.icons, { src: 'apple-touch-icon.png', sizes: '180x180' }]) {
    const size = await page.evaluate(async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      return image.naturalWidth + 'x' + image.naturalHeight
    }, new URL(icon.src, url).href)
    expect(size).toBe(icon.sizes)
  }
})

test('home screen guide is accessible and has iPhone and Android steps', async ({ page }) => {
  await page.goto('./')
  const add = page.locator('.home-install')
  await add.click()
  const guide = page.getByRole('dialog', { name: 'Add to Home Screen' })
  await expect(guide).toBeVisible()
  await guide.getByRole('button', { name: 'iPhone & iPad' }).click()
  await expect(guide).toContainText('Safari')
  await expect(guide).toContainText('Open as Web App')
  await guide.getByRole('button', { name: 'Android' }).click()
  await expect(guide).toContainText('Chrome')
  await expect(guide).toContainText('Install app')
  const { violations } = await new AxeBuilder({ page }).include('.install-guide')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(violations.map(v => v.id)).toEqual([])
  await page.keyboard.press('Escape')
  await expect(add).toBeFocused()
})

test('native prompt is user initiated, used once and hidden after installation', async ({ page }) => {
  await page.goto('./scroll-revision/')
  await expect(page.locator('.sr-app')).toBeVisible()
  const deferred = await page.evaluate(() => {
    const event = new Event('beforeinstallprompt', { cancelable: true })
    Object.assign(event, { prompt: async () => sessionStorage.setItem('prompt', 'shown') })
    window.dispatchEvent(event)
    return event.defaultPrevented
  })
  expect(deferred).toBe(true)
  await page.locator('.site-home').click()
  const add = page.locator('.home-install')
  expect(await page.evaluate(() => sessionStorage.getItem('prompt'))).toBeNull()
  await add.click()
  expect(await page.evaluate(() => sessionStorage.getItem('prompt'))).toBe('shown')
  await expect(page.getByRole('dialog')).toBeHidden()
  await add.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')))
  await expect(add).toHaveCount(0)
})

test('home screen invitation stays hidden in an installed iOS app', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('./')
  await expect(page.locator('.levels')).toBeVisible()
  await expect(page.locator('.home-install')).toHaveCount(0)
})
