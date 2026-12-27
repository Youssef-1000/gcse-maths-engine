import { activityFor, sectionPages } from './sections'

// Keep the level picker eager. Load activity data only on its own routes.
const loaders = {
  Learning: () => import('./Learning').then(m => m.Dashboard),
  ScrollRevision: () => import('./ScrollRevision').then(m => m.ScrollRevision),
  RevisionPlan: () => import('./RevisionPlan').then(m => m.RevisionPlan),
  Connections: () => import('./Connections').then(m => m.Connections),
  Gauntlet: () => import('./Gauntlet').then(m => m.Gauntlet),
  EquationForge: () => import('./EquationForge').then((m) => m.EquationForge),
  Websites: () => import('./Websites').then((m) => m.Websites),
  Daily: () => import('./Daily').then((m) => m.Daily),
  Boundaries: () => import('./Boundaries').then((m) => m.Boundaries),
  Papers: () => import('./Papers').then((m) => m.Papers),
  RandomExam: () => import('./RandomExam').then((m) => m.RandomExam),
  Spicy: () => import('./Spicy').then((m) => m.Spicy),
  Quiz: () => import('./Quiz').then((m) => m.Diagnostic),
  Topics: () => import('./Topics').then((m) => m.Topics),
  TopicPage: () => import('./TopicPage').then((m) => m.TopicPage),
  TopicQuestion: () => import('./TopicQuestion').then((m) => m.TopicQuestion),
  directory: () => import('./routes'),
}

type Modules = { [K in keyof typeof loaders]: Awaited<ReturnType<typeof loaders[K]>> }
export const views: Partial<Modules> = {}

async function load(key: keyof Modules) {
  if (!views[key]) Object.assign(views, { [key]: await loaders[key]() })
}

export const sectionsByPath = new Map(sectionPages.map((page) => [page.path, page]))
export const sectionsByKey = new Map(sectionPages.map((page) => [page.key, page]))

export function viewForPath(path: string) {
  if (path.startsWith('topics/') && path !== 'topics/') return 'topic'
  if (path.startsWith('past-papers/edexcel/')) return 'question'
  return sectionsByPath.get(path)?.key
}

// Resolve imports before changing the rendered route so focus and Back restoration
// run against the finished page. Old topic bookmarks can fall back to the list.
export async function prepareView(url: URL) {
  const path = url.pathname.slice(new URL(document.baseURI).pathname.length).replace(/index\.html$/, '')
  const hash = !path && url.hash.slice(1).split('/')[0]
  const legacyTopic = hash === 'drill' || hash === 'edexcel' || hash === 'topic'
  const page = legacyTopic ? 'topic' : hash || viewForPath(path)
  const activity = page && activityFor(page)
  if (!activity) return
  await Promise.all([
    load(activity),
    (page === 'topic' || page === 'question') && load('directory'),
    legacyTopic && load('Topics'),
  ])
}
