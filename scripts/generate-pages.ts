import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer, type Manifest } from 'vite'
import { activityFor } from '../src/sections.ts'
import { byKey, byPath, metadata, pages, site, type Page } from '../src/routes.ts'

if (pages.length !== byPath.size || pages.length !== byKey.size) throw Error('Duplicate page URL or ID')
const template = readFileSync('dist/index.html', 'utf8')

// Start the requested activity's scripts alongside the app, even on deep links.
// Use Vite's static import graph only, so optional activities stay on demand.
const manifest: Manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))

function preloadLinks(page: Page) {
  const activity = activityFor(page.key.split('/')[0])
  if (!activity) return ''
  const files = new Set<string>()
  function visit(key: string) {
    const chunk = manifest[key]
    if (!chunk) throw Error('Missing script in Vite manifest: ' + key)
    if (chunk.isEntry || files.has(chunk.file)) return
    files.add(chunk.file)
    chunk.imports?.forEach(visit)
  }
  visit('src/' + activity + '.tsx')
  // Vite already preloads the shared dependencies of the entry point.
  return [...files]
    .filter(file => !template.includes('href="./' + file + '"'))
    .map((file) => '<link rel="modulepreload" fetchpriority="low" crossorigin href="./' + file + '">')
    .join('')
}

const escape = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function html(page: Page, content: string) {
  const { title, url, tags, resource, image } = metadata(page)
  const base = '../'.repeat(page.path.split('/').length - 1) || './'
  const scripts = preloadLinks(page)
  // On activity pages let the stylesheet request the font normally. On slow
  // connections an early font request competes with the CSS and activity scripts.
  const shell = scripts ? template.replace(/\s*<link rel="preload" as="font"[^>]+>/, '') : template
  let document = shell
    .replace('<base href="/"', '<base href="' + base + '"')
    .replace('</head>', scripts + '</head>')
    .replace('<title>SpawnPoint Maths</title>', '<title>' + escape(title) + '</title>')
    .replace('rel="canonical" href="' + site + '"', 'rel="canonical" href="' + url + '"')
  for (const [name, value] of Object.entries(tags)) {
    const pattern = new RegExp('((?:name|property)="' + name + '"\\s+content=")[^"]*"')
    if (!pattern.test(document)) throw Error('Missing metadata field ' + name)
    document = document.replace(pattern, (_, prefix) => prefix + escape(value) + '"')
  }
  if (
    !document.includes('rel="canonical" href="' + url + '"') ||
    !document.includes('<base href="' + base + '"')
  )
    throw Error('Invalid page template for ' + page.path)
  if (image) {
    document = document.replace('</head>', '<meta property="og:image" content="' + escape(image) + '"></head>')
  }
  if (resource) {
    document = document.replace(
      '</head>',
      () => '<script type="application/ld+json" id="learning-resource">' + resource + '</script></head>',
    )
  }
  if (!content.includes('<h1') || !document.includes('<div id="app"></div>'))
    throw Error('Missing static content for ' + page.path)
  return document.replace('<div id="app"></div>', () => '<div id="app">' + content + '</div>')
}

// Use Vite's JSX and asset handling at build time only. GitHub Pages serves files directly.
const vite = await createServer({
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
})
try {
  const { staticContent } = await vite.ssrLoadModule('/scripts/static-content.tsx')
  const urls = [site + 'youssef-bentley/']
  for (const page of pages) {
    const dir = 'dist/' + page.path
    mkdirSync(dir, { recursive: true })
    writeFileSync(dir + 'index.html', html(page, staticContent(page)))
    if (!['search', 'dashboard', 'question'].includes(page.key.split('/')[0]))
      urls.push(site + page.path)
  }
  writeFileSync(
    'dist/sitemap.xml',
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map((url) => '  <url><loc>' + url + '</loc></url>'),
      '</urlset>',
      '',
    ].join('\n'),
  )
  console.log('Generated', pages.length, 'pages and', urls.length, 'sitemap entries')
} finally {
  await vite.close()
}
