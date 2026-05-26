import React from 'react'
import { Menu, Wifi, WifiOff, Bell, TrendingUp, Monitor } from 'lucide-react'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCaisseStore } from '../../stores/useCaisseStore'
import { useCaissesStore } from '../../stores/useCaissesStore'
import { useOnlineStatus } from '../../hooks/useOnlineStatus'
import { formatCFA } from '../../utils/formatCFA'
export const Header: React.FC<{onOuvrirMenu:()=>void}> = ({ onOuvrirMenu }) => {
  const { entreprise } = useAuthStore()
  const { caJour } = useCaisseStore()
  const { caisseActive } = useCaissesStore()
  const { isOnline } = useOnlineStatus()
  return (
    <header className="flex items-center gap-3 px-4 py-3 lg:px-6 bg-white border-b border-gray-200/80 shadow-sm flex-shrink-0 z-20">
      <button type="button" onClick={onOuvrirMenu} className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl text-primary-900 hover:bg-primary-50 transition-colors" aria-label="Menu">
        <Menu size={22}/>
      </button>
      <div className="flex-1 min-w-0">
        <h1 className="text-base font-bold text-primary-900 truncate lg:text-lg">{entreprise?.nom ?? 'Caisse Digitale Pro'}</h1>
        {caisseActive ? (
          <div className="flex items-center gap-1.5">
            <Monitor size={11} className="text-success"/>
            <p className="text-[11px] text-success font-semibold truncate">{caisseActive.nom} — {caisseActive.caissierActuelNom}</p>
          </div>
        ) : (
          <p className="text-[11px] text-gray-400 hidden sm:block">Let God Act · Cotonou, Bénin</p>
        )}
      </div>
      <div className="hidden sm:flex items-center gap-2 bg-green-50 border border-green-200 rounded-xl px-3 py-1.5">
        <TrendingUp size={14} className="text-success flex-shrink-0"/>
        <div><p className="text-[10px] text-gray-500 leading-none">CA du jour</p><p className="text-sm font-bold text-success leading-tight mt-0.5">{formatCFA(caJour)}</p></div>
      </div>
      <div title={isOnline?'Connecté':'Hors-ligne'} className={`hidden sm:flex w-8 h-8 items-center justify-center rounded-full ${isOnline?'bg-green-50 text-success':'bg-orange-50 text-warning'}`}>
        {isOnline ? <Wifi size={15}/> : <WifiOff size={15}/>}
      </div>
      <button type="button" className="relative w-10 h-10 flex items-center justify-center rounded-xl text-gray-500 hover:bg-gray-100 transition-colors" aria-label="Notifications">
        <Bell size={20}/>
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger ring-2 ring-white"/>
      </button>
    </header>
  )
}
export default Header
