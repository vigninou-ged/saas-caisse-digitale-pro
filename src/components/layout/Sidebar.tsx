import React from 'react'
import { NavLink } from 'react-router-dom'
import { ShoppingCart, Package, Users, BarChart2, FileText, Settings, LogOut, Zap, Monitor, LayoutDashboard } from 'lucide-react'
import { useAuthStore } from '../../stores/useAuthStore'
import { usePermissions } from '../../hooks/usePermissions'
import { useCaisseStore } from '../../stores/useCaisseStore'
import { useProduitsStore } from '../../stores/useProduitsStore'
import { useClientsStore } from '../../stores/useClientsStore'
import { useCaissesStore } from '../../stores/useCaissesStore'

interface NavItem {
  chemin: string
  icone: React.ReactNode
  label: string
  groupe: string
  visible: boolean
  badge?: number
  badgeVariant?: 'danger' | 'warning' | 'success' | 'gold'
}

interface Props { cheminActuel: string; onNaviguer?: () => void }

export const Sidebar: React.FC<Props> = ({ cheminActuel, onNaviguer }) => {
  const { logout, entreprise } = useAuthStore()
  const { peutVoirDashboard, peutVoirRapports, peutVoirParametres, peutVoirGestionCaisses } = usePermissions()
  const { panier } = useCaisseStore()
  const { getProduitsEnRupture } = useProduitsStore()
  const { clients } = useClientsStore()
  const { getCaissesOccupees } = useCaissesStore()

  const nbArticles   = panier.reduce((a,l) => a + l.quantite, 0)
  const nbRuptures   = getProduitsEnRupture().length
  const nbCredits    = clients.filter(c => c.soldeDu > 0).length
  const nbCaissesOk  = getCaissesOccupees().length

  const NAV: NavItem[] = [
    { chemin:'/rapports',   icone:<LayoutDashboard size={18}/>, label:'Tableau de bord',  groupe:'Analyse',  visible:peutVoirDashboard },
    { chemin:'/caisse',     icone:<ShoppingCart size={18}/>,   label:'Caisse',            groupe:'Ventes',   visible:true, badge:nbArticles||undefined },
    { chemin:'/factures',   icone:<FileText size={18}/>,       label:'Factures',          groupe:'Ventes',   visible:true },
    { chemin:'/stocks',     icone:<Package size={18}/>,        label:'Stocks',            groupe:'Gestion',  visible:true, badge:nbRuptures||undefined, badgeVariant:'danger' },
    { chemin:'/clients',    icone:<Users size={18}/>,          label:'Clients',           groupe:'Gestion',  visible:true, badge:nbCredits||undefined, badgeVariant:'warning' },
    { chemin:'/rapports',   icone:<BarChart2 size={18}/>,      label:'Rapports',          groupe:'Analyse',  visible:peutVoirRapports && !peutVoirDashboard },
    { chemin:'/caisses',    icone:<Monitor size={18}/>,        label:'Caisses',           groupe:'Gestion',  visible:peutVoirGestionCaisses, badge:nbCaissesOk||undefined, badgeVariant:'success' },
    { chemin:'/parametres', icone:<Settings size={18}/>,       label:'Paramètres',        groupe:'Compte',   visible:peutVoirParametres },
  ].filter(i => i.visible)

  const groupes = NAV.reduce<Record<string,NavItem[]>>((acc,el) => { if(!acc[el.groupe]) acc[el.groupe]=[]; acc[el.groupe].push(el); return acc },{})

  const badgeCls: Record<string,string> = {
    danger:'bg-danger', warning:'bg-warning', success:'bg-success', gold:'bg-gold-400 text-primary-900',
  }

  return (
    <div className="flex flex-col h-full w-full bg-primary-900 text-white select-none overflow-hidden">
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-primary-600/40">
        <div className="w-8 h-8 rounded-lg bg-gold-400 flex items-center justify-center flex-shrink-0"><Zap size={16} className="text-primary-900" strokeWidth={2.5}/></div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-white truncate">Caisse Digitale Pro</p>
          <p className="text-[10px] text-primary-100/60 mt-0.5 truncate">{entreprise?.nom ?? 'Let God Act'}</p>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {Object.entries(groupes).map(([groupe,els]) => (
          <div key={groupe}>
            <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-primary-100/40">{groupe}</p>
            <div className="space-y-0.5">
              {els.map(el => {
                const actif = cheminActuel.startsWith(el.chemin)
                return (
                  <NavLink key={el.chemin+el.label} to={el.chemin} onClick={onNaviguer}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${actif?'bg-primary-500/30 text-white border border-primary-500/20':'text-primary-100/70 hover:bg-primary-600/20 hover:text-white'}`}>
                    <span className={`flex-shrink-0 ${actif?'text-gold-400':'text-primary-100/50'}`}>{el.icone}</span>
                    {el.label}
                    {el.badge !== undefined && el.badge > 0 && (
                      <span className={`ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white ${badgeCls[el.badgeVariant??'danger']}`}>{el.badge}</span>
                    )}
                    {!el.badge && actif && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gold-400"/>}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="border-t border-primary-600/30 px-3 py-4 space-y-2">
        <div className="mx-2 px-3 py-2 rounded-xl bg-gold-400/10 border border-gold-400/20 flex items-center gap-2">
          <span className="text-gold-400 text-xs">✦</span>
          <div><p className="text-[11px] font-bold text-gold-400 leading-none">Plan {entreprise?.planAbonnement ?? 'Démarrer'}</p><p className="text-[10px] text-primary-100/50 mt-0.5">Mettre à niveau</p></div>
        </div>
        <button type="button" onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-primary-100/60 hover:bg-danger/20 hover:text-red-300 transition-all">
          <LogOut size={16}/>Déconnexion
        </button>
      </div>
    </div>
  )
}
export default Sidebar
