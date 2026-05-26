import React, { useState } from 'react'
import { Trash2, ShoppingCart, Minus, Plus, Percent, X, Users, Edit } from 'lucide-react'
import { useCaisseStore } from '../../stores/useCaisseStore'
import { useClientsStore } from '../../stores/useClientsStore'
import { usePermissions } from '../../hooks/usePermissions'
import { formatCFA } from '../../utils/formatCFA'
import { Button } from '../ui/Button'
import { EmptyState } from '../ui/EmptyState'
import type { ModePaiement } from '../../types'

interface Props { onPayer: (mode: ModePaiement) => void }
export const PanierVente: React.FC<Props> = ({ onPayer }) => {
  const { panier, remiseGlobale, totalHT, montantTVA, totalTTC, montantRemise, clientId, clientNom,
          modifierQuantite, modifierPrixLigne, supprimerLigne, viderPanier, setRemiseGlobale, setClientId } = useCaisseStore()
  const { clients } = useClientsStore()
  const { peutFaireRemise, peutModifierProduit } = usePermissions()

  const [showRemise, setShowRemise]         = useState(false)
  const [showClients, setShowClients]       = useState(false)
  const [showEditPrix, setShowEditPrix]     = useState<string|null>(null)
  const [remiseInput, setRemiseInput]       = useState('')
  const [searchClient, setSearchClient]     = useState('')
  const [nouveauPrix, setNouveauPrix]       = useState('')

  const nbArticles = panier.reduce((a,l) => a+l.quantite, 0)
  const clientsFiltres = clients.filter(c => c.nom.toLowerCase().includes(searchClient.toLowerCase()) || c.telephone.includes(searchClient))

  const handleRemise = () => {
    const v = parseFloat(remiseInput)
    if (!isNaN(v) && v>=0 && v<=100) setRemiseGlobale(v)
    setShowRemise(false)
  }

  const handleEditPrix = (produitId: string) => {
    const v = parseFloat(nouveauPrix)
    if (!isNaN(v) && v>0) modifierPrixLigne(produitId, v)
    setShowEditPrix(null); setNouveauPrix('')
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-2">
          <ShoppingCart size={18} className="text-primary-900"/>
          <span className="font-bold text-primary-900">Panier</span>
          {nbArticles>0 && <span className="text-xs bg-primary-900 text-white rounded-full px-2 py-0.5 font-bold">{nbArticles}</span>}
        </div>
        {panier.length>0 && (
          <div className="flex gap-1.5">
            <button type="button" onClick={()=>setShowClients(!showClients)} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg transition-colors ${clientId?'bg-primary-100 text-primary-900':'text-primary-600 hover:bg-primary-50'}`}>
              <Users size={13}/>Client
            </button>
            {peutFaireRemise && (
              <button type="button" onClick={()=>setShowRemise(!showRemise)} className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-900 px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors">
                <Percent size={13}/> Remise
              </button>
            )}
            <button type="button" onClick={viderPanier} className="flex items-center gap-1 text-xs text-danger hover:text-red-800 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors">
              <Trash2 size={13}/> Vider
            </button>
          </div>
        )}
      </div>

      {/* Sélection client */}
      {showClients && (
        <div className="px-3 py-2 bg-primary-50 border-b border-primary-100 flex-shrink-0">
          <div className="flex items-center gap-2 mb-2">
            <input value={searchClient} onChange={e=>setSearchClient(e.target.value)} placeholder="Rechercher un client..." className="flex-1 h-8 px-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:border-primary-500"/>
            <button type="button" onClick={()=>{setShowClients(false);setSearchClient('')}} className="text-gray-400 hover:text-gray-600"><X size={16}/></button>
          </div>
          {clientId && <div className="flex items-center justify-between mb-1 text-xs bg-white rounded-lg px-2 py-1"><span className="font-semibold text-primary-900">👤 {clientNom}</span><button type="button" onClick={()=>setClientId(null)} className="text-gray-400 hover:text-danger"><X size={12}/></button></div>}
          <div className="max-h-28 overflow-y-auto space-y-1">
            {clientsFiltres.map(c => (
              <button key={c.id} type="button" onClick={()=>{setClientId(c.id,c.nom);setShowClients(false);setSearchClient('')}}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors ${clientId===c.id?'bg-primary-100 text-primary-900':'bg-white hover:bg-gray-50 text-gray-700'}`}>
                <span className="font-semibold">{c.nom}</span> · {c.telephone}
                {c.soldeDu>0 && <span className="ml-1 text-danger font-semibold">({formatCFA(c.soldeDu)} dû)</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Remise */}
      {showRemise && (
        <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 border-b border-primary-100 flex-shrink-0">
          <input type="number" min="0" max="100" value={remiseInput} onChange={e=>setRemiseInput(e.target.value)} placeholder="Ex: 10" className="flex-1 h-9 px-3 rounded-lg border border-primary-300 text-sm focus:outline-none focus:border-primary-500"/>
          <span className="text-sm text-gray-500">%</span>
          <button type="button" onClick={handleRemise} className="h-9 px-3 bg-primary-900 text-white rounded-lg text-sm font-semibold">OK</button>
          <button type="button" onClick={()=>{setShowRemise(false);setRemiseGlobale(0)}} className="text-gray-400 hover:text-gray-600"><X size={16}/></button>
        </div>
      )}

      {/* Liste articles */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {panier.length===0
          ? <EmptyState icon={<ShoppingCart size={24}/>} title="Panier vide" description="Ajoutez des produits depuis le catalogue"/>
          : panier.map(ligne=>(
            <div key={ligne.produit.id} className="flex items-center gap-2 bg-gray-50 rounded-xl p-2.5">
              <span className="text-base flex-shrink-0">{ligne.produit.emoji??'📦'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">{ligne.produit.nom}</p>
                <div className="flex items-center gap-1">
                  {showEditPrix===ligne.produit.id ? (
                    <div className="flex items-center gap-1">
                      <input type="number" value={nouveauPrix} onChange={e=>setNouveauPrix(e.target.value)} className="w-20 h-6 px-1.5 text-xs border border-primary-300 rounded-lg focus:outline-none" autoFocus onKeyDown={e=>{ if(e.key==='Enter') handleEditPrix(ligne.produit.id); if(e.key==='Escape') setShowEditPrix(null) }}/>
                      <button type="button" onClick={()=>handleEditPrix(ligne.produit.id)} className="text-success text-xs">✓</button>
                    </div>
                  ) : (
                    <button type="button" onClick={()=>{ if(peutModifierProduit){ setShowEditPrix(ligne.produit.id); setNouveauPrix(String(ligne.prixUnitaire)) }}} className={`text-[11px] text-gray-500 flex items-center gap-0.5 ${peutModifierProduit?'hover:text-primary-600 cursor-pointer':''}`}>
                      {formatCFA(ligne.prixUnitaire)} × {ligne.quantite}
                      {peutModifierProduit && <Edit size={9}/>}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button type="button" onClick={()=>modifierQuantite(ligne.produit.id,-1)} className="w-6 h-6 rounded-lg bg-primary-900 text-white flex items-center justify-center hover:bg-primary-600"><Minus size={12}/></button>
                <span className="text-xs font-bold w-5 text-center">{ligne.quantite}</span>
                <button type="button" onClick={()=>modifierQuantite(ligne.produit.id,1)} className="w-6 h-6 rounded-lg bg-primary-900 text-white flex items-center justify-center hover:bg-primary-600"><Plus size={12}/></button>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <p className="text-xs font-bold text-primary-900 min-w-[60px] text-right">{formatCFA(ligne.totalHT)}</p>
                <button type="button" onClick={()=>supprimerLigne(ligne.produit.id)} className="text-gray-300 hover:text-danger transition-colors ml-1"><Trash2 size={13}/></button>
              </div>
            </div>
          ))
        }
      </div>

      {/* Totaux + paiement */}
      {panier.length>0 && (
        <>
          {clientId && (
            <div className="px-4 py-2 bg-primary-50 border-t border-primary-100 flex-shrink-0">
              <p className="text-xs font-semibold text-primary-700">👤 Client : {clientNom}</p>
            </div>
          )}
          <div className="px-4 py-3 border-t border-gray-100 space-y-1.5 flex-shrink-0">
            {montantRemise>0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Remise ({remiseGlobale}%)</span><span className="text-danger font-semibold">-{formatCFA(montantRemise)}</span></div>}
            <div className="flex justify-between text-sm"><span className="text-gray-500">Sous-total HT</span><span className="font-medium">{formatCFA(totalHT)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-500">TVA 18%</span><span className="font-medium">{formatCFA(montantTVA)}</span></div>
            <div className="flex justify-between pt-2 border-t border-gray-200">
              <span className="font-bold text-primary-900 text-base">Total TTC</span>
              <span className="font-bold text-primary-900 text-xl">{formatCFA(totalTTC)}</span>
            </div>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2 flex-shrink-0 border-t border-gray-100">
            <button type="button" onClick={()=>onPayer('cash')} className="py-3 rounded-xl text-xs font-bold border-2 border-green-300 text-success bg-green-50 hover:bg-green-100 transition-colors flex items-center justify-center gap-1.5">💵 Cash</button>
            <button type="button" onClick={()=>onPayer('mtn')} className="py-3 rounded-xl text-xs font-bold border-2 border-yellow-300 text-yellow-700 bg-yellow-50 hover:bg-yellow-100 transition-colors flex items-center justify-center gap-1.5">📱 MTN MoMo</button>
            <button type="button" onClick={()=>onPayer('moov')} className="py-3 rounded-xl text-xs font-bold border-2 border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors flex items-center justify-center gap-1.5">📱 Moov Money</button>
            <button type="button" onClick={()=>onPayer('credit')} className={`py-3 rounded-xl text-xs font-bold border-2 transition-colors flex items-center justify-center gap-1.5 ${clientId?'border-red-300 text-danger bg-red-50 hover:bg-red-100':'border-gray-200 text-gray-400 bg-gray-50 cursor-not-allowed'}`} title={!clientId?'Sélectionnez un client d\'abord':''}>💳 À crédit</button>
          </div>
        </>
      )}
    </div>
  )
}
export default PanierVente
