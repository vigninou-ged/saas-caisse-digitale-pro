import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Client } from '../types'
const CLIENTS_INITIAUX: Client[] = [
  { id:'c1', nom:'Adjoua Marie',   telephone:'97112233', email:'adjoua@gmail.com', soldeDu:5000,  totalAchats:125000, nbAchats:18, estVIP:true,  createdAt:new Date('2026-01-15') },
  { id:'c2', nom:'Kofi Emmanuel',  telephone:'96445566', soldeDu:0,     totalAchats:48000,  nbAchats:7,  estVIP:false, createdAt:new Date('2026-02-01') },
  { id:'c3', nom:'Fatima Alabi',   telephone:'67889900', soldeDu:12500, totalAchats:230000, nbAchats:34, estVIP:true,  createdAt:new Date('2026-01-05') },
  { id:'c4', nom:'Pascal Dossou',  telephone:'94223344', soldeDu:0,     totalAchats:15000,  nbAchats:3,  estVIP:false, createdAt:new Date('2026-03-10') },
]
let cpt = 10; const genId = () => `c${Date.now()}_${++cpt}`
interface ClientsStore {
  clients: Client[]
  ajouterClient: (data: Omit<Client,'id'|'createdAt'|'totalAchats'|'nbAchats'>) => string
  modifierClient: (id: string, data: Partial<Client>) => void
  supprimerClient: (id: string) => void
  enregistrerAchat: (clientId: string, montant: number) => void
  ajouterCredit: (clientId: string, montant: number) => void
  encaisserCredit: (clientId: string, montant: number) => void
}
export const useClientsStore = create<ClientsStore>()(
  persist(
    (set) => ({
      clients: CLIENTS_INITIAUX,
      ajouterClient: (data) => {
        const id = genId()
        set(s => ({ clients: [...s.clients, { ...data, id, totalAchats:0, nbAchats:0, createdAt:new Date() }] }))
        return id
      },
      modifierClient: (id, data) => set(s => ({ clients: s.clients.map(c => c.id===id ? { ...c, ...data, updatedAt:new Date() } : c) })),
      supprimerClient: (id) => set(s => ({ clients: s.clients.filter(c => c.id!==id) })),
      enregistrerAchat: (clientId, montant) => set(s => ({
        clients: s.clients.map(c => c.id===clientId ? { ...c, totalAchats:c.totalAchats+montant, nbAchats:c.nbAchats+1 } : c)
      })),
      ajouterCredit: (clientId, montant) => set(s => ({
        clients: s.clients.map(c => c.id===clientId ? { ...c, soldeDu:c.soldeDu+montant } : c)
      })),
      encaisserCredit: (clientId, montant) => set(s => ({
        clients: s.clients.map(c => c.id===clientId ? { ...c, soldeDu:Math.max(0, c.soldeDu-montant) } : c)
      })),
    }),
    { name:'caisse-clients', partialize:s=>({ clients:s.clients }) }
  )
)
