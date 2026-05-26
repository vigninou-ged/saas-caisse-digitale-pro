import React, { useState, useMemo, useCallback, useRef } from 'react'
import { Search, X } from 'lucide-react'
import type { Produit } from '../../types'
import { CardProduitCaisse } from './CardProduitCaisse'
import { EmptyState } from '../ui/EmptyState'
import { useProduitsStore } from '../../stores/useProduitsStore'
export const CatalogueProduits: React.FC<{onAjouterAuPanier:(p:Produit)=>void}> = ({ onAjouterAuPanier }) => {
  const { getProduitsActifs } = useProduitsStore()
  const produits = getProduitsActifs()
  const [recherche, setRecherche] = useState('')
  const [rechercheAff, setRechercheAff] = useState('')
  const [catActive, setCatActive] = useState('Tous')
  const debRef = useRef<ReturnType<typeof setTimeout>|null>(null)
  const handleRecherche = useCallback((v:string) => {
    setRechercheAff(v)
    if(debRef.current) clearTimeout(debRef.current)
    debRef.current = setTimeout(()=>setRecherche(v),300)
  },[])
  const categories = useMemo(()=>['Tous',...Array.from(new Set(produits.map(p=>p.categorie))).sort()],[produits])
  const filtres = useMemo(()=>produits.filter(p=>(catActive==='Tous'||p.categorie===catActive)&&(recherche===''||p.nom.toLowerCase().includes(recherche.toLowerCase()))),[produits,catActive,recherche])
  return (
    <div className="flex flex-col h-full gap-3">
      <div className="relative flex items-center">
        <Search size={16} className="absolute left-3.5 text-gray-400 pointer-events-none"/>
        <input type="search" value={rechercheAff} onChange={e=>handleRecherche(e.target.value)} placeholder="Rechercher un produit..."
          className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-gray-200 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-colors"/>
        {rechercheAff && <button type="button" onClick={()=>{setRechercheAff('');setRecherche('')}} className="absolute right-3 text-gray-400 hover:text-gray-600"><X size={15}/></button>}
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
        {categories.map(cat=>(
          <button key={cat} type="button" onClick={()=>setCatActive(cat)}
            className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${catActive===cat?'bg-primary-900 text-white':'bg-white border border-gray-200 text-gray-600 hover:border-primary-300'}`}>
            {cat}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain -mx-1 px-1">
        {filtres.length===0
          ? <EmptyState icon={<Search size={24}/>} title="Aucun produit trouvé" description={recherche?`Aucun résultat pour "${recherche}"`:undefined} actionLabel={recherche?'Effacer':undefined} onAction={recherche?()=>{setRechercheAff('');setRecherche('')}:undefined}/>
          : <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4">{filtres.map(p=><CardProduitCaisse key={p.id} produit={p} onAjouter={onAjouterAuPanier}/>)}</div>
        }
      </div>
      {filtres.length>0 && <p className="text-xs text-gray-400 text-center flex-shrink-0">{filtres.length} produit{filtres.length>1?'s':''}</p>}
    </div>
  )
}
export default CatalogueProduits
