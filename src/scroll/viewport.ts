import { useLayoutEffect, useRef } from 'preact/hooks'

// The software keyboard can pan or shorten the visual viewport without changing
// 100dvh. Follow it only at normal zoom, leaving pinch zoom under browser control.
export function useFeedViewport() {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const app = root.current!
    const viewport = window.visualViewport
    const touch = navigator.maxTouchPoints > 0
    let frame = 0
    function update() {
      frame = 0
      const normalZoom = !viewport || Math.abs(viewport.scale - 1) < 0.01
      const height = viewport?.height ?? window.innerHeight
      const input = app.querySelector<HTMLInputElement>('.sr-input input:focus')
      const inset = window.innerHeight - height
      // Keep the form still between blur and the keyboard closing on a Check tap.
      const keyboard = normalZoom && (
        (inset > 80 && (!!input || app.hasAttribute('data-keyboard'))) ||
        (touch && !!input && height < 540)
      )
      app.toggleAttribute('data-keyboard', keyboard)
      app.style.height = normalZoom && inset > 1 ? Math.floor(height) + 'px' : ''
      app.style.marginTop = normalZoom && viewport && viewport.offsetTop > 0 ? viewport.offsetTop + 'px' : ''
      if (!normalZoom || !input) return

      // Also handle a resized desktop window, where there may be no keyboard inset.
      // Scroll just the question, keeping Check and the maths keys with the field.
      const card = input.closest<HTMLElement>('.sr-viewport')!
      const bounds = card.getBoundingClientRect()
      const form = input.form!.getBoundingClientRect()
      const top = form.top - bounds.top - 10
      const bottom = form.bottom - bounds.bottom + 10
      if (top < 0) card.scrollTop += top
      else if (bottom > 0) card.scrollTop += Math.min(top, bottom)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    viewport?.addEventListener('resize', schedule)
    viewport?.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    app.addEventListener('focusin', schedule)
    app.addEventListener('focusout', schedule)
    return () => {
      cancelAnimationFrame(frame)
      viewport?.removeEventListener('resize', schedule)
      viewport?.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      app.removeEventListener('focusin', schedule)
      app.removeEventListener('focusout', schedule)
    }
  }, [])
  return root
}
