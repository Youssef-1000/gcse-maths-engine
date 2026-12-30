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
      const normalZoom = !viewport || Math.abs(viewport.scale - 1) < 0.01
      const height = viewport?.height ?? window.innerHeight
      const input = app.querySelector<HTMLInputElement>('.sr-input input:focus')
      const inset = window.innerHeight - height
      // Keep the form still between blur and the keyboard closing on a Check tap.
      const wasOpen = app.hasAttribute('data-keyboard')
      const keyboard = normalZoom && !!app.querySelector('.sr-input') && (
        (inset > 80 && (!!input || wasOpen)) ||
        (!!input && height < (touch ? 540 : 460))
      )
      app.toggleAttribute('data-keyboard', keyboard)
      app.style.height = normalZoom && inset > 1 ? Math.floor(height) + 'px' : ''
      app.style.marginTop = normalZoom && viewport && viewport.offsetTop > 0 ? viewport.offsetTop + 'px' : ''
      // Start at the prompt on entry and restore it on dismissal. Let users
      // scroll a long question without viewport pan events chasing the field.
      const card = app.querySelector<HTMLElement>('.sr-viewport')
      if (card && keyboard !== wasOpen && !app.querySelector('.sr-feedback')) card.scrollTop = 0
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
    return () => {
      cancelAnimationFrame(frame)
      viewport?.removeEventListener('resize', schedule)
      viewport?.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      app.removeEventListener('focusin', update)
      app.removeEventListener('focusout', schedule)
    }
  }, [])
  return root
}
