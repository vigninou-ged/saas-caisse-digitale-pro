import React, { useState } from 'react'
import { Search, Eye, Printer, FileText } from 'lucide-react'
import { useCaisseStore } from '../stores/useCaisseStore'
import { formatCFA } from '../utils/formatCFA'
import { Badge } from '../components/ui/Badge'
import { EmptyState } from '../components/ui/EmptyState'
import { LABELS_MODE_PAIEMENT } from '../types'

export const Factures: React.FC = () => {
  const { ventesJour } = useCaisseStore()
  const [recherche, setRecherche] = useState('')
  const ventes = [...ventesJour].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
  const filtrees = ventes.filter(v=>!recherche||v.id.includes(recherche)||v.nimDGI?.includes(recherche))
  return (
    <div className="flex flex-col gap-5">
      <div><h1 className="text-xl font-bold text-primary-900">Historique des Factures</h1><p className="text-sm text-gray-500">{ventes.length} facture{ventes.length>1?'s':''} aujourd'hui</p></div>
      <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Rechercher par N°, NIM..." className="w-full h-10 pl-8 pr-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-500"/></div>
      {filtrees.length===0
        ? <EmptyState icon={<FileText size={24}/>} title="Aucune facture" description="Les ventes validées apparaîtront ici"/>
        : <div className="space-y-3">
            {filtrees.map((v,i)=>{
              const d = new Date(v.createdAt)
              return (
                <div key={v.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-bold text-primary-900 text-sm">FACT-{d.getFullYear()}-{String(ventes.length-i).padStart(3,'0')}</p>
                      <p className="text-xs text-gray-500">{d.toLocaleDateString('fr-FR')} à {d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</p>
                    </div>
                    <Badge variant={v.statut==='validee'?'success':v.statut==='annulee'?'danger':'neutral'}>
                      {v.statut==='validee'?'✅ Validée':v.statut==='annulee'?'❌ Annulée':'⏳ En cours'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <span>{v.lignes.length} article{v.lignes.length>1?'s':''}</span>
                    <span>•</span><span>{LABELS_MODE_PAIEMENT[v.modePaiement]}</span>
                    <span>•</span><span className="font-bold text-primary-900">{formatCFA(v.totalTTC)}</span>
                  </div>
                  {v.nimDGI && <p className="text-[10px] text-gray-400 mb-3 font-mono">NIM : {v.nimDGI}</p>}
                  <div className="flex gap-2">
                    <button type="button" className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-primary-50 text-primary-700 hover:bg-primary-100 transition-colors"><Eye size={12}/>Voir</button>
                    <button type="button" onClick={()=>window.print()} className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"><Printer size={12}/>Imprimer</button>
                  </div>
                </div>
              )
            })}
          </div>
      }
    </div>
  )
}
export default Factures
