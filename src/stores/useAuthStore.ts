import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Entreprise, Utilisateur } from '../types'

const COMPTE_TEST = {
  email: 'demo@letgodact.bj',
  motDePasse: 'Demo2026!',
  utilisateur: { id:'u1', nom:'Gédéon Demo', email:'demo@letgodact.bj', role:'proprietaire' as const, entrepriseId:'e1', actif:true, createdAt:new Date() },
  entreprise: { id:'e1', nom:'Boutique Demo Let God Act', ifu:'3202600001234', rccm:'RB/COT/24-A-12345', adresse:'Cotonou, Akpakpa, Bénin', telephone:'+229 97 00 00 00', nimDGI:'BJ-2024-DEMO001', tauxTVA:18, planAbonnement:'croitre' as const, messageRecu:'Merci pour votre achat ! Revenez nous voir 😊', createdAt:new Date() },
}

// Caissier de test secondaire
const CAISSIER_TEST = {
  email: 'caissier@letgodact.bj',
  motDePasse: 'Caisse2026!',
  utilisateur: { id:'u2', nom:'Aminata Sossou', email:'caissier@letgodact.bj', role:'caissier' as const, entrepriseId:'e1', actif:true, createdAt:new Date() },
  entreprise: COMPTE_TEST.entreprise,
}

interface AuthStore {
  utilisateur: Utilisateur | null
  entreprise: Entreprise | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, motDePasse: string) => Promise<void>
  logout: () => void
  updateEntreprise: (data: Partial<Entreprise>) => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      utilisateur: null, entreprise: null, token: null,
      isAuthenticated: false, isLoading: false,

      login: async (email, motDePasse) => {
        set({ isLoading: true })
        try {
          await new Promise(r => setTimeout(r, 800))
          if (email === COMPTE_TEST.email && motDePasse === COMPTE_TEST.motDePasse) {
            set({ utilisateur: COMPTE_TEST.utilisateur, entreprise: COMPTE_TEST.entreprise, token: `mock-${Date.now()}`, isAuthenticated: true })
          } else if (email === CAISSIER_TEST.email && motDePasse === CAISSIER_TEST.motDePasse) {
            set({ utilisateur: CAISSIER_TEST.utilisateur, entreprise: CAISSIER_TEST.entreprise, token: `mock-${Date.now()}`, isAuthenticated: true })
          } else {
            throw new Error('Email ou mot de passe incorrect')
          }
        } finally {
          set({ isLoading: false })
        }
      },

      logout: () => set({ utilisateur: null, entreprise: null, token: null, isAuthenticated: false }),
      updateEntreprise: (data) => set(s => ({ entreprise: s.entreprise ? { ...s.entreprise, ...data } : null })),
    }),
    { name: 'caisse-auth', partialize: s => ({ utilisateur: s.utilisateur, entreprise: s.entreprise, token: s.token, isAuthenticated: s.isAuthenticated }) }
  )
)
