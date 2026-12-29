import { Check, EllipsisVertical, Plus, Share, SquarePlus } from 'lucide-preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { Modal } from './Modal'
import mark from './assets/mark.svg'
import './home-screen.css'

type InstallPrompt = Event & { prompt(): Promise<unknown> }

// The browser may offer installation on a deep link before the student visits Home.
let offer: InstallPrompt | undefined
let installed = false
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault()
  offer = event as InstallPrompt
})
window.addEventListener('appinstalled', () => {
  installed = true
  offer = undefined
})

export function HomeScreen() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [android, setAndroid] = useState(() => /Android/i.test(navigator.userAgent))
  const [hidden, setHidden] = useState(() => installed ||
    matchMedia('(display-mode: standalone)').matches ||
    !!(navigator as Navigator & { standalone?: boolean }).standalone)
  useEffect(() => {
    const hide = () => setHidden(true)
    window.addEventListener('appinstalled', hide)
    return () => window.removeEventListener('appinstalled', hide)
  }, [])
  if (hidden) return null

  async function add() {
    if (offer) {
      const event = offer
      offer = undefined
      try {
        await event.prompt()
        return
      } catch {
        // An expired prompt can still be followed by manual installation.
      }
    }
    dialog.current?.showModal()
  }

  return (
    <>
      <button class="home-install" onClick={add}>
        <img src={mark} width="44" height="44" alt="" />
        <span>Add to Home Screen<small>Open SpawnPoint Maths in one tap.</small></span>
        <Plus size={21} aria-hidden="true" />
      </button>
      <Modal title="Add to Home Screen" dialogRef={dialog}>
        <div class="install-guide">
          <div class="install-preview">
            <img src={mark} width="52" height="52" alt="" />
            <div><strong>SpawnPoint Maths</strong><p>spawnpointmaths.com</p></div>
          </div>
          <div class="install-platform" role="group" aria-label="Your device">
            <button aria-pressed={!android} onClick={() => setAndroid(false)}>iPhone &amp; iPad</button>
            <button aria-pressed={android} onClick={() => setAndroid(true)}>Android</button>
          </div>
          <ol>
            <li>
              {android ? <EllipsisVertical aria-hidden="true" /> : <Share aria-hidden="true" />}
              {android ? (
                <span>Open this page in <strong>Chrome</strong> and tap the three dots.</span>
              ) : (
                <span>In <strong>Safari</strong>, tap <strong>Share</strong>. You may need to tap ••• first.</span>
              )}
            </li>
            <li>
              <SquarePlus aria-hidden="true" />
              <span>{android ? 'Choose ' : 'Scroll down and tap '}<strong>Add to Home Screen</strong>.
                {android ? ' You may see “Install app” instead.' : ' If it’s missing, select Edit Actions to add it.'}</span>
            </li>
            <li>
              <Check aria-hidden="true" />
              <span>{android ? 'Tap Install or Add to confirm.' : 'If you see “Open as Web App”, leave it on. Tap Add.'}</span>
            </li>
          </ol>
        </div>
      </Modal>
    </>
  )
}
