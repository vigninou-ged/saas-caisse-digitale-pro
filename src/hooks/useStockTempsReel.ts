import { useProduitsStore } from '../stores/useProduitsStore'
import { useCaissesStore } from '../stores/useCaissesStore'

export const useStockTempsReel = (produitId: string) => {
  const { produits, mouvementsTempsReel } = useProduitsStore()
  const { caisseActive } = useCaissesStore()

  const produit = produits.find(p => p.id === produitId)
  const stockActuel = produit?.stock ?? 0

  // Mouvements des AUTRES caisses sur ce produit (5 derniers)
  const mouvementsAutresCaisses = mouvementsTempsReel
    .filter(m => m.produitId === produitId && m.caisseId !== (caisseActive?.id ?? ''))
    .slice(0, 5)

  // Alerte si une autre caisse vient de modifier ce stock
  const alerteRecente = mouvementsAutresCaisses.length > 0 &&
    (Date.now() - new Date(mouvementsAutresCaisses[0].timestamp).getTime()) < 30000

  return { stockActuel, mouvementsAutresCaisses, alerteRecente }
}
