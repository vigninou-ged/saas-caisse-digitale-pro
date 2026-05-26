import React, { useState } from 'react'
import { ArrowDown, ArrowUp, RefreshCw, CheckCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { useProduitsStore } from '../../stores/useProduitsStore'
import { toast } from '../ui/Toast'
import type { Produit } from '../../types'
type TypeAjust = 'entree'|'sortie'|'inventaire'
const MOTIFS = { entree:['Réception fournisseur','Retour client','Transfert','Autre'], sortie:['Perte','Casse','Don','Transfert','Autre'], inventaire:['Inventaire physique','Correction erreur','Autre'] }
interface Props { produit:Produit|null; isOpen:boolean; onClose:()=>void }
export const ModalAjustementStock: React.FC<Props> = ({ produit, isOpen, onClose }) => {
  const { ajouterStock, enregistrerPerte, ajusterStock } = useProduitsStore()
  const [type, setType]     = useState<TypeAjust>('entree')
  const [qte, setQte]       = useState('')
  const [motif, setMotif]   = useState('')
  const [loading, setLoading] = useState(false)
  if (!produit) return null
  const q = parseInt(qte||'0',10)
  const nouveauStock = type==='inventaire' ? q : type==='entree' ? produit.stock+q : Math.max(0,produit.stock-q)
  const delta = nouveauStock - produit.stock
  const handleValider = async () => {
    if (!q || q < 0) return
    setLoading(true)
    try {
      const m = motif || MOTIFS[type][0]
      if (type==='entree')     { ajouterStock(produit.id, q, m); toast.succes(`+${q} ${produit.unite} ajouté(s)`) }
      else if (type==='sortie'){ enregistrerPerte(produit.id, q, m); toast.avertissement(`-${q} ${produit.unite} déduit(s)`) }
      else                     { ajusterStock(produit.id, q, m); toast.succes(`Stock ajusté à ${q}`) }
      setQte(''); setMotif(''); onClose()
    } finally { setLoading(false) }
  }
  const TYPES = [
    { key:'entree' as TypeAjust, label:'Entrée', icone:<ArrowDown size={16}/>, cls:'border-success text-success bg-green-50' },
    { key:'sortie' as TypeAjust, label:'Sortie',  icone:<ArrowUp   size={16}/>, cls:'border-danger text-danger bg-red-50'     },
    { key:'inventaire' as TypeAjust, label:'Inventaire', icone:<RefreshCw size={16}/>, cls:'border-primary-500 text-primary-700 bg-primary-50' },
  ]
  return (
    <Modal isOpen={isOpen} onClose={()=>{setQte('');setMotif('');onClose()}} title="Ajustement de stock" size="sm">
      <div className="p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
          <span className="text-2xl">{produit.emoji??'📦'}</span>
          <div><p className="font-bold text-primary-900 text-sm">{produit.nom}</p><p className="text-xs text-gray-500">Stock actuel : <b>{produit.stock} {produit.unite}</b></p></div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map(t => (
            <button key={t.key} type="button" onClick={()=>setType(t.key)}
              className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 font-semibold text-xs transition-all ${type===t.key?t.cls+' border-current':'border-gray-200 text-gray-500 hover:border-gray-300'}`}>
              {t.icone}{t.label}
            </button>
          ))}
        </div>
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 block">{type==='inventaire'?'Quantité réelle en stock':'Quantité'}</label>
          <div className="relative"><input type="number" min="0" value={qte} onChange={e=>setQte(e.target.value)} placeholder="0" inputMode="numeric"
            className="w-full h-12 px-3.5 pr-16 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-primary-500"/>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">{produit.unite}</span>
          </div>
        </div>
        {q > 0 && (
          <div className={`rounded-xl p-3 text-center border ${delta>0?'bg-green-50 border-green-200':delta<0?'bg-red-50 border-red-200':'bg-gray-50 border-gray-200'}`}>
            <p className="text-xs text-gray-500 mb-1">Aperçu</p>
            <p className="text-lg font-bold text-primary-900">{produit.stock} → <span className={delta>0?'text-success':delta<0?'text-danger':'text-gray-600'}>{nouveauStock}</span> {produit.unite}</p>
            {delta!==0&&<p className={`text-xs font-semibold mt-0.5 ${delta>0?'text-success':'text-danger'}`}>{delta>0?'+':''}{delta}</p>}
          </div>
        )}
        <div>
          <label className="text-sm font-semibold text-gray-700 mb-1 block">Motif</label>
          <select value={motif} onChange={e=>setMotif(e.target.value)} className="w-full h-12 px-3.5 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:border-primary-500">
            <option value="">Sélectionner...</option>
            {MOTIFS[type].map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onClose}>Annuler</Button>
          <Button variant={type==='entree'?'success':type==='sortie'?'danger':'primary'} fullWidth loading={loading} disabled={!q||q<=0} icon={<CheckCircle size={16}/>} onClick={handleValider}>Confirmer</Button>
        </div>
      </div>
    </Modal>
  )
}
export default ModalAjustementStock
