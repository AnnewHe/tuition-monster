import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { applyMotionTokens } from './config/motion.ts'
import App from './App.tsx'
import './index.css'

applyMotionTokens()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
