import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App/>
  </React.StrictMode>
)

// Enregistrement Service Worker PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      console.log('[PWA] SW enregistré:', reg.scope)
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing
        newWorker?.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            // Notifier via événement custom (pas d'import toast ici)
            window.dispatchEvent(new CustomEvent('sw-update'))
          }
        })
      })
    } catch (err) {
      console.error('[PWA] Erreur SW:', err)
    }
  })
}

// Écouter les événements de sync et mise à jour SW
window.addEventListener('sync-complete', (e) => {
  const nb = (e as CustomEvent<{nb:number}>).detail.nb
  console.log(`[Sync] ${nb} vente(s) synchronisée(s)`)
})
