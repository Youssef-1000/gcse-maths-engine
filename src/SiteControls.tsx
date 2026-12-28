import { House, Moon, Sun } from 'lucide-preact'
import { useLayoutEffect, useState } from 'preact/hooks'

const key = 'spawnpointmaths.theme'
let followsSystem = true
const listeners = new Set<(dark: boolean) => void>()
const isDark = () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'

function apply(dark: boolean) {
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = getComputedStyle(root).getPropertyValue('--page').trim()
  listeners.forEach(update => update(dark))
}

// Both HTML entry points restore the initial choice before first paint.
export function initTheme() {
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  function refresh() {
    try {
      const saved = localStorage.getItem(key)
      followsSystem = saved !== 'dark' && saved !== 'light'
      apply(followsSystem ? system.matches : saved === 'dark')
    } catch {
      apply(followsSystem ? system.matches : isDark())
    }
  }
  refresh()
  system.addEventListener('change', () => {
    if (followsSystem) apply(system.matches)
  })
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) refresh()
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh()
  })
}

function toggleTheme() {
  followsSystem = false
  apply(!isDark())
  try {
    localStorage.setItem(key, isDark() ? 'dark' : 'light')
  } catch {
    // The choice still applies to this visit.
  }
}

export function ThemeButton({ className = 'icon theme' }: { className?: string }) {
  const [dark, setDark] = useState(isDark)
  useLayoutEffect(() => {
    listeners.add(setDark)
    setDark(isDark())
    return () => { listeners.delete(setDark) }
  }, [])
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode'
  const Icon = dark ? Sun : Moon
  return (
    <button class={className} type="button" title={label} aria-label={label} onClick={toggleTheme}>
      <Icon size={20} aria-hidden="true" />
    </button>
  )
}

export function HomeLink() {
  return (
    <a class="site-home" href="./" title="Home" aria-label="Home">
      <House size={20} aria-hidden="true" /><span>Home</span>
    </a>
  )
}
