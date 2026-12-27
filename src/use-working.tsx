import { useEffect, useState } from 'preact/hooks'
import type { Exercise, Explanation } from './exercise-catalogue'

const pending = new Map<string, Promise<Record<number, Explanation>>>()

function paper(file: string) {
  const cached = pending.get(file)
  if (cached) return cached
  const request = fetch(new URL(file, document.baseURI)).then(async (response) => {
    if (!response.ok) throw Error('Working unavailable')
    return response.json()
  }).catch((error) => {
    pending.delete(file)
    throw error
  })
  pending.set(file, request)
  return request
}

// A late response from a previous question must never reveal its answer.
export function useWorking(q: Exercise | undefined, requested: boolean) {
  const [result, setResult] = useState<{ id: string; data?: Explanation }>()
  const [retry, setRetry] = useState(0)
  const loaded = q && ('steps' in q ? q : result?.id === q.id ? result.data : undefined)
  useEffect(() => {
    if (!requested || !q || !('file' in q) || loaded) return
    let current = true
    paper(q.file).then((entries) => {
      const data = entries[q.number]
      if (!data?.steps?.length || !data.answer || (q.hasHint && !data.hint)) {
        pending.delete(q.file)
        throw Error('Missing explanation')
      }
      if (current) setResult({ id: q.id, data })
    }).catch(() => {
      if (current) setResult({ id: q.id })
    })
    return () => { current = false }
  }, [q, requested, loaded, retry])

  const status = q && !loaded && requested && (
    result?.id === q.id
      ? <div role="alert">Couldn’t load the working.{' '}
          <button class="text-button" onClick={() => { setResult(undefined); setRetry(retry + 1) }}>
            Try again
          </button>
        </div>
      : <p role="status">Loading working…</p>
  )
  return { loaded, status }
}
