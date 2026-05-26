import React, { useState, useEffect, useCallback } from 'react'
import { Phone, CheckCircle, XCircle, RefreshCw, ArrowLeft, Loader2 } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { formatCFA } from '../../utils/formatCFA'
import type { OperateurMoMo } from '../../types'
type Etat = 'saisie'|'envoi'|'attente'|'confirme'|'erreur'
const CFG = {
  mtn:  { nom:'MTN Mobile Money',  couleur:'bg-yellow-400 text-yellow-900', emoji:'📱', placeholder:'66 XX XX XX' },
  moov: { nom:'Moov Money',        couleur:'bg-blue-500 text-white',        emoji:'📱', placeholder:'94 XX XX XX' },
}
const genRef = () => `BJ${new Date().toISOString().slice(0,10).replace(/-/g,'')}${Math.random().toString(36).substring(2,8).toUpperCase()}`
const valTel = (n:string) => /^\d{8}$/.test(n.replace(/\s/g,''))
const fmtTel = (v:string) => v.replace(/\D/g,'').slice(0,8).replace(/(\d{2})(\d{2})(\d{2})(\d{2})/,'$1 $2 $3 $4').trim()
interface Props { isOpen:boolean; onClose:()=>void; onConfirmer:(ref:string,tel:string)=>void; onChangerMode:()=>void; montantDu:number; operateur:OperateurMoMo }
export const ModalMobileMoney: React.FC<Props> = ({ isOpen, onClose, onConfirmer, onChangerMode, montantDu, operateur }) => {
  const cfg = CFG[operateur]
  const [etat,setEtat] = useState<Etat>('saisie')
  const [tel,setTel] = useState('')
  const [errTel,setErrTel] = useState('')
  const [ref,setRef] = useState('')
  const [msgErr,setMsgErr] = useState('')
  const [secs,setSecs] = useState(120)
  useEffect(()=>{ if(isOpen){ setEtat('saisie');setTel('');setErrTel('');setRef('');setMsgErr('');setSecs(120) } },[isOpen])
  useEffect(()=>{
    if(etat!=='attente') return
    if(secs<=0){ setEtat('erreur');setMsgErr("Délai dépassé. Le client n'a pas confirmé à temps."); return }
    const t=setTimeout(()=>setSecs(s=>s-1),1000); return ()=>clearTimeout(t)
  },[etat,secs])
  const handleEnvoyer = useCallback(async()=>{
    if(!valTel(tel)){ setErrTel('Numéro invalide — 8 chiffres requis'); return }
    setErrTel(''); setEtat('envoi')
    await new Promise(r=>setTimeout(r,1200)); setEtat('attente'); setSecs(120)
    setTimeout(()=>{
      if(Math.random()<0.85){ const r=genRef(); setRef(r); setEtat('confirme') }
      else{ setEtat('erreur'); setMsgErr('Paiement refusé. Solde insuffisant ou numéro incorrect.') }
    },4000)
  },[tel])
  const handleConfirmer = () => { onConfirmer(ref,tel); onClose() }
  return (
    <Modal isOpen={isOpen} onClose={etat==='attente'||etat==='envoi'?undefined:onClose} title={cfg.nom} size="sm" disableBackdropClose={etat==='attente'||etat==='envoi'}>
      <div className="p-5 flex flex-col gap-5">
        <div className={`self-center px-5 py-2 rounded-full font-bold text-sm ${cfg.couleur}`}>{cfg.emoji} {cfg.nom}</div>
        <div className="bg-primary-50 rounded-2xl p-4 text-center">
          <p className="text-xs font-semibold text-primary-600 mb-1">Montant à payer</p>
          <p className="text-3xl font-bold text-primary-900">{formatCFA(montantDu)}</p>
        </div>
        {etat==='saisie' && (
          <div className="flex flex-col gap-4">
            <Input label="Numéro Mobile Money du client" placeholder={cfg.placeholder} type="tel" value={tel} onChange={e=>setTel(fmtTel(e.target.value))} error={errTel} icon={<Phone size={15}/>} suffix="+229" helperText="Numéro béninois à 8 chiffres" inputMode="numeric"/>
            <Button variant="primary" size="lg" fullWidth onClick={handleEnvoyer} disabled={!valTel(tel)}>Envoyer la demande de paiement</Button>
          </div>
        )}
        {etat==='envoi' && (
          <div className="flex flex-col items-center gap-4 py-4">
            <Loader2 size={40} className="animate-spin text-primary-500"/>
            <p className="font-semibold text-primary-900">Connexion à {cfg.nom}...</p>
          </div>
        )}
        {etat==='attente' && (
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <Loader2 size={64} className="animate-spin text-primary-200"/>
              <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-primary-700">{secs}s</span>
            </div>
            <div className="text-center">
              <p className="font-bold text-primary-900">Demande envoyée !</p>
              <p className="text-sm text-gray-500 mt-1">+229 {tel}</p>
              <p className="text-sm text-gray-400 mt-2 leading-relaxed">En attente de confirmation du client sur son téléphone.</p>
            </div>
            <Button variant="ghost" size="sm" onClick={()=>setEtat('saisie')}>Annuler</Button>
          </div>
        )}
        {etat==='confirme' && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center"><CheckCircle size={36} className="text-success"/></div>
            <div className="text-center">
              <p className="text-lg font-bold text-success">Paiement confirmé !</p>
              <p className="text-xs text-gray-400 mt-2">Référence transaction</p>
              <p className="font-mono text-sm font-bold text-primary-900 bg-primary-50 px-3 py-1 rounded-lg mt-1">{ref}</p>
            </div>
            <Button variant="success" size="lg" fullWidth icon={<CheckCircle size={18}/>} onClick={handleConfirmer}>Valider et imprimer le reçu</Button>
          </div>
        )}
        {etat==='erreur' && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center"><XCircle size={36} className="text-danger"/></div>
            <div className="text-center"><p className="font-bold text-danger">Paiement échoué</p><p className="text-sm text-gray-500 mt-2 leading-relaxed">{msgErr}</p></div>
            <div className="flex gap-3 w-full">
              <Button variant="secondary" fullWidth icon={<ArrowLeft size={16}/>} onClick={onChangerMode}>Autre mode</Button>
              <Button variant="primary" fullWidth icon={<RefreshCw size={16}/>} onClick={()=>{setEtat('saisie');setMsgErr('')}}>Réessayer</Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
export default ModalMobileMoney
