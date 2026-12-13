import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import './dashboard.css'
import './complaints.css'
import './warden.css'
import './refinement.css'
import './custom.css'
import './ui.css'
import './public.css'
import './landing.css'
import './student.css'
import './cursor.css'
import App from './App.jsx'
import { getThemeSync } from './utils/storage'

// Apply the saved theme before the first paint so there is no light-mode flash.
document.documentElement.setAttribute('data-theme', getThemeSync())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
