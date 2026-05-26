import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Caisse, SessionCaisse } from '../types'

interface CaissesStore {
  caisses: Caisse[]
  caisseActive: Caisse | null
  sessionActive: SessionCaisse | null
  ajouterCaisse: (nom: string, entrepriseId?: string) => void
  modifierCaisse: (id: string, nom: string) => void
  desactiverCaisse: (id: string) => void
  supprimerCaisse: (id: string) => void
  ouvrirCaisse: (caisseId: string, utilisateurId: string, caissierNom: string, soldeOuverture: number) => void
  fermerCaisse: (caisseId: string) => void
  setCaisseActive: (caisse: Caisse | null) => void
  getCaissesLibres: () => Caisse[]
  getCaissesOccupees: () => Caisse[]
  getNbCaisses: () => number
}

const CAISSE_DEFAUT: Caisse = {
  id: 'caisse-1',
  nom: 'Caisse 1',
  entrepriseId: 'e1',
  caissierActuelId: null,
  caissierActuelNom: null,
  statut: 'fermee',
  heureOuverture: null,
  soldeOuverture: 0,
  actif: true,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
}

export const useCaissesStore = create<CaissesStore>()(
  persist(
    (set, get) => ({
      caisses: [CAISSE_DEFAUT],
      caisseActive: null,
      sessionActive: null,

      ajouterCaisse: (nom, entrepriseId = 'e1') => set(s => ({
        caisses: [...s.caisses, {
          id: `caisse-${Date.now()}`,
          nom,
          entrepriseId,
          caissierActuelId: null,
          caissierActuelNom: null,
          statut: 'fermee' as const,
          heureOuverture: null,
          soldeOuverture: 0,
          actif: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }]
      })),

      modifierCaisse: (id, nom) => set(s => ({
        caisses: s.caisses.map(c => c.id === id ? { ...c, nom, updatedAt: new Date() } : c),
        // Mettre à jour la caisse active si c'est elle
        caisseActive: s.caisseActive?.id === id ? { ...s.caisseActive, nom } : s.caisseActive,
      })),

      desactiverCaisse: (id) => set(s => ({
        caisses: s.caisses.map(c => c.id === id ? { ...c, actif: false, updatedAt: new Date() } : c),
        caisseActive: s.caisseActive?.id === id ? null : s.caisseActive,
      })),

      supprimerCaisse: (id) => set(s => ({
        caisses: s.caisses.filter(c => c.id !== id),
        caisseActive: s.caisseActive?.id === id ? null : s.caisseActive,
      })),

      ouvrirCaisse: (caisseId, utilisateurId, caissierNom, soldeOuverture) => {
        const caisse = get().caisses.find(c => c.id === caisseId)
        if (!caisse) return
        const caisseOuverte: Caisse = {
          ...caisse,
          statut: 'ouverte',
          caissierActuelId: utilisateurId,
          caissierActuelNom: caissierNom,
          heureOuverture: new Date(),
          soldeOuverture,
          updatedAt: new Date(),
        }
        const session: SessionCaisse = {
          id: `session-${Date.now()}`,
          caisseId,
          caisseNom: caisse.nom,
          caissierNom,
          dateOuverture: new Date(),
          dateCloture: null,
          soldeOuverture,
          ventesSession: [],
          estCloturee: false,
        }
        set(s => ({
          caisses: s.caisses.map(c => c.id === caisseId ? caisseOuverte : c),
          caisseActive: caisseOuverte,
          sessionActive: session,
        }))
      },

      fermerCaisse: (caisseId) => set(s => ({
        caisses: s.caisses.map(c => c.id === caisseId ? {
          ...c,
          statut: 'fermee' as const,
          caissierActuelId: null,
          caissierActuelNom: null,
          heureOuverture: null,
          updatedAt: new Date(),
        } : c),
        caisseActive: null,
        sessionActive: s.sessionActive
          ? { ...s.sessionActive, dateCloture: new Date(), estCloturee: true }
          : null,
      })),

      setCaisseActive: (caisse) => set({ caisseActive: caisse }),

      getCaissesLibres: () => get().caisses.filter(c => c.actif && c.statut === 'fermee'),
      getCaissesOccupees: () => get().caisses.filter(c => c.actif && c.statut === 'ouverte'),
      getNbCaisses: () => get().caisses.filter(c => c.actif).length,
    }),
    {
      name: 'caisses-storage',
      partialize: s => ({ caisses: s.caisses, caisseActive: s.caisseActive, sessionActive: s.sessionActive }),
    }
  )
)
