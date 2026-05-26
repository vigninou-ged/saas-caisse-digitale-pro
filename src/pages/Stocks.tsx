import React, { useState, useMemo } from 'react'
import { Plus, Search, Package, TrendingUp, AlertTriangle, XCircle, MoreVertical, ArrowUpDown } from 'lucide-react'
import { useProduitsStore } from '../stores/useProduitsStore'
import { usePermissions } from '../hooks/usePermissions'
import { formatCFA } from '../utils/formatCFA'
import { getEtatStock } from '../types'
import { KpiCard } from '../components/ui/KpiCard'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { toast } from '../components/ui/Toast'
import { ModalAjustementStock } from '../components/stocks/ModalAjustementStock'
import { ModalProduit } from '../components/stocks/ModalProduit'
import type { Produit } from '../types'
type Filtre = 'tous'|'actifs'|'rupture'|'bas'; type Tri = 'nom'|'stock'|'prixVente'|'marge'
export const Stocks: React.FC = () => {
  const { produits, supprimerProduit, toggleActif, getProduitsEnRupture, getProduitsStockBas, getValeurStockTotal } = useProduitsStore()
  const { peutAjouterProduit, peutModifierProduit, peutSupprimerProduit, peutAjusterStock, peutVoirPrixAchat, peutVoirMarges } = usePermissions()
  const [recherche, setRecherche] = useState(''); const [filtre, setFiltre] = useState<Filtre>('tous')
  const [categorie, setCategorie] = useState('Toutes'); const [tri, setTri] = useState<Tri>('nom'); const [triAsc, setTriAsc] = useState(true)
  const [produitEdite, setProduitEdite] = useState<Produit|null>(null); const [produitAjust, setProduitAjust] = useState<Produit|null>(null)
  const [produitSuppr, setProduitSuppr] = useState<Produit|null>(null); const [modalAjout, setModalAjout] = useState(false); const [menuOuvert, setMenuOuvert] = useState<string|null>(null)
  const enRupture = getProduitsEnRupture(); const stockBas = getProduitsStockBas(); const valeurTotal = getValeurStockTotal()
  const categories = ['Toutes', ...Array.from(new Set(produits.map(p=>p.categorie))).sort()]
  const margeCalc = (p:Produit) => p.prixAchat > 0 ? ((p.prixVente-p.prixAchat)/p.prixAchat*100) : 0
  const produitsFiltres = useMemo(()=>{
    let list = [...produits]
    if(filtre==='actifs') list=list.filter(p=>p.actif); if(filtre==='rupture') list=list.filter(p=>p.stock<=0); if(filtre==='bas') list=list.filter(p=>p.stock>0&&p.stock<=p.stockMin)
    if(categorie!=='Toutes') list=list.filter(p=>p.categorie===categorie); if(recherche) list=list.filter(p=>p.nom.toLowerCase().includes(recherche.toLowerCase()))
    list.sort((a,b)=>{ let d=0; if(tri==='nom') d=a.nom.localeCompare(b.nom); if(tri==='stock') d=a.stock-b.stock; if(tri==='prixVente') d=a.prixVente-b.prixVente; if(tri==='marge') d=margeCalc(a)-margeCalc(b); return triAsc?d:-d })
    return list
  },[produits,filtre,categorie,recherche,tri,triAsc])
  const handleTri = (col:Tri) => { if(tri===col) setTriAsc(!triAsc); else { setTri(col); setTriAsc(true) } }
  const etatBadge = (p:Produit) => { const e=getEtatStock(p); if(e==='rupture') return <Badge variant="danger" size="sm">❌ Rupture</Badge>; if(e==='bas') return <Badge variant="warning" size="sm">⚠️ Bas</Badge>; return <Badge variant="success" size="sm">✅ Normal</Badge> }
  const FILTRES: {key:Filtre;label:string}[] = [{key:'tous',label:'Tous'},{key:'actifs',label:'Actifs'},{key:'rupture',label:'Rupture'},{key:'bas',label:'Stock bas'}]
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-xl font-bold text-primary-900">Gestion des Stocks</h1><p className="text-sm text-gray-500">{produits.length} produits</p></div>
        {peutAjouterProduit && <Button variant="primary" icon={<Plus size={16}/>} onClick={()=>setModalAjout(true)}>Ajouter un produit</Button>}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard titre="Total produits" valeur={produits.length} icone={<Package size={18}/>} couleur="primary"/>
        <KpiCard titre="En rupture" valeur={enRupture.length} icone={<XCircle size={18}/>} couleur="danger"/>
        <KpiCard titre="Stock bas" valeur={stockBas.length} icone={<AlertTriangle size={18}/>} couleur="warning"/>
        {peutVoirPrixAchat && <KpiCard titre="Valeur stock" valeur={formatCFA(valeurTotal)} icone={<TrendingUp size={18}/>} couleur="success"/>}
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">{FILTRES.map(f=><button key={f.key} type="button" onClick={()=>setFiltre(f.key)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filtre===f.key?'bg-primary-900 text-white':'bg-white border border-gray-200 text-gray-600'}`}>{f.label}</button>)}</div>
        <div className="flex gap-2 flex-1">
          <div className="relative flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input value={recherche} onChange={e=>setRecherche(e.target.value)} placeholder="Rechercher..." className="w-full h-9 pl-8 pr-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-500"/></div>
          <select value={categorie} onChange={e=>setCategorie(e.target.value)} className="h-9 px-3 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none">{categories.map(c=><option key={c}>{c}</option>)}</select>
        </div>
      </div>
      {/* Table desktop */}
      <div className="hidden lg:block bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Produit</th>
              <th className="text-left px-4 py-3 font-semibold text-gray-600">Catégorie</th>
              <th className="text-center px-3 py-3 font-semibold text-gray-600 cursor-pointer hover:text-primary-900" onClick={()=>handleTri('stock')}><span className="flex items-center gap-1 justify-center">Stock <ArrowUpDown size={12}/></span></th>
              <th className="text-center px-3 py-3 font-semibold text-gray-600">Min</th>
              <th className="text-right px-4 py-3 font-semibold text-gray-600 cursor-pointer hover:text-primary-900" onClick={()=>handleTri('prixVente')}><span className="flex items-center gap-1 justify-end">Prix vente <ArrowUpDown size={12}/></span></th>
              {peutVoirPrixAchat && <th className="text-right px-4 py-3 font-semibold text-gray-600">Prix achat</th>}
              {peutVoirMarges && <th className="text-right px-4 py-3 font-semibold text-gray-600 cursor-pointer hover:text-primary-900" onClick={()=>handleTri('marge')}><span className="flex items-center gap-1 justify-end">Marge <ArrowUpDown size={12}/></span></th>}
              <th className="text-center px-3 py-3 font-semibold text-gray-600">Statut</th>
              {(peutModifierProduit||peutAjusterStock) && <th className="px-3 py-3"/>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {produitsFiltres.length===0 ? <tr><td colSpan={9}><EmptyState icon={<Package size={24}/>} title="Aucun produit trouvé"/></td></tr>
              : produitsFiltres.map(p=>(
              <tr key={p.id} className={`hover:bg-gray-50 transition-colors ${!p.actif?'opacity-50':''}`}>
                <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="text-lg">{p.emoji??'📦'}</span><span className="font-semibold text-gray-800">{p.nom}</span></div></td>
                <td className="px-4 py-3 text-gray-500">{p.categorie}</td>
                <td className="px-3 py-3 text-center font-bold text-gray-800">{p.stock} <span className="text-xs text-gray-400">{p.unite}</span></td>
                <td className="px-3 py-3 text-center text-gray-500">{p.stockMin}</td>
                <td className="px-4 py-3 text-right font-semibold text-primary-900">{formatCFA(p.prixVente)}</td>
                {peutVoirPrixAchat && <td className="px-4 py-3 text-right text-gray-500">{formatCFA(p.prixAchat)}</td>}
                {peutVoirMarges && <td className="px-4 py-3 text-right"><span className={`font-bold ${margeCalc(p)>=30?'text-success':margeCalc(p)>=15?'text-warning':'text-danger'}`}>{margeCalc(p).toFixed(1)}%</span></td>}
                <td className="px-3 py-3 text-center">{etatBadge(p)}</td>
                {(peutModifierProduit||peutAjusterStock) && (
                  <td className="px-3 py-3">
                    <div className="relative">
                      <button type="button" onClick={()=>setMenuOuvert(menuOuvert===p.id?null:p.id)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600"><MoreVertical size={16}/></button>
                      {menuOuvert===p.id && (
                        <div className="absolute right-0 top-8 z-20 bg-white rounded-xl shadow-modal border border-gray-100 w-48 py-1" onClick={()=>setMenuOuvert(null)}>
                          {peutModifierProduit && <button type="button" onClick={()=>setProduitEdite(p)} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700">✏️ Modifier</button>}
                          {peutAjusterStock && <button type="button" onClick={()=>setProduitAjust(p)} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700">📦 Ajuster le stock</button>}
                          {peutModifierProduit && <button type="button" onClick={()=>toggleActif(p.id)} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700">{p.actif?'🔒 Désactiver':'✅ Activer'}</button>}
                          {peutSupprimerProduit && <button type="button" onClick={()=>setProduitSuppr(p)} className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 text-danger">🗑️ Supprimer</button>}
                        </div>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Cards mobile */}
      <div className="lg:hidden space-y-3">
        {produitsFiltres.length===0 ? <EmptyState icon={<Package size={24}/>} title="Aucun produit trouvé"/>
          : produitsFiltres.map(p=>(
          <div key={p.id} className={`bg-white rounded-2xl border border-gray-100 shadow-card p-4 ${!p.actif?'opacity-50':''}`}>
            <div className="flex items-center gap-3 mb-3"><span className="text-2xl">{p.emoji??'📦'}</span><div className="flex-1 min-w-0"><p className="font-bold text-primary-900 truncate">{p.nom}</p><p className="text-xs text-gray-500">{p.categorie}</p></div>{etatBadge(p)}</div>
            <div className="grid grid-cols-3 gap-2 text-center mb-3">
              <div className="bg-gray-50 rounded-xl p-2"><p className="text-[10px] text-gray-500">Stock</p><p className="text-sm font-bold text-gray-800">{p.stock} {p.unite}</p></div>
              <div className="bg-gray-50 rounded-xl p-2"><p className="text-[10px] text-gray-500">Prix vente</p><p className="text-xs font-bold text-primary-900">{formatCFA(p.prixVente)}</p></div>
              {peutVoirMarges ? <div className="bg-gray-50 rounded-xl p-2"><p className="text-[10px] text-gray-500">Marge</p><p className="text-sm font-bold text-success">{margeCalc(p).toFixed(1)}%</p></div>
                : <div className="bg-gray-50 rounded-xl p-2"><p className="text-[10px] text-gray-500">Min</p><p className="text-sm font-bold text-gray-600">{p.stockMin}</p></div>}
            </div>
            <div className="flex gap-2">
              {peutModifierProduit && <Button variant="secondary" size="sm" fullWidth onClick={()=>setProduitEdite(p)}>✏️ Modifier</Button>}
              {peutAjusterStock && <Button variant="secondary" size="sm" fullWidth onClick={()=>setProduitAjust(p)}>📦 Stock</Button>}
              {peutSupprimerProduit && <Button variant="danger" size="sm" onClick={()=>setProduitSuppr(p)}>🗑️</Button>}
            </div>
          </div>
        ))}
      </div>
      <ModalProduit isOpen={modalAjout||!!produitEdite} onClose={()=>{setModalAjout(false);setProduitEdite(null)}} produit={produitEdite}/>
      <ModalAjustementStock produit={produitAjust} isOpen={!!produitAjust} onClose={()=>setProduitAjust(null)}/>
      <ConfirmModal isOpen={!!produitSuppr} onClose={()=>setProduitSuppr(null)} onConfirm={()=>{if(produitSuppr){supprimerProduit(produitSuppr.id);toast.succes('Produit supprimé')}}} title="Supprimer ce produit ?" message={`"${produitSuppr?.nom}" sera supprimé définitivement.`} confirmLabel="Supprimer" confirmVariant="danger"/>
    </div>
  )
}
export default Stocks
