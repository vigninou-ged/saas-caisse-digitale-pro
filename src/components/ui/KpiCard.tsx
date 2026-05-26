import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { LoadingSpinner } from './LoadingSpinner'
type Couleur = 'primary'|'success'|'warning'|'danger'|'gold'
const C:Record<Couleur,{bg:string;icon:string;titre:string}> = {
  primary:{ bg:'bg-primary-50', icon:'text-primary-600', titre:'text-primary-700' },
  success:{ bg:'bg-green-50',   icon:'text-success',     titre:'text-green-700'   },
  warning:{ bg:'bg-orange-50',  icon:'text-warning',     titre:'text-orange-700'  },
  danger: { bg:'bg-red-50',     icon:'text-danger',      titre:'text-red-700'     },
  gold:   { bg:'bg-gold-50',    icon:'text-yellow-600',  titre:'text-yellow-700'  },
}
export const KpiCard: React.FC<{titre:string;valeur:string|number;unite?:string;evolution?:number;couleur?:Couleur;icone?:React.ReactNode;loading?:boolean;className?:string}> = ({titre,valeur,unite,evolution,couleur='primary',icone,loading=false,className=''}) => {
  const s = C[couleur]
  const evo = evolution !== undefined && evolution !== 0 ? (evolution > 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>) : <Minus size={12}/>
  const evoCls = !evolution ? 'text-gray-400' : evolution > 0 ? 'text-success' : 'text-danger'
  return (
    <div className={`bg-white rounded-2xl border border-gray-100 shadow-card p-4 flex flex-col gap-3 ${className}`}>
      <div className="flex items-center gap-2.5">
        {icone && <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center flex-shrink-0 ${s.icon}`}>{icone}</div>}
        <p className={`text-sm font-semibold ${s.titre} leading-tight`}>{titre}</p>
      </div>
      {loading ? <div className="flex items-center gap-2"><LoadingSpinner size="sm"/><span className="text-sm text-gray-400">Calcul...</span></div>
        : <div className="flex items-end gap-1.5 flex-wrap"><span className="text-2xl font-bold text-primary-900 leading-none">{valeur}</span>{unite&&<span className="text-sm font-medium text-gray-500 mb-0.5">{unite}</span>}</div>}
      {evolution !== undefined && !loading && (
        <div className={`flex items-center gap-1 text-xs font-semibold ${evoCls}`}>{evo}<span>{evolution>0?'+':''}{evolution.toFixed(1)} % vs période préc.</span></div>
      )}
    </div>
  )
}
export default KpiCard
