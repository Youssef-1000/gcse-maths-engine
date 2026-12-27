import { useEffect, useRef, useState } from 'preact/hooks'
import { Check, Link2 } from 'lucide-preact'
import { site } from './sections'

export function CopyLink({ path }: { path: string }) {
  const [state, setState] = useState<'ready' | 'copied' | 'manual'>('ready')
  const input = useRef<HTMLInputElement>(null)
  const url = new URL(path, site).href
  useEffect(() => setState('ready'), [url])
  useEffect(() => {
    if (state === 'manual') input.current?.select()
    if (state !== 'copied') return
    const id = window.setTimeout(() => setState('ready'), 2500)
    return () => window.clearTimeout(id)
  }, [state])
  if (typeof window === 'undefined') return null

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setState('copied')
    } catch {
      setState('manual')
      input.current?.select()
    }
  }

  return (
    <div class="copy-link">
      <button class="text-button" type="button" onClick={copy} aria-live="polite">
        {state === 'copied' ? <Check size={17} aria-hidden="true" /> : <Link2 size={17} aria-hidden="true" />}
        <span>{state === 'copied' ? 'Copied!' : 'Copy link'}</span>
      </button>
      {state === 'manual' && (
        <label>Copy this link manually
          <input ref={input} readOnly value={url} onClick={e => e.currentTarget.select()} />
        </label>
      )}
    </div>
  )
}
