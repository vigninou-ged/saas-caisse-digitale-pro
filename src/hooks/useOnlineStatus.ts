import { useState, useEffect } from 'react'
import { syncVentesOffline } from '../utils/syncOffline'

export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [ventesEnAttente, setVentesEnAttente] = useState(0)

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true)
      const nb = await syncVentesOffline()
      setVentesEnAttente(0)
      if (nb > 0) {
        // Toast géré à l'extérieur via événement custom
        window.dispatchEvent(new CustomEvent('sync-complete', { detail: { nb } }))
      }
    }
    const handleOffline = () => {
      setIsOnline(false)
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return { isOnline, ventesEnAttente }
}
