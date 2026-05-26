import React, { useState } from 'react'
import { useAuthStore } from '../stores/useAuthStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { toast } from '../components/ui/Toast'
type Onglet = 'boutique'|'abonnement'|'caisse'
const PLANS = [
  { key:'demarrer', nom:'Démarrer', prix:'0 FCFA/mois', features:['1 utilisateur','Caisse basique','500 produits'] },
  { key:'croitre',  nom:'Croître',  prix:'10 000 FCFA/mois', features:['5 utilisateurs','Rapports avancés','Produits illimités','Mobile Money'] },
  { key:'dominer',  nom:'Dominer',  prix:'25 000 FCFA/mois', features:['Utilisateurs illimités','API MECeF','Multi-boutique','Support prioritaire'] },
]
export const Parametres: React.FC = () => {
  const { entreprise, updateEntreprise } = useAuthStore()
  const [onglet, setOnglet] = useState<Onglet>('boutique')
  const [nom, setNom]         = useState(entreprise?.nom??'')
  const [ifu, setIfu]         = useState(entreprise?.ifu??'')
  const [rccm, setRccm]       = useState(entreprise?.rccm??'')
  const [adresse, setAdresse] = useState(entreprise?.adresse??'')
  const [tel, setTel]         = useState(entreprise?.telephone??'')
  const [msgRecu, setMsgRecu] = useState(entreprise?.messageRecu??'Merci pour votre achat !')
  const handleSave = () => { updateEntreprise({ nom, ifu, rccm, adresse, telephone: tel, messageRecu: msgRecu }); toast.succes('Paramètres sauvegardés') }
  const ONGLETS: {key:Onglet;label:string}[] = [{key:'boutique',label:'Ma boutique'},{key:'abonnement',label:'Abonnement'},{key:'caisse',label:'Paramètres caisse'}]
  return (
    <div className="flex flex-col gap-5 max-w-2xl mx-auto">
      <div><h1 className="text-xl font-bold text-primary-900">Paramètres</h1></div>
      <div className="flex gap-2 border-b border-gray-200 pb-0">
        {ONGLETS.map(o=>(
          <button key={o.key} type="button" onClick={()=>setOnglet(o.key)}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all ${onglet===o.key?'border-primary-900 text-primary-900':'-mb-px border-transparent text-gray-500 hover:text-gray-700'}`}>
            {o.label}
          </button>
        ))}
      </div>
      {onglet==='boutique' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 flex flex-col gap-4">
          <h2 className="font-bold text-primary-900">Informations de la boutique</h2>
          <Input label="Nom de la boutique" value={nom} onChange={e=>setNom(e.target.value)} required/>
          <div className="grid grid-cols-2 gap-3">
            <Input label="IFU" value={ifu} onChange={e=>setIfu(e.target.value)} required/>
            <Input label="RCCM" value={rccm} onChange={e=>setRccm(e.target.value)}/>
          </div>
          <Input label="Adresse" value={adresse} onChange={e=>setAdresse(e.target.value)}/>
          <Input label="Téléphone" value={tel} onChange={e=>setTel(e.target.value)}/>
          {entreprise?.nimDGI && (
            <div className="bg-primary-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-primary-600 mb-1">NIM DGI (lecture seule — attribué par la DGI)</p>
              <p className="font-mono text-sm font-bold text-primary-900">{entreprise.nimDGI}</p>
            </div>
          )}
          <Button variant="primary" onClick={handleSave}>Sauvegarder</Button>
        </div>
      )}
      {onglet==='abonnement' && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PLANS.map(p=>(
              <div key={p.key} className={`bg-white rounded-2xl border-2 shadow-card p-5 flex flex-col gap-3 ${entreprise?.planAbonnement===p.key?'border-primary-900':'border-gray-200'}`}>
                {entreprise?.planAbonnement===p.key && <div className="text-xs font-bold text-gold-400 bg-gold-50 rounded-full px-2 py-0.5 self-start">Plan actuel</div>}
                <div><p className="font-bold text-primary-900">{p.nom}</p><p className="text-sm text-gray-500">{p.prix}</p></div>
                <ul className="space-y-1">{p.features.map(f=><li key={f} className="text-xs text-gray-600 flex items-center gap-1.5"><span className="text-success">✓</span>{f}</li>)}</ul>
                {entreprise?.planAbonnement!==p.key && <Button variant="secondary" size="sm" onClick={()=>toast.info('Contactez le support pour changer de plan')}>Choisir</Button>}
              </div>
            ))}
          </div>
        </div>
      )}
      {onglet==='caisse' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 flex flex-col gap-4">
          <h2 className="font-bold text-primary-900">Configuration de la caisse</h2>
          <div className="bg-primary-50 rounded-xl p-3 flex items-center justify-between">
            <div><p className="text-sm font-semibold text-primary-900">Taux TVA</p><p className="text-xs text-gray-500">Taux en vigueur au Bénin</p></div>
            <span className="font-bold text-primary-900">18 %</span>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Message de pied de reçu</label>
            <textarea value={msgRecu} onChange={e=>setMsgRecu(e.target.value)} rows={3} className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm resize-none focus:outline-none focus:border-primary-500"/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500 mb-1">Langue</p><p className="font-semibold text-sm">Français</p></div>
            <div className="bg-gray-50 rounded-xl p-3"><p className="text-xs text-gray-500 mb-1">Devise</p><p className="font-semibold text-sm">FCFA</p></div>
          </div>
          <Button variant="primary" onClick={handleSave}>Sauvegarder</Button>
        </div>
      )}
    </div>
  )
}
export default Parametres
