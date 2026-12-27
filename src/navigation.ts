import { topics, type Level } from '../engine/index.ts'
import { catalog } from './catalog'
import { metadata } from './sections'
import { views, viewForPath, sectionsByKey, sectionsByPath } from './views'

export function navigate(url: string, state: unknown = null) {
  history.pushState(state, '', url)
  window.dispatchEvent(new Event('app-navigation'))
}

export function followLink(e: MouseEvent) {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return
  const link = e.target instanceof Element && e.target.closest('a')
  if (!link || link.target || link.hasAttribute('download') || !link.href.startsWith(document.baseURI))
    return
  const path = link.pathname.slice(new URL(document.baseURI).pathname.length)
  if (!viewForPath(path)) return
  e.preventDefault()
  if (link.href !== location.href) navigate(link.href)
  else if (link.closest('header')) window.scrollTo(0, 0)
}

// Resolve old bookmarks against the student's level once, without adding a Back step.
export function currentRoute(level: Level) {
  const byPath = views.directory?.byPath ?? sectionsByPath
  const byKey = views.directory?.byKey ?? sectionsByKey
  if (
    location.hash &&
    location.hash !== '#content' &&
    location.pathname === new URL(document.baseURI).pathname
  ) {
    const [page, slug, booklet] = location.hash.slice(1).split('/')
    let path = './' + (byKey.get(page)?.path ?? '')
    if (['topic', 'edexcel', 'drill'].includes(page)) {
      const legacy = topics.find((t) => t === slug)
      const code = legacy ? catalog[legacy].codes[level] : slug
      path = byKey.has('topic/' + code) ? views.directory!.topicHref(code, Number(booklet) - 1) : './topics/'
    } else if (page === 'question') {
      const question = byKey.get('question/' + slug)
      if (!question) return 'question/invalid'
      path = './' + question.path
    }
    history.replaceState(null, '', path)
  }
  const path = location.pathname.slice(new URL(document.baseURI).pathname.length)
  const key = byPath.get(path.replace(/index\.html$/, ''))?.key ?? 'home'
  const booklet = views.directory?.bookletNumber(key, new URLSearchParams(location.search).get('booklet'))
  return booklet ? key + '/' + booklet : key
}

export function updateHead(route: string) {
  const page = (views.directory?.byKey ?? sectionsByKey).get(route.split('/').slice(0, 2).join('/'))
  if (!page) return
  const { title, url, tags, resource, image } = metadata(page)
  document.getElementById('learning-resource')?.remove()
  document.querySelector('meta[property="og:image"]')?.remove()
  if (image) {
    const tag = document.createElement('meta')
    tag.setAttribute('property', 'og:image')
    tag.content = image
    document.head.append(tag)
  }
  if (resource) {
    const data = document.createElement('script')
    data.type = 'application/ld+json'
    data.id = 'learning-resource'
    data.textContent = resource
    document.head.append(data)
  }
  document.title = title
  document.querySelector<HTMLLinkElement>('link[rel="canonical"]')!.href = url
  for (const [name, value] of Object.entries(tags)) {
    const attr = name.startsWith('og:') ? 'property' : 'name'
    document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`)!.content = value
  }
}
