import React from 'react'
import { NavLink } from 'react-router-dom'
import { ShoppingCart, Package, Users, BarChart2, FileText } from 'lucide-react'
import { useCaisseStore } from '../../stores/useCaisseStore'
import { useProduitsStore } from '../../stores/useProduitsStore'
import { useClientsStore } from '../../stores/useClientsStore'
import { usePermissions } from '../../hooks/usePermissions'
export const BottomNav: React.FC<{cheminActuel:string}> = ({ cheminActuel }) => {
  const { panier } = useCaisseStore()
  const { getProduitsEnRupture } = useProduitsStore()
  const { clients } = useClientsStore()
  const { peutVoirRapports } = usePermissions()
  const nbArticles = panier.reduce((a,l) => a+l.quantite, 0)
  const nbRuptures = getProduitsEnRupture().length
  const nbCredits  = clients.filter(c => c.soldeDu > 0).length
  const ONGLETS = [
    { chemin:'/caisse',   icone:<ShoppingCart size={22}/>, label:'Caisse',  badge:nbArticles||0 },
    { chemin:'/stocks',   icone:<Package size={22}/>,      label:'Stocks',  badge:nbRuptures, badgeVariant:'danger' as const },
    { chemin:'/clients',  icone:<Users size={22}/>,        label:'Clients', badge:nbCredits, badgeVariant:'warning' as const },
    { chemin:'/rapports', icone:<BarChart2 size={22}/>,    label:'Rapports',badge:0, visible:peutVoirRapports },
    { chemin:'/factures', icone:<FileText size={22}/>,     label:'Factures',badge:0 },
  ].filter(o => o.visible !== false)
  const badgeCls: Record<string,string> = { danger:'bg-danger', warning:'bg-warning', success:'bg-success' }
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch bg-white border-t border-gray-200 shadow-[0_-2px_12px_0_rgba(26,58,92,0.08)]">
      {ONGLETS.map(o => {
        const actif = cheminActuel.startsWith(o.chemin)
        return (
          <NavLink key={o.chemin} to={o.chemin} className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 min-h-[56px] transition-colors select-none relative">
            <span className={`flex items-center justify-center w-10 h-6 rounded-full transition-all ${actif?'bg-primary-100 text-primary-900':'text-gray-400'}`}>{o.icone}</span>
            {o.badge > 0 && <span className={`absolute top-1 right-[calc(50%-22px)] text-[9px] font-bold text-white px-1 rounded-full min-w-[14px] text-center ${badgeCls[o.badgeVariant??'danger'] ?? 'bg-danger'}`}>{o.badge}</span>}
            <span className={`text-[10px] font-semibold tracking-wide ${actif?'text-primary-900':'text-gray-400'}`}>{o.label}</span>
          </NavLink>
        )
      })}
    </div>
  )
}
export default BottomNav
