import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { LigneVente, Produit, Vente } from '../types'
import { TVA_RATE } from '../utils/calculTVA'
import { isSameDay } from '../utils/dateUtils'

function calculerTotaux(panier: LigneVente[], remiseGlobale: number) {
  const totalHTBrut = panier.reduce((a, l) => {
    // Lignes avec produit exonéré TVA : on calcule quand même le HT normalement
    return a + l.totalHT
  }, 0)
  const montantRemise = Math.round(totalHTBrut * (remiseGlobale / 100))
  const totalHT = totalHTBrut - montantRemise
  // TVA uniquement sur les produits non exonérés
  const totalHTTaxable = panier
    .filter(l => !l.produit.exonereTVA)
    .reduce((a,l) => a + l.totalHT, 0) - montantRemise
  const montantTVA = Math.round(Math.max(0, totalHTTaxable) * TVA_RATE)
  const totalTTC = totalHT + montantTVA
  return { totalHT, montantTVA, totalTTC, montantRemise }
}

interface CaisseStore {
  panier: LigneVente[]
  remiseGlobale: number
  clientId: string | null
  clientNom: string | null
  noteVente: string
  totalHT: number
  montantTVA: number
  totalTTC: number
  montantRemise: number
  venteEnCours: Vente | null
  ventesJour: Vente[]
  caJour: number
  nbVentesJour: number

  ajouterProduit: (produit: Produit) => { succes: boolean; message?: string }
  modifierQuantite: (produitId: string, delta: number) => void
  modifierPrixLigne: (produitId: string, nouveauPrix: number) => void
  supprimerLigne: (produitId: string) => void
  viderPanier: () => void
  setRemiseGlobale: (remise: number) => void
  setClientId: (id: string | null, nom?: string) => void
  setNoteVente: (note: string) => void
  setVenteEnCours: (vente: Vente | null) => void
  ajouterVente: (vente: Vente) => void
  reinitialiserJour: () => void
  getNumeroFacture: () => string
}

export const useCaisseStore = create<CaisseStore>()(
  persist(
    (set, get) => ({
      panier: [], remiseGlobale: 0, clientId: null, clientNom: null, noteVente: '',
      totalHT: 0, montantTVA: 0, totalTTC: 0, montantRemise: 0,
      venteEnCours: null, ventesJour: [], caJour: 0, nbVentesJour: 0,

      ajouterProduit: (produit) => {
        const { panier, remiseGlobale } = get()
        const ligneExistante = panier.find(l => l.produit.id === produit.id)
        const qteActuelle = ligneExistante?.quantite ?? 0
        // Vérification stock (soft check — le hard check est dans finaliserVente)
        if (produit.stock <= 0) {
          return { succes: false, message: `${produit.nom} est en rupture de stock` }
        }
        if (qteActuelle >= produit.stock) {
          return { succes: false, message: `Stock insuffisant (${produit.stock} disponible${produit.stock > 1 ? 's' : ''})` }
        }
        const nouveauPanier = ligneExistante
          ? panier.map(l => l.produit.id !== produit.id ? l : {
              ...l, quantite: l.quantite + 1,
              totalHT: Math.round(l.prixUnitaire * (l.quantite + 1) * (1 - l.remise / 100)),
            })
          : [...panier, { produit, quantite: 1, prixUnitaire: produit.prixVente, remise: 0, totalHT: produit.prixVente }]
        set({ panier: nouveauPanier, ...calculerTotaux(nouveauPanier, remiseGlobale) })
        return { succes: true }
      },

      modifierQuantite: (produitId, delta) => {
        const { panier, remiseGlobale } = get()
        const ligne = panier.find(l => l.produit.id === produitId)
        if (!ligne) return
        const nouvelleQte = ligne.quantite + delta
        if (nouvelleQte > ligne.produit.stock && delta > 0) return // Limite stock
        const nouveauPanier = panier
          .map(l => l.produit.id !== produitId ? l : { ...l, quantite: nouvelleQte, totalHT: Math.round(l.prixUnitaire * nouvelleQte * (1 - l.remise / 100)) })
          .filter(l => l.quantite > 0)
        set({ panier: nouveauPanier, ...calculerTotaux(nouveauPanier, remiseGlobale) })
      },

      modifierPrixLigne: (produitId, nouveauPrix) => {
        if (nouveauPrix <= 0) return
        const { panier, remiseGlobale } = get()
        const nouveauPanier = panier.map(l => l.produit.id !== produitId ? l : {
          ...l, prixUnitaire: nouveauPrix, totalHT: Math.round(nouveauPrix * l.quantite * (1 - l.remise / 100))
        })
        set({ panier: nouveauPanier, ...calculerTotaux(nouveauPanier, remiseGlobale) })
      },

      supprimerLigne: (produitId) => {
        const { panier, remiseGlobale } = get()
        const nouveauPanier = panier.filter(l => l.produit.id !== produitId)
        set({ panier: nouveauPanier, ...calculerTotaux(nouveauPanier, remiseGlobale) })
      },

      viderPanier: () => set({
        panier: [], remiseGlobale: 0, clientId: null, clientNom: null, noteVente: '',
        totalHT: 0, montantTVA: 0, totalTTC: 0, montantRemise: 0,
      }),

      setRemiseGlobale: (remise) => {
        const r = Math.max(0, Math.min(100, remise))
        set({ remiseGlobale: r, ...calculerTotaux(get().panier, r) })
      },

      setClientId: (id, nom) => set({ clientId: id, clientNom: nom ?? null }),
      setNoteVente: (note) => set({ noteVente: note }),
      setVenteEnCours: (vente) => set({ venteEnCours: vente }),

      ajouterVente: (vente) => {
        const { ventesJour } = get()
        // Purger les ventes d'un autre jour
        const ventesAujourdhui = ventesJour.filter(v => isSameDay(new Date(v.createdAt), new Date()))
        const nouvelles = [...ventesAujourdhui, vente]
        const caJour = nouvelles.filter(v => v.statut === 'validee').reduce((a,v) => a + v.totalTTC, 0)
        set({ ventesJour: nouvelles, caJour, nbVentesJour: nouvelles.filter(v => v.statut === 'validee').length })
      },

      reinitialiserJour: () => set({ ventesJour: [], caJour: 0, nbVentesJour: 0 }),

      /** Retourne le prochain numéro de facture formaté */
      getNumeroFacture: () => {
        const annee = new Date().getFullYear()
        const nb = get().ventesJour.length + 1
        return `FACT-${annee}-${String(nb).padStart(3, '0')}`
      },
    }),
    {
      name: 'caisse-panier',
      partialize: s => ({
        panier: s.panier, remiseGlobale: s.remiseGlobale, clientId: s.clientId, clientNom: s.clientNom,
        totalHT: s.totalHT, montantTVA: s.montantTVA, totalTTC: s.totalTTC, montantRemise: s.montantRemise,
        ventesJour: s.ventesJour, caJour: s.caJour, nbVentesJour: s.nbVentesJour,
      }),
    }
  )
)
