import { href, type Section } from './sections'
import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ChevronDown, LayoutDashboard, Menu, Moon, Search, Sun, X } from 'lucide-preact'
import mark from './assets/mark.svg'
import { BoardPicker } from './ExamCountdown'
import { Home } from './Home'
import { currentRoute, followLink, navigate, updateHead } from './navigation'
import type { Level } from '../engine/index.ts'
import { levels } from './levels'
import { useStudy, type Study } from './state'
import { prepareView, views } from './views'
import type { ExamBoard } from './timetables'
import './topics.css'
import './boundaries.css'
import './styles.css'
import './study.css'
import './questions.css'
import './dark.css'

function ThemeButton() {
  const root = document.documentElement
  const [dark, setDark] = useState(root.dataset.theme === 'dark')

  useLayoutEffect(() => {
    root.dataset.theme = dark ? 'dark' : 'light'
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--page').trim()
  }, [dark])

  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  function toggle() {
    const choice = dark ? 'light' : 'dark'
    setDark(!dark)
    try {
      localStorage.setItem('spawnpointmaths.theme', choice)
    } catch {
      // Keep the choice for this visit, including when the header remounts.
    }
  }

  return (
    <button class="icon theme" type="button" title={label} aria-label={label} onClick={toggle}>
      {dark ? <Sun size={21} aria-hidden="true" /> : <Moon size={21} aria-hidden="true" />}
    </button>
  )
}

