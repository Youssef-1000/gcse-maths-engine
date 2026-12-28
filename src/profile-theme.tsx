import { render } from 'preact'
import { initTheme, ThemeButton } from './SiteControls'

initTheme()
render(<ThemeButton />, document.getElementById('profile-theme')!)
