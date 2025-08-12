import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

declare global {
  interface Window { __APP_CONFIG__?: { apiBase: string } }
}

// Load runtime config (allows changing API base without rebuild)
fetch('/config.json')
  .then(r => r.json())
  .then(cfg => {
    window.__APP_CONFIG__ = cfg;
    createRoot(document.getElementById('root')!).render(<App />)
  })
  .catch(() => {
    window.__APP_CONFIG__ = { apiBase: '/api' };
    createRoot(document.getElementById('root')!).render(<App />)
  });
