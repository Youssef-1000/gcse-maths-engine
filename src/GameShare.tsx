import { useState } from 'preact/hooks'
import { Copy, Share2 } from 'lucide-preact'

export function Share({ text }: { text: string }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('Result copied')
    } catch {
      setStatus('Select and copy your result')
    }
  }
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text })
        return
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return
      }
    }
    await copy()
  }
  return (
    <div class="ef-share">
      <button class="ef-action" onClick={share}><Share2 size={18} aria-hidden="true" />Share result</button>
      <button class="ef-quiet" onClick={copy} aria-label="Copy result" title="Copy result"><Copy size={18} /></button>
      <div role="status">{status}</div>
      {status.startsWith('Select') && <textarea readOnly aria-label="Result to copy" rows={5}
        onFocus={e => e.currentTarget.select()} value={text} />}
    </div>
  )
}
