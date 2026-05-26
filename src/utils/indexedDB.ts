import type { Vente } from '../types'
const DB_NAME = 'CaisseDigitalePro'; const DB_VERSION = 1
export const openDB = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const req = indexedDB.open(DB_NAME, DB_VERSION)
  req.onupgradeneeded = (e) => {
    const db = (e.target as IDBOpenDBRequest).result
    if (!db.objectStoreNames.contains('ventes_offline')) {
      const store = db.createObjectStore('ventes_offline', { keyPath: 'id' })
      store.createIndex('synced', 'synced', { unique: false })
    }
  }
  req.onsuccess = () => resolve(req.result)
  req.onerror = () => reject(req.error)
})
export const sauvegarderVenteOffline = async (vente: Vente): Promise<void> => {
  try { const db = await openDB(); db.transaction('ventes_offline','readwrite').objectStore('ventes_offline').put({ ...vente, synced:false, savedAt:new Date() }) } catch {}
}
export const getVentesNonSynced = async (): Promise<Vente[]> => {
  try { const db = await openDB(); return new Promise(res => { const req = db.transaction('ventes_offline','readonly').objectStore('ventes_offline').index('synced').getAll(false); req.onsuccess = () => res(req.result) }) } catch { return [] }
}
export const marquerVenteSynced = async (venteId: string): Promise<void> => {
  try {
    const db = await openDB()
    const tx = db.transaction('ventes_offline','readwrite'); const store = tx.objectStore('ventes_offline')
    const req = store.get(venteId); req.onsuccess = () => { if(req.result) store.put({...req.result,synced:true}) }
  } catch {}
}
