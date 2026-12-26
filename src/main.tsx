import { createRoot } from 'react-dom/client'
import '@fontsource/vt323'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/600.css'
import './ui/theme.css'
import { App } from './ui/App.tsx'

createRoot(document.getElementById('root')!).render(<App />)
