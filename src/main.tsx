import { render } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { ChevronDown, LayoutDashboard, Menu, Search, X } from 'lucide-preact'
import mark from './assets/mark.svg'
import { Home } from './Home'
import { topics, type Level } from '../engine/index.ts'
import { levels } from './levels'
import { useStudy, type Study } from './state'
import { Dashboard, Topics, TopicPage, Roadmap } from './Learning'
import { Papers } from './Papers'
import { Practice } from './Practice'
import './styles.css'
import './study.css'

function Header({ route, chosen }: { route: string; chosen: boolean }) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const links = [
    ['home', 'Home'],
    ...(chosen ? [['dashboard', 'Dashboard']] : []),
    ['topics', 'Topics'],
    ['practice', 'Practice'],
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
          SpawnPoint<span>Maths</span>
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
        <a class="search" href="#search" aria-label="Search topics">
          <Search size={19} />
          <span>Search topics</span>
          <kbd>/</kbd>
        </a>
      </div>
    </header>
  )
}

const pages: Record<string, string> = {
  home: 'Free GCSE maths revision',
  dashboard: 'Dashboard',
  diagnostic: 'Find your level',
  practice: 'Custom practice',
  topics: 'Topics',
  search: 'Search topics',
  topic: 'Topic support',
  drill: 'Practice',
  exam: 'Exam papers',
  roadmap: 'Revision roadmap',
  daily: 'Daily warm-up',
  challenge: 'Challenge yourself',
}

function StudyPage({ page, slug, study }: { page: string; slug: string; study: Study }) {
  const { level, select } = study
  const topic = topics.find((t) => t === slug)
  const quiz = ['daily', 'drill', 'practice', 'challenge', 'diagnostic'].includes(page)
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
        <p role="status">Browser storage unavailable. Your progress will last for this visit.</p>
      )}
      {page === 'dashboard' && <Dashboard {...study} />}
      {page === 'roadmap' && <Roadmap {...study} />}
      {page === 'exam' && <Papers key={level} level={level} />}
      {(page === 'topics' || page === 'search') && (
        <Topics level={level} select={select} search={page === 'search'} />
      )}
      {page === 'topic' && topic && <TopicPage level={level} topic={topic} select={select} />}
      {quiz && (
        <Practice
          key={page === 'diagnostic' ? 'diagnostic' : level}
          study={study}
          mode={page}
          topic={topic}
        />
      )}
    </div>
  )
}

function App() {
  const [route, setRoute] = useState(location.hash.slice(1) || 'home')
  const mounted = useRef(false)
  const study = useStudy()
  const [page, slug] = route.split('/')
  const home =
    page === 'home' ||
    !Object.hasOwn(pages, page) ||
    (['topic', 'drill'].includes(page) && !topics.some((t) => t === slug))
  useEffect(() => {
    document.title = 'SpawnPointMaths • ' + pages[home ? 'home' : page]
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
          <StudyPage key={route} page={page} slug={slug} study={study} />
        )}
      </main>
      <footer>
        <div class="wrap row">
          <span>© SpawnPointMaths</span>
          <span>Free GCSE maths revision · No account needed</span>
        </div>
      </footer>
    </>
  )
}

render(<App />, document.getElementById('app')!)
