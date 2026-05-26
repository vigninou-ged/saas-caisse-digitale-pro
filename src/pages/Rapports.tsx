import React, { useState, useMemo } from 'react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { TrendingUp, ShoppingCart, Receipt, Percent } from 'lucide-react'
import { useCaisseStore } from '../stores/useCaisseStore'
import { formatCFA, formatMontant } from '../utils/formatCFA'
import { KpiCard } from '../components/ui/KpiCard'

type Periode = 'aujourd_hui'|'semaine'|'mois'
const COULEURS_MODE = ['#1A3A5C','#FFCC00','#2980B9','#CA6F1E']

// Génère 30 jours de données mock réalistes
const genMock = () => {
  const jours = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate()-i)
    const label = d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})
    jours.push({ date:label, montant: Math.floor(Math.random()*150000)+30000, nb: Math.floor(Math.random()*25)+5 })
  }
  return jours
}
const JOURS_MOCK = genMock()
const TOP_PRODUITS = [
  { produit:'Eau minérale 1.5L', quantite:120, ca:60000 },
  { produit:'Bière Béninoise', quantite:85, ca:85000 },
  { produit:'Coca-Cola 33cl', quantite:70, ca:49000 },
  { produit:'Riz parfumé 5kg', quantite:40, ca:180000 },
  { produit:'Lait concentré', quantite:55, ca:66000 },
]
const MODES_MOCK = [
  { mode:'Espèces', montant:320000, count:58 },
  { mode:'MTN MoMo', montant:180000, count:32 },
  { mode:'Moov Money', montant:95000, count:18 },
  { mode:'Crédit', montant:42000, count:7 },
]

export const Rapports: React.FC = () => {
  const { ventesJour, caJour, nbVentesJour } = useCaisseStore()
  const [periode, setPeriode] = useState<Periode>('mois')

  const nbJours = periode==='aujourd_hui' ? 1 : periode==='semaine' ? 7 : 30
  const donnees = JOURS_MOCK.slice(-nbJours)
  const caTotal = donnees.reduce((a,d)=>a+d.montant,0)
  const nbTotal = donnees.reduce((a,d)=>a+d.nb,0)
  const tva = Math.round(caTotal * 0.18 / 1.18)
  const ticket = nbTotal > 0 ? Math.round(caTotal/nbTotal) : 0

  const PERIODES: {key:Periode;label:string}[] = [{key:'aujourd_hui',label:"Aujourd'hui"},{key:'semaine',label:'Semaine'},{key:'mois',label:'Mois'}]

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-bold text-primary-900">Rapports & Statistiques</h1></div>
        <div className="flex gap-2">
          {PERIODES.map(p=><button key={p.key} type="button" onClick={()=>setPeriode(p.key)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${periode===p.key?'bg-primary-900 text-white':'bg-white border border-gray-200 text-gray-600'}`}>{p.label}</button>)}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard titre="CA Total" valeur={formatCFA(caTotal)} icone={<TrendingUp size={18}/>} couleur="success" evolution={8.2}/>
        <KpiCard titre="Nb transactions" valeur={nbTotal} icone={<ShoppingCart size={18}/>} couleur="primary" evolution={12.5}/>
        <KpiCard titre="TVA collectée" valeur={formatCFA(tva)} icone={<Percent size={18}/>} couleur="warning"/>
        <KpiCard titre="Ticket moyen" valeur={formatCFA(ticket)} icone={<Receipt size={18}/>} couleur="gold"/>
      </div>

      {/* Graphique CA */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <h2 className="font-bold text-primary-900 mb-4">Chiffre d'affaires — {periode==='aujourd_hui'?"Aujourd'hui":periode==='semaine'?'7 derniers jours':'30 derniers jours'}</h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={donnees} margin={{top:4,right:4,left:0,bottom:0}}>
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2980B9" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#2980B9" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{fontSize:10}} tickLine={false} axisLine={false}/>
            <YAxis tick={{fontSize:10}} tickLine={false} axisLine={false} tickFormatter={v=>`${Math.floor(v/1000)}k`}/>
            <Tooltip formatter={(v:number)=>[formatCFA(v),'CA']} contentStyle={{borderRadius:12,border:'none',boxShadow:'0 4px 16px rgba(0,0,0,0.12)',fontSize:12}}/>
            <Area type="monotone" dataKey="montant" stroke="#1A3A5C" strokeWidth={2} fill="url(#grad)"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Top produits + modes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <h2 className="font-bold text-primary-900 mb-4">Top 5 produits</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart layout="vertical" data={TOP_PRODUITS} margin={{left:0,right:16}}>
              <XAxis type="number" tick={{fontSize:10}} tickLine={false} axisLine={false} tickFormatter={v=>`${Math.floor(v/1000)}k`}/>
              <YAxis type="category" dataKey="produit" width={130} tick={{fontSize:10}} tickLine={false} axisLine={false}/>
              <Tooltip formatter={(v:number)=>[formatCFA(v),'CA']} contentStyle={{borderRadius:12,border:'none',boxShadow:'0 4px 16px rgba(0,0,0,0.12)',fontSize:12}}/>
              <Bar dataKey="ca" fill="#1A3A5C" radius={[0,6,6,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <h2 className="font-bold text-primary-900 mb-4">Modes de paiement</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={MODES_MOCK} dataKey="montant" nameKey="mode" cx="50%" cy="50%" outerRadius={70} label={({mode,percent})=>`${mode} ${(percent*100).toFixed(0)}%`} labelLine={false}>
                {MODES_MOCK.map((_,i)=><Cell key={i} fill={COULEURS_MODE[i]}/>)}
              </Pie>
              <Tooltip formatter={(v:number)=>[formatCFA(v),'Montant']} contentStyle={{borderRadius:12,border:'none',fontSize:12}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Rapport TVA */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-primary-900">Rapport TVA mensuel</h2>
          <button type="button" onClick={()=>window.print()} className="text-xs font-semibold text-primary-600 hover:text-primary-900 bg-primary-50 px-3 py-1.5 rounded-lg transition-colors">📥 Exporter</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50"><tr>{['Mois','Base imposable HT','TVA collectée (18%)','Nb factures'].map(h=><th key={h} className="text-left px-3 py-2.5 font-semibold text-gray-600 text-xs">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-gray-50">
              {['Janvier','Février','Mars','Avril'].map((m,i)=>{
                const base = (150000+i*20000); const tvaMois = Math.round(base*0.18)
                return <tr key={m} className="hover:bg-gray-50"><td className="px-3 py-2.5 font-medium">{m} 2026</td><td className="px-3 py-2.5">{formatCFA(base)}</td><td className="px-3 py-2.5 text-warning font-semibold">{formatCFA(tvaMois)}</td><td className="px-3 py-2.5">{45+i*8}</td></tr>
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
export default Rapports
