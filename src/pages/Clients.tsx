import React, { useState, useMemo } from 'react'
import { Plus, Search, Users, CreditCard, Star } from 'lucide-react'
import { useClientsStore } from '../stores/useClientsStore'
import { formatCFA } from '../utils/formatCFA'
import { KpiCard } from '../components/ui/KpiCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { toast } from '../components/ui/Toast'

type Filtre = 'tous'|'credit'|'vip'
export const Clients: React.FC = () => {
  const { clients, ajouterClient } = useClientsStore()
  const [filtre, setFiltre]       = useState<Filtre>('tous')
  const [recherche, setRecherche] = useState('')
  const [modalAjout, setModalAjout] = useState(false)
  const [nom, setNom]             = useState('')
  const [tel, setTel]             = useState('')
  const [email, setEmail]         = useState('')

  const totalCredit = clients.reduce((a,c)=>a+c.soldeDu,0)
  const nbVIP       = clients.filter(c=>c.estVIP).length

  const filtres = useMemo(() => {
    let list = [...clients]
    if (filtre==='credit') list = list.filter(c=>c.soldeDu>0)
    if (filtre==='vip')    list = list.filter(c=>c.estVIP)
    if (recherche) list = list.filter(c=>c.nom.toLowerCase().includes(recherche.toLowerCase())||c.telephone.includes(recherche))
    return list.sort((a,b)=>a.nom.localeCompare(b.nom))
  },[clients,filtre,recherche])

  const handleAjouter = () => {
    if (!nom||!tel) { toast.erreur('Nom et téléphone requis'); return }
    ajouterClient({ nom, telephone:tel, email:email||undefined, soldeDu:0, estVIP:false })
    toast.succes(`Client ${nom} ajouté`); setNom(''); setTel(''); setEmail(''); setModalAjout(false)
  }

  const FILTRES: {key:Filtre;label:string}[] = [{key:'tous',label:'Tous'},{key:'credit',label:'Avec crédit'},{key:'vip',label:'VIP'}]
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-bold text-primary-900">Clients</h1><p className="text-sm text-gray-500">{clients.length} clients enregistrés</p></div>
        <Button variant="primary" icon={<Plus size={16}/>} onClick={()=>setModalAjout(true)}>Ajouter un client</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard titre="Total clients" valeur={clients.length} icone={<Users size={18}/>} couleur="primary"/>
        <KpiCard titre="Clients VIP" valeur={nbVIP} icone={<Star size={18}/>} couleur="gold"/>
        <KpiCard titre="Crédit total dû" valeur={formatCFA(totalCredit)} icone={<CreditCard size={18}/>} couleur="danger"/>
        <KpiCard titre="Avec crédit" valeur={clients.filter(c=>c.soldeDu>0).length} icone={<CreditCard size={18}/>} couleur="warning"/>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2">{FILTRES.map(f=><button key={f.key} type="button" onClick={()=>setFiltre(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filtre===f.key?'bg-primary-900 text-white':'bg-white border border-gray-200 text-gray-600'}`}>{f.label}</button>)}</div>
        <div className="relative flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Rechercher un client..." className="w-full h-9 pl-8 pr-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-500"/></div>
      </div>
      <div className="space-y-3">
        {filtres.length===0 ? <EmptyState icon={<Users size={24}/>} title="Aucun client trouvé" actionLabel="Ajouter un client" onAction={()=>setModalAjout(true)}/> : filtres.map(c=>(
          <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center font-bold text-primary-900 flex-shrink-0">{c.nom.charAt(0).toUpperCase()}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2"><p className="font-bold text-primary-900 truncate">{c.nom}</p>{c.estVIP&&<Badge variant="gold" size="sm">⭐ VIP</Badge>}</div>
              <p className="text-xs text-gray-500">{c.telephone}{c.email&&` · ${c.email}`}</p>
            </div>
            <div className="text-right flex-shrink-0">
              {c.soldeDu>0 ? <><p className="text-xs text-gray-500">Crédit dû</p><p className="font-bold text-danger">{formatCFA(c.soldeDu)}</p></> : <Badge variant="success" size="sm">À jour</Badge>}
              <p className="text-[10px] text-gray-400 mt-1">{c.nbAchats} achat{c.nbAchats>1?'s':''}</p>
            </div>
          </div>
        ))}
      </div>
      <Modal isOpen={modalAjout} onClose={()=>setModalAjout(false)} title="Nouveau client" size="sm">
        <div className="p-5 flex flex-col gap-4">
          <Input label="Nom complet" value={nom} onChange={e=>setNom(e.target.value)} required placeholder="Ex: Adjoua Marie"/>
          <Input label="Téléphone" type="tel" value={tel} onChange={e=>setTel(e.target.value)} required placeholder="97 XX XX XX"/>
          <Input label="Email (optionnel)" type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="exemple@gmail.com"/>
          <div className="flex gap-3"><Button variant="secondary" fullWidth onClick={()=>setModalAjout(false)}>Annuler</Button><Button variant="primary" fullWidth onClick={handleAjouter}>Ajouter</Button></div>
        </div>
      </Modal>
    </div>
  )
}
export default Clients
