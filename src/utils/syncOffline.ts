import { getVentesNonSynced, marquerVenteSynced } from './indexedDB'
import { mecefService } from '../services/mecef'

export const syncVentesOffline = async (): Promise<number> => {
  let synced = 0
  try {
    const ventes = await getVentesNonSynced()
    for (const vente of ventes) {
      try {
        await mecefService.soumettre(vente)
        await marquerVenteSynced(vente.id)
        synced++
      } catch {
        // Continuer avec les autres ventes
      }
    }
  } catch {
    // IndexedDB indisponible — ignorer
  }
  return synced
}
