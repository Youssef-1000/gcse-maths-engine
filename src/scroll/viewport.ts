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
    let fullHeight = window.innerHeight
    let width = window.innerWidth
    function update() {
      const normalZoom = !viewport || Math.abs(viewport.scale - 1) < 0.01
      const height = viewport?.height ?? window.innerHeight
      const input = app.querySelector<HTMLInputElement>('.sr-input input:focus')
      // Some browsers resize the layout viewport as well, leaving no inset.
      // Compare with the height before focus, but never across a rotation.
      if (!input || width !== window.innerWidth) {
        fullHeight = window.innerHeight
        width = window.innerWidth
      }
      const inset = window.innerHeight - height
      // Keep the form still between blur and the keyboard closing on a Check tap.
      const wasOpen = app.hasAttribute('data-keyboard')
      const keyboard = normalZoom && !!app.querySelector('.sr-input') && (
        (inset > 80 && (!!input || wasOpen)) ||
        (!!input && (fullHeight - height > 80 || height < (touch ? 540 : 460)))
      )
      app.toggleAttribute('data-keyboard', keyboard)
      app.style.height = normalZoom && (keyboard || inset > 1) ? Math.floor(height) + 'px' : ''
      app.style.marginTop = normalZoom && viewport && viewport.offsetTop > 0 ? viewport.offsetTop + 'px' : ''
      // Start at the prompt on entry and restore it on dismissal. Let users
      // scroll a long question without viewport pan events chasing the field.
      const card = app.querySelector<HTMLElement>('.sr-viewport')
      if (card && keyboard !== wasOpen && !app.querySelector('.sr-feedback')) card.scrollTop = 0
      if (!normalZoom || !input || !card) return

      // Keep the caret visible if the browser pans a second time, or typing
      // resumes after scrolling up to reread a question. Only move the feed.
      if (input.form?.scrollTop) input.form.scrollTop = 0
      const field = input.getBoundingClientRect()
      const bounds = card.getBoundingClientRect()
      if (field.bottom > bounds.bottom) card.scrollTop += field.bottom - bounds.bottom + 4
      else if (field.top < bounds.top) card.scrollTop -= bounds.top - field.top + 4
    }
    function schedule() {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        update()
      })
    }
    update()
    viewport?.addEventListener('resize', schedule)
    viewport?.addEventListener('scroll', schedule)
    window.addEventListener('resize', schedule)
    // Enter the compact layout immediately if the browser is already short.
    app.addEventListener('focusin', update)
    app.addEventListener('focusout', schedule)
    app.addEventListener('input', schedule)
    return () => {
      cancelAnimationFrame(frame)
      viewport?.removeEventListener('resize', schedule)
      viewport?.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      app.removeEventListener('focusin', update)
      app.removeEventListener('focusout', schedule)
      app.removeEventListener('input', schedule)
    }
  }, [])
  return root
}
