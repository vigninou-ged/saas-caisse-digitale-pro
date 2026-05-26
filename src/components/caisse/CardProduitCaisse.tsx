import React, { useState, memo } from 'react'
import type { Produit } from '../../types'
import { getEtatStock } from '../../types'
import { formatCFA } from '../../utils/formatCFA'
import { Badge } from '../ui/Badge'
import { useStockTempsReel } from '../../hooks/useStockTempsReel'

const EMOJI: Record<string, string> = {
  boissons:'🥤', boulangerie:'🥖', epicerie:'🛒', electronique:'📱',
  vetements:'👕', hygiene:'🧴', alimentation:'🌽', divers:'📦',
}
const getEmoji = (p: Produit) =>
  p.emoji ?? EMOJI[p.categorie.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')] ?? '📦'

interface Props { produit: Produit; onAjouter: (p: Produit) => void }

export const CardProduitCaisse: React.FC<Props> = memo(({ produit, onAjouter }) => {
  const [clique, setClique] = useState(false)
  const { stockActuel, alerteRecente } = useStockTempsReel(produit.id)

  const etat = getEtatStock({ ...produit, stock: stockActuel })
  const rupture = etat === 'rupture'

  const handleClic = () => {
    if (rupture) return
    setClique(true)
    setTimeout(() => setClique(false), 200)
    // Vibration tactile mobile
    if ('vibrate' in navigator) navigator.vibrate(30)
    onAjouter({ ...produit, stock: stockActuel })
  }

  return (
    <button type="button" onClick={handleClic} disabled={rupture}
      className={`relative flex flex-col items-center text-center bg-white rounded-2xl border shadow-card p-3 gap-2 w-full transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500
        ${rupture ? 'opacity-50 cursor-not-allowed border-gray-200' : 'border-gray-200 hover:border-primary-400 hover:shadow-btn cursor-pointer'}
        ${clique ? 'scale-95' : 'scale-100'}
        ${alerteRecente ? 'ring-2 ring-warning animate-pulse' : ''}
      `}>
      {/* Badge stock */}
      <div className="absolute top-2 right-2">
        {etat === 'rupture' && <Badge variant="danger"   size="sm">Rupture</Badge>}
        {etat === 'bas'     && <Badge variant="warning"  size="sm">{stockActuel} restant{stockActuel > 1 ? 's' : ''}</Badge>}
        {etat === 'normal'  && <Badge variant="success"  size="sm">✓ {stockActuel}</Badge>}
      </div>
      {/* Alerte autre caisse */}
      {alerteRecente && (
        <div className="absolute top-2 left-2 w-2 h-2 rounded-full bg-warning animate-ping"/>
      )}
      {/* Image / emoji */}
      <div className="w-14 h-14 flex items-center justify-center flex-shrink-0">
        {produit.photo
          ? <img src={produit.photo} alt={produit.nom} loading="lazy" className="w-full h-full object-cover rounded-xl"/>
          : <span className="text-3xl leading-none">{getEmoji(produit)}</span>
        }
      </div>
      <p className="text-xs font-semibold text-gray-800 leading-tight line-clamp-2 w-full">{produit.nom}</p>
      <p className="text-sm font-bold text-primary-900 leading-none">{formatCFA(produit.prixVente)}</p>
    </button>
  )
})

CardProduitCaisse.displayName = 'CardProduitCaisse'
export default CardProduitCaisse
