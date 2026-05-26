import React, { useState, useCallback } from 'react'
import { Delete, CheckCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { formatCFA } from '../../utils/formatCFA'
const TOUCHES = ['1','2','3','4','5','6','7','8','9','000','0','⌫']
interface Props { isOpen:boolean; onClose:()=>void; onConfirmer:(recu:number,rendu:number)=>void; montantDu:number }
export const ModalCash: React.FC<Props> = ({ isOpen, onClose, onConfirmer, montantDu }) => {
  const [saisi, setSaisi] = useState('')
  const recu = parseInt(saisi||'0',10)
  const rendu = recu - montantDu
  const suffisant = recu >= montantDu
  const vide = saisi===''
  const montantsRapides = [
    { label:'Exact', v:montantDu },
    { label:'+500', v:Math.ceil(montantDu/500)*500 },
    { label:'+1 000', v:Math.ceil(montantDu/1000)*1000 },
    { label:'+2 000', v:Math.ceil(montantDu/2000)*2000 },
    { label:'+5 000', v:Math.ceil(montantDu/5000)*5000 },
  ].filter((m,i,a)=>i===0||m.v!==a[i-1].v)
  const handleTouche = useCallback((t:string) => {
    if(t==='⌫'){ setSaisi(p=>p.slice(0,-1)); return }
    setSaisi(p=>{ const n=p+t; return n.length>9?p:n })
  },[])
  const handleConfirmer = () => { if(!suffisant) return; onConfirmer(recu,rendu); setSaisi(''); onClose() }
  const handleClose = () => { setSaisi(''); onClose() }
  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Paiement en espèces" size="sm">
      <div className="p-4 flex flex-col gap-4">
        <div className="bg-primary-50 rounded-2xl p-4 text-center">
          <p className="text-xs font-semibold text-primary-600 mb-1">Montant à payer</p>
          <p className="text-3xl font-bold text-primary-900">{formatCFA(montantDu)}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {montantsRapides.map(m=>(
            <button key={m.label} type="button" onClick={()=>setSaisi(String(m.v))} className="flex-1 min-w-[70px] py-2 px-2 rounded-xl text-xs font-bold bg-white border border-primary-200 text-primary-700 hover:bg-primary-50 active:bg-primary-100 transition-colors">
              {m.label==='Exact'?'Montant exact':m.label}
            </button>
          ))}
        </div>
        <div className="bg-white border-2 border-gray-200 rounded-2xl px-4 py-3 text-right focus-within:border-primary-500 transition-colors">
          <p className="text-xs text-gray-400 mb-1">Montant reçu</p>
          <p className={`text-2xl font-bold ${vide?'text-gray-300':'text-gray-900'}`}>{vide?'0':formatCFA(recu)}</p>
        </div>
        <div className={`rounded-2xl p-3.5 text-center transition-colors ${vide?'bg-gray-50 border border-gray-100':suffisant?'bg-green-50 border border-green-200':'bg-red-50 border border-red-200'}`}>
          {vide ? <p className="text-sm text-gray-400">Saisissez le montant reçu</p>
           : suffisant ? <><p className="text-xs font-semibold text-success mb-0.5">Monnaie à rendre</p><p className="text-2xl font-bold text-success">{formatCFA(rendu)}</p></>
           : <><p className="text-xs font-semibold text-danger mb-0.5">Montant insuffisant</p><p className="text-sm font-bold text-danger">Manque {formatCFA(montantDu-recu)}</p></>}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {TOUCHES.map(t=>(
            <button key={t} type="button" onClick={()=>handleTouche(t)}
              className={`h-14 rounded-2xl text-lg font-bold flex items-center justify-center transition-all active:scale-95 select-none ${t==='⌫'?'bg-red-50 text-danger border border-red-100 hover:bg-red-100':'bg-white border border-gray-200 text-gray-800 hover:bg-primary-50 hover:border-primary-300 shadow-sm'}`}>
              {t==='⌫'?<Delete size={18}/>:t}
            </button>
          ))}
        </div>
        <Button variant="success" size="lg" fullWidth disabled={!suffisant} icon={<CheckCircle size={18}/>} onClick={handleConfirmer}>
          Confirmer — Rendre {suffisant?formatCFA(rendu):'…'}
        </Button>
      </div>
    </Modal>
  )
}
export default ModalCash
