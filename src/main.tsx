import { href, topicHref, type Section } from './routes'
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
import { Dashboard } from './Learning'
import { TopicQuestion } from './TopicQuestion'
import { Topics, TopicPage } from './Topics'
import { allTopics, internationalByCode, internationalFor } from './igcse-topics'
import type { ExamBoard } from './timetables'
import { Boundaries } from './Boundaries'
import { Papers } from './Papers'
import { RandomExam } from './RandomExam'
import { Spicy } from './Spicy'
import { Daily } from './Daily'
import { Diagnostic } from './Quiz'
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
  const { level, select, board } = study
  const topic = page === 'topic' ? allTopics.find((t) => t.code === slug) : undefined
  const international = internationalByCode.get(slug)
  // A shared topic URL identifies a particular syllabus. Opening the link alone
  // should never overwrite a saved preference.
  const pageBoard = international ? 'igcse' : topic && board === 'igcse' ? 'edexcel' : board
  function changeBoard(next: ExamBoard) {
    study.setBoard(next)
    if (!topic || (next === 'igcse') === !!international) return
    const target = international ? international.sharedSkill : internationalFor(topic.code)?.code
    if (!target) {
      navigate(href('topics'))
      return
    }
    history.replaceState(history.state, '', topicHref(target))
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
        {page !== 'diagnostic' && page !== 'boundaries' && (
          <label class={'picker tone' + level}>
            <select
              aria-label="Practice level"
              value={level}
              onChange={(e) => select(Number(e.currentTarget.value) as Level)}
            >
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
      {page === 'dashboard' && <Dashboard level={level} board={board} />}
      {page === 'boundaries' && <Boundaries defaultBoard={board} defaultTier={level >= 2 ? 'Higher' : 'Foundation'} />}
      {page === 'exam' && <Papers level={level} study={study} />}
      {(page === 'topics' || page === 'search') && <Topics board={board} level={level} search={page === 'search'} />}
      {page === 'question' && <TopicQuestion id={slug} />}
      {page === 'topic' &&
        (topic ? (
          <TopicPage board={board} key={topic.code} level={level} topic={topic} booklet={booklet} />
        ) : (
          <Topics board={board} level={level} search={false} />
        ))}
      {page === 'random' && <RandomExam key={level} level={level} />}
      {page === 'spicy' && <Spicy />}
      {page === 'daily' && <Daily level={level} />}
      {page === 'diagnostic' && <Diagnostic study={study} />}
    </div>
  )
}

function App() {
  const study = useStudy()
  const [route, setRoute] = useState(() => currentRoute(study.level))
  const mounted = useRef(false)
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
    function syncRoute() {
      setRoute(currentRoute(study.level))
    }
    function shortcut(e: KeyboardEvent) {
      if (
        e.key === '/' &&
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
      <Header key={route} route={home ? 'home' : page} chosen={study.chosen} />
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
root.replaceChildren()
render(<App />, root)
