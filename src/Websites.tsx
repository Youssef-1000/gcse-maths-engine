import { useState } from 'preact/hooks'
import { ArrowUpRight, BookOpen, CalendarDays, FileText, PenLine, Flame, Calculator, Ruler } from 'lucide-preact'
import { categories, websitesFor } from './websites'
import { CopyLink } from './CopyLink'
import { href } from './sections'

const icons = {
  book: BookOpen, calendar: CalendarDays, paper: FileText, pen: PenLine,
  flame: Flame, calculator: Calculator, ruler: Ruler,
}

export function Websites() {
  const [filter, setFilter] = useState('')
  const results = websitesFor(filter)
  return (
    <div class="directory">
      <div class="share-row">
        <h1>Recommended websites</h1>
        <CopyLink path={href('websites')} />
      </div>
      <p>Teachers, creators and exam boards make these free maths resources available.
        Choose what you’d like to practise and we’ll take you straight to their websites.</p>
      {typeof window !== 'undefined' && (
        <div class="directory-filter">
          <label>
            I’m looking for
            <select value={filter} onChange={(e) => setFilter(e.currentTarget.value)}>
              <option value="">All resources</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <span role="status">{results.length} {results.length === 1 ? 'website' : 'websites'}</span>
        </div>
      )}
      <div class="directory-grid">
        {results.map(({ provider, homepage, action, course, description, categories, url, shortcuts, icon, tone }) => {
          const Icon = icons[icon]
          return (
            <article key={provider} class={'panel tone' + tone}>
              <div class="provider-heading">
                <span class="badge"><Icon aria-hidden="true" /></span>
                <div>
                  <h2>
                    <a href={homepage} target="_blank" rel="noopener noreferrer">
                      {provider} <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </h2>
                  <span>{course}</span>
                </div>
              </div>
              <p>{description}</p>
              <ul>{categories.map((category) => <li key={category}>{category}</li>)}</ul>
              <div class="provider-actions">
                <a class="button" href={url} target="_blank" rel="noopener noreferrer">
                  {action} <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                {shortcuts?.map((link) => (
                  <a key={link.url} class="text-button" href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label} <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </article>
          )
        })}
      </div>
      <p class="pdf-note">Links open in a new tab. Each provider owns its resources. SpawnPoint Maths is independent.</p>
    </div>
  )
}
