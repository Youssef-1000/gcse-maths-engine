import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { genieTopics } from '../src/maths-genie.ts'
import { pathways } from '../src/pathways.ts'
import { prerequisites } from '../src/prerequisites.ts'
import { byPath, byKey, pages, site, topicHref, metadata } from '../src/routes.ts'

test('canonical URLs are unique, descriptive and use the custom domain', () => {
  assert.equal(site, 'https://' + readFileSync('CNAME', 'utf8').trim() + '/')
  assert.ok(readFileSync('public/robots.txt', 'utf8').includes('Sitemap: ' + site + 'sitemap.xml'))
  for (const path of ['', 'youssef-bentley/']) {
    const html = readFileSync(path + 'index.html', 'utf8')
    assert.ok(html.includes(`<link rel="canonical" href="${site + path}"`))
  }
  assert.equal(pages.length, byPath.size)
  assert.equal(pages.length, byKey.size)
  for (const page of pages) {
    assert.match(page.path, /^(?:[a-z0-9-]+\/)*$/)
    assert.equal(metadata(page).url, site + page.path)
  }
  assert.equal(topicHref('5.14'), './topics/gradient-of-a-line/')
  assert.equal(topicHref('3.17', 1), './topics/transformations/?booklet=reflections')
})

test('all topics offer two different onward links in grade order', () => {
  const topics = new Map(genieTopics.map((t) => [t.code, t]))
  assert.deepEqual(new Set(Object.keys(pathways)), new Set(topics.keys()))
  for (const [code, topic] of topics) {
    const [next, beyond] = pathways[code]
    assert.equal(new Set([code, next, beyond]).size, 3, code)
    let grade = topic.grade
    for (const target of [next, beyond]) {
      const skill = topics.get(target)
      assert.ok(skill && skill.grade >= grade, code + ' → ' + target)
      assert.ok(!prerequisites[code].includes(target), code)
      assert.equal(byPath.get(topicHref(target).slice(2))?.key, 'topic/' + target)
      grade = skill.grade
    }
  }
})
