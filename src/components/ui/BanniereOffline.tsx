import React from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
export const BanniereOffline: React.FC = () => {
  const { isOnline } = useOnlineStatus()
  if (isOnline) return null
  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-warning text-white text-center py-2 text-sm font-semibold flex items-center justify-center gap-2">
      <span>📴</span>
      <span>Mode hors-ligne — les ventes sont sauvegardées localement</span>
    </div>
  )
}
export default BanniereOffline
