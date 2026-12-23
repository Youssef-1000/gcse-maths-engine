import { render } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { ChevronDown, LayoutDashboard, Menu, Moon, Search, Sun, X } from 'lucide-preact'
import mark from './assets/mark.svg'
import { Home } from './Home'
import { topics, type Level } from '../engine/index.ts'
import { levels } from './levels'
import { useStudy, type Study } from './state'
import { Dashboard } from './Learning'
import { TopicQuestion } from './TopicQuestion'
import { Topics, TopicPage } from './Topics'
import { genieTopics } from './maths-genie'
import { catalog } from './catalog'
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
  const links = [
    ['home', 'Home'],
    ...(chosen ? [['dashboard', 'Dashboard']] : []),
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
        <a class="brand" href="#home">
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
            <a key={key} href={'#' + key} aria-current={route === key ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <div class="header-tools">
          <a
            class="search"
            href="#search"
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

const pages: Record<string, string> = {
  home: 'SpawnPoint Maths',
  dashboard: 'Dashboard',
  diagnostic: 'Find your level',
  topics: 'Topics',
  search: 'Search topics',
  topic: 'Topic support',
  edexcel: 'Edexcel past questions',
  question: 'Edexcel question',
  drill: 'Topic support',
  exam: 'Exam papers',
  daily: 'Daily warm-up',
  random: 'Random exam questions',
  spicy: 'Spicy Questions',
}

type StudyPageProps = { page: string; slug: string; booklet?: string; study: Study }

function StudyPage({ page, slug, booklet, study }: StudyPageProps) {
  const { level, select } = study
  const legacy = topics.find((t) => t === slug)
  const code = legacy ? catalog[legacy].codes[level] : slug
  const topic = genieTopics.find((t) => t.code === code)
  return (
    <div class="wrap study">
      <div class="row subnav">
        {page === 'dashboard' ? (
          <a href="#home">Home</a>
        ) : (
          <a href="#dashboard">
            <LayoutDashboard size={17} /> Dashboard
          </a>
        )}
        {page !== 'diagnostic' && (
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
        <p role="status">Browser storage unavailable. Your level will last for this visit.</p>
      )}
      {page === 'dashboard' && <Dashboard level={level} />}
      {page === 'exam' && <Papers level={level} />}
      {(page === 'topics' || page === 'search') && <Topics level={level} search={page === 'search'} />}
      {page === 'question' && <TopicQuestion id={slug} />}
      {(page === 'topic' || page === 'drill' || page === 'edexcel') &&
        (topic ? (
          <TopicPage key={topic.code} level={level} topic={topic} booklet={booklet} />
        ) : (
          <Topics level={level} search={false} />
        ))}
      {page === 'random' && <RandomExam key={level} level={level} />}
      {page === 'spicy' && <Spicy />}
      {page === 'daily' && <Daily level={level} />}
      {page === 'diagnostic' && <Diagnostic study={study} />}
    </div>
  )
}

function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || 'home')
  const mounted = useRef(false)
  const study = useStudy()
  const [page, slug, booklet] = route.split('/')
  const home = page === 'home' || !Object.hasOwn(pages, page)
  useEffect(() => {
    const topicTitle = document.querySelector('.topic-page h1')?.textContent
    document.title = home ? pages.home : pages.home + ' • ' + (topicTitle || pages[page])
  }, [route, study.level])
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
  useEffect(() => {
    function navigate() {
      setRoute(location.hash.slice(1) || 'home')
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
        if (location.hash === '#search') document.querySelector<HTMLInputElement>('.find input')?.focus()
        else location.hash = 'search'
      }
    }
    window.addEventListener('hashchange', navigate)
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('keydown', shortcut)
    }
  }, [])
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
          <Home select={study.select} />
        ) : (
          <StudyPage key={route} page={page} slug={slug} booklet={booklet} study={study} />
        )}
      </main>
    </>
  )
}

render(<App />, document.getElementById('app')!)
