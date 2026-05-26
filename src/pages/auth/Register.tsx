import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Zap, ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { toast } from '../../components/ui/Toast'
import { ToastProvider } from '../../components/ui/Toast'
export const Register: React.FC = () => {
  const navigate = useNavigate()
  const [etape, setEtape] = useState(1)
  const [data, setData]   = useState({ nomBoutique:'', ifu:'', rccm:'', adresse:'', telephone:'', nom:'', email:'', mdp:'', confirmMdp:'' })
  const update = (k: string, v: string) => setData(d=>({...d,[k]:v}))
  const handleSubmit = () => {
    if (data.mdp !== data.confirmMdp) { toast.erreur('Les mots de passe ne correspondent pas'); return }
    toast.succes('Compte créé ! Redirection...')
    setTimeout(()=>navigate('/auth/login'),1500)
  }
  return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center p-4">
      <ToastProvider/>
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-gold-400 flex items-center justify-center mx-auto mb-3"><Zap size={20} className="text-primary-900" strokeWidth={2.5}/></div>
          <h1 className="text-xl font-bold text-white">Créer votre boutique</h1>
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-modal">
          {/* Stepper */}
          <div className="flex items-center gap-3 mb-5">
            {[1,2].map(s=><React.Fragment key={s}><div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${etape>=s?'bg-primary-900 text-white':'bg-gray-100 text-gray-400'}`}>{s}</div>{s<2&&<div className={`flex-1 h-1 rounded-full ${etape>s?'bg-primary-900':'bg-gray-100'}`}/>}</React.Fragment>)}
          </div>
          {etape===1 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-bold text-primary-900">Votre boutique</h2>
              <Input label="Nom de la boutique" value={data.nomBoutique} onChange={e=>update('nomBoutique',e.target.value)} required placeholder="Ex: Boutique Adjoua"/>
              <Input label="IFU" value={data.ifu} onChange={e=>update('ifu',e.target.value)} required placeholder="3202600001234"/>
              <Input label="RCCM (optionnel)" value={data.rccm} onChange={e=>update('rccm',e.target.value)} placeholder="RB/COT/24-A-XXXXX"/>
              <Input label="Adresse" value={data.adresse} onChange={e=>update('adresse',e.target.value)} required placeholder="Cotonou, Akpakpa"/>
              <Input label="Téléphone" value={data.telephone} onChange={e=>update('telephone',e.target.value)} required placeholder="+229 97 XX XX XX"/>
              <Button variant="primary" size="lg" fullWidth icon={<ArrowRight size={16}/>} onClick={()=>{if(!data.nomBoutique||!data.ifu||!data.adresse||!data.telephone){toast.erreur('Remplissez tous les champs obligatoires');return};setEtape(2)}}>Continuer</Button>
            </div>
          )}
          {etape===2 && (
            <div className="flex flex-col gap-4">
              <h2 className="font-bold text-primary-900">Votre compte</h2>
              <Input label="Nom complet" value={data.nom} onChange={e=>update('nom',e.target.value)} required placeholder="Ex: Gédéon Adjovi"/>
              <Input label="Email" type="email" value={data.email} onChange={e=>update('email',e.target.value)} required placeholder="vous@exemple.com"/>
              <Input label="Mot de passe" type="password" value={data.mdp} onChange={e=>update('mdp',e.target.value)} required/>
              <Input label="Confirmer le mot de passe" type="password" value={data.confirmMdp} onChange={e=>update('confirmMdp',e.target.value)} required/>
              <div className="flex gap-3">
                <Button variant="secondary" fullWidth icon={<ArrowLeft size={16}/>} onClick={()=>setEtape(1)}>Retour</Button>
                <Button variant="primary" fullWidth onClick={handleSubmit}>Créer mon compte</Button>
              </div>
            </div>
          )}
          <p className="text-center text-sm text-gray-500 mt-4"><Link to="/auth/login" className="text-primary-600 font-semibold hover:underline">← Déjà un compte ?</Link></p>
        </div>
      </div>
    </div>
  )
}
export default Register
