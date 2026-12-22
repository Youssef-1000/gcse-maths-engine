import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'

test('robots and sitemap point to the canonical HTML pages on the custom domain', () => {
  const root = 'https://' + readFileSync('CNAME', 'utf8').trim() + '/'
  const robots = readFileSync('public/robots.txt', 'utf8')
  assert.ok(robots.includes('Sitemap: ' + root + 'sitemap.xml'))
  const sitemap = readFileSync('public/sitemap.xml', 'utf8')
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  assert.deepEqual(pages, [root, root + 'youssef-bentley/'])
  for (const url of pages) {
    const html = readFileSync(url.slice(root.length) + 'index.html', 'utf8')
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`))
  }
})