function Header({ route, chosen }: { route: string; chosen: boolean }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const links: [Section, string][] = [
    ['home', 'Home'],
    ...(chosen ? [['dashboard', 'Dashboard'] as [Section, string]] : []),
    ['topics', 'Topics'],
    ['exam', 'Exam papers'],
  ]
  return (
    <header
      onFocusOut={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false)
      }}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current?.focus()
        }
      }}
    >
      <div class="wrap topbar">
        <a class="brand" href={href('home')}>
          <img src={mark} alt="" />
          SpawnPoint <span>Maths</span>
        </a>
        <button
          class="toggle icon"
          ref={toggle}
          aria-label="Menu"
          aria-controls="primary"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="primary" aria-label="Main" class={open ? 'open' : ''} onClick={() => setOpen(false)}>
          {links.map(([key, name]) => (
            <a key={key} href={href(key)} aria-current={route === key ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <div class="header-tools">
          <a
            class="search"
            href={href('search')}
            aria-label="Search topics"
            onClick={(e) => {
              if (route === 'search') {
                e.preventDefault()
                document.querySelector<HTMLInputElement>('.find input')?.focus()
              }
            }}
          >
            <Search size={19} />
            <span>Search topics</span>
            <kbd>/</kbd>
          </a>
          <ThemeButton />
        </div>
      </div>
    </header>
  )
}

type StudyPageProps = { page: string; slug: string; booklet?: string; study: Study }

function StudyPage({ page, slug, booklet, study }: StudyPageProps) {
  if ((page === 'scroll' || page === 'recall') && views.ScrollRevision)
    return <views.ScrollRevision recall={page === 'recall'} board={study.board} />
  if (page === 'plan' && views.RevisionPlan) return <views.RevisionPlan study={study} />
  if (page === 'connections' && views.Connections) return <views.Connections />
  if (page === 'gauntlet' && views.Gauntlet) return <views.Gauntlet />
  if (page === 'forge' && views.EquationForge) return <views.EquationForge />
  const { level, select, board } = study
  const {
    Learning: Dashboard, Websites, Daily, Boundaries, Papers, RandomExam, Spicy, Quiz: Diagnostic, Topics, TopicPage, TopicQuestion, directory,
  } = views
  const topic = page === 'topic' ? directory?.topicByCode(slug) : undefined
  const international = directory?.internationalByCode.get(slug)
  // A shared topic URL identifies a particular syllabus. Opening the link alone
  // should never overwrite a saved preference.
  const pageBoard = international ? 'igcse' : topic && board === 'igcse' ? 'edexcel' : board
  function changeBoard(next: ExamBoard) {
    study.setBoard(next)
    if (!directory || !topic || (next === 'igcse') === !!international) return
    const target = international ? international.sharedSkill : directory.internationalFor(topic.code)?.code
    if (!target) {
      navigate(href('topics'))
      return
    }
    history.replaceState(history.state, '', directory.topicHref(target))
    window.dispatchEvent(new Event('app-navigation'))
  }
  return (
    <div class="wrap study">
      <div class="row subnav">
        {page === 'dashboard' ? (
          <a href={href('home')}>Home</a>
        ) : (
          <a href={href('dashboard')}>
            <LayoutDashboard size={17} /> Dashboard
          </a>
        )}
        {['dashboard', 'topics', 'search', 'topic'].includes(page) && (
          <BoardPicker board={pageBoard} setBoard={changeBoard} />
        )}
        {page !== 'websites' && page !== 'diagnostic' && page !== 'boundaries' && (
          <label class={'picker tone' + level}>
            <select
              aria-label="Practice level"
              value={study.automatic && study.estimated !== undefined ? 'auto' : level}
              onChange={(e) => {
                const value = e.currentTarget.value
                if (value === 'auto') study.followEstimate()
                else select(Number(value) as Level)
              }}
            >
              {study.estimated !== undefined && (
                <option value="auto">Auto · {levels[study.estimated].name}</option>
              )}
              {levels.map(({ name }, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown size={17} />
          </label>
        )}
      </div>
      {study.temporary && (
        <p role="status">Browser storage unavailable. Your choices will last for this visit.</p>
      )}
      {page === 'websites' && Websites && <Websites />}
      {page === 'dashboard' && Dashboard && <Dashboard level={level} board={board} />}
      {page === 'boundaries' && Boundaries && (
        <Boundaries defaultBoard={board} defaultTier={level >= 2 ? 'Higher' : 'Foundation'} />
      )}
      {page === 'exam' && Papers && <Papers level={level} study={study} />}
      {(page === 'topics' || page === 'search') && Topics && (
        <Topics board={board} level={level} search={page === 'search'} />
      )}
      {page === 'question' && TopicQuestion && <TopicQuestion id={slug} />}
      {page === 'topic' && topic && TopicPage && (
        <TopicPage board={board} key={topic.code} level={level} topic={topic} booklet={booklet} />
      )}
      {page === 'random' && RandomExam && <RandomExam key={level} level={level} />}
      {page === 'spicy' && Spicy && <Spicy />}
      {page === 'daily' && Daily && <Daily level={level} />}
      {page === 'diagnostic' && Diagnostic && <Diagnostic study={study} />}
    </div>
  )
}

function App() {
  const study = useStudy()
  const [route, setRoute] = useState(() => currentRoute(study.level))
  const mounted = useRef(false)
  const navigation = useRef(0)
  const [page, slug, booklet] = route.split('/')
  const home = page === 'home'
  useLayoutEffect(() => updateHead(route), [route])
  useEffect(() => {
    const saved = history.state?.topicList
    const row = saved && document.getElementById('topic-' + saved.code)
    if (row) {
      row.focus({ preventScroll: true })
      row.scrollIntoView({ block: 'center' })
      mounted.current = true
      return
    }
    window.scrollTo(0, 0)
    if (mounted.current || page === 'search')
      document
        .querySelector<HTMLElement>(page === 'search' ? '.find input' : 'main')
        ?.focus({ preventScroll: true })
    mounted.current = true
  }, [route])
  useLayoutEffect(() => {
    async function syncRoute() {
      const request = ++navigation.current
      // Keep the old content in place, but don't apply input to its filters
      // while a new route is loading. Header navigation and Back remain usable.
      const content = document.getElementById('content')!
      content.inert = true
      content.setAttribute('aria-disabled', 'true')
      try {
        await prepareView(new URL(location.href))
        if (request === navigation.current) setRoute(currentRoute(study.level))
      } catch {
        // A new deployment can invalidate a previously cached chunk URL.
        if (request === navigation.current) location.reload()
      } finally {
        if (request === navigation.current) {
          content.inert = false
          content.removeAttribute('aria-disabled')
        }
      }
    }
    function shortcut(e: KeyboardEvent) {
      if (
        !['gauntlet', 'connections', 'scroll', 'recall'].includes(page) && e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.querySelector('dialog[open]') &&
        !document.activeElement?.matches('input,select,textarea')
      ) {
        e.preventDefault()
        if (page === 'search') document.querySelector<HTMLInputElement>('.find input')?.focus()
        else navigate(href('search'))
      }
    }
    document.addEventListener('click', followLink)
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('app-navigation', syncRoute)
    window.addEventListener('keydown', shortcut)
    return () => {
      document.removeEventListener('click', followLink)
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('app-navigation', syncRoute)
      window.removeEventListener('keydown', shortcut)
    }
  }, [page, study.level])
  return (
    <>
      <a
        href="#content"
        class="skip"
        onClick={(e) => {
          e.preventDefault()
          document.querySelector('main')?.focus()
        }}
      >
        Skip to content
      </a>
      {!['gauntlet', 'connections', 'scroll', 'recall'].includes(page) && <Header key={route} route={home ? 'home' : page} chosen={study.chosen} />}
      <main id="content" tabIndex={-1}>
        {home ? (
          <Home study={study} />
        ) : (
          <StudyPage key={route} page={page} slug={slug} booklet={booklet} study={study} />
        )}
      </main>
    </>
  )
}

// Freeze the build's relative base before pushState changes the current path.
document.querySelector('base')!.href = document.baseURI
const root = document.getElementById('app')!
async function start() {
  const url = location.href
  try {
    await prepareView(new URL(url))
  } catch {
    // Leave the generated HTML and its resource links usable if offline.
    const retry = document.createElement('button')
    retry.textContent = 'Retry loading this page'
    retry.onclick = () => location.reload()
    root.prepend(retry)
    return
  }
  if (url !== location.href) return void start()
  root.replaceChildren()
  render(<App />, root)
}
void start()
