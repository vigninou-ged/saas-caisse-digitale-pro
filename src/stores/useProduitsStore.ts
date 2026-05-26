import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Produit, MouvementStock, TypeMouvement, MouvementStockTempsReel } from '../types'

const PRODUITS_INITIAUX: Produit[] = [
  { id:'1',  nom:'Eau minérale 1.5L',        categorie:'Boissons',   prixVente:500,  prixAchat:350,  stock:48, stockMin:10, unite:'bouteille', emoji:'💧', actif:true, createdAt:new Date('2026-01-01') },
  { id:'2',  nom:'Coca-Cola 33cl',            categorie:'Boissons',   prixVente:700,  prixAchat:500,  stock:3,  stockMin:6,  unite:'canette',   emoji:'🥤', actif:true, createdAt:new Date('2026-01-01') },
  { id:'3',  nom:'Pain baguette',             categorie:'Boulangerie',prixVente:200,  prixAchat:130,  stock:0,  stockMin:5,  unite:'pièce',     emoji:'🥖', actif:true, createdAt:new Date('2026-01-01') },
  { id:'4',  nom:'Lait concentré sucré 390g', categorie:'Épicerie',   prixVente:1200, prixAchat:900,  stock:24, stockMin:6,  unite:'boîte',     emoji:'🥛', actif:true, createdAt:new Date('2026-01-01') },
  { id:'5',  nom:'Savon de ménage 400g',      categorie:'Hygiène',    prixVente:600,  prixAchat:400,  stock:15, stockMin:5,  unite:'pièce',     emoji:'🧼', actif:true, createdAt:new Date('2026-01-01') },
  { id:'6',  nom:'Huile de palme 1L',         categorie:'Épicerie',   prixVente:1500, prixAchat:1100, stock:8,  stockMin:10, unite:'litre',     emoji:'🫙', actif:true, createdAt:new Date('2026-01-01') },
  { id:'7',  nom:'Sucre en poudre 1kg',       categorie:'Épicerie',   prixVente:800,  prixAchat:600,  stock:30, stockMin:10, unite:'kg',        emoji:'🍬', actif:true, createdAt:new Date('2026-01-01') },
  { id:'8',  nom:'Fanta Orange 33cl',         categorie:'Boissons',   prixVente:700,  prixAchat:500,  stock:2,  stockMin:6,  unite:'canette',   emoji:'🍊', actif:true, createdAt:new Date('2026-01-01') },
  { id:'9',  nom:'Allumettes',                categorie:'Divers',     prixVente:100,  prixAchat:60,   stock:50, stockMin:20, unite:'boîte',     emoji:'🔥', actif:true, createdAt:new Date('2026-01-01') },
  { id:'10', nom:'Sardines en boîte 125g',    categorie:'Épicerie',   prixVente:900,  prixAchat:650,  stock:18, stockMin:6,  unite:'boîte',     emoji:'🐟', actif:true, createdAt:new Date('2026-01-01') },
  { id:'11', nom:'Bougie chauffe-plat',       categorie:'Divers',     prixVente:200,  prixAchat:120,  stock:40, stockMin:10, unite:'pièce',     emoji:'🕯️',actif:true, createdAt:new Date('2026-01-01') },
  { id:'12', nom:'Sel iodé 1kg',              categorie:'Épicerie',   prixVente:300,  prixAchat:180,  stock:25, stockMin:8,  unite:'kg',        emoji:'🧂', actif:true, createdAt:new Date('2026-01-01') },
  { id:'13', nom:'Cube Maggi x12',            categorie:'Épicerie',   prixVente:500,  prixAchat:350,  stock:0,  stockMin:10, unite:'plaquette', emoji:'🟨', actif:true, createdAt:new Date('2026-01-01') },
  { id:'14', nom:'Shampooing 200ml',           categorie:'Hygiène',    prixVente:1500, prixAchat:1100, stock:7,  stockMin:5,  unite:'flacon',    emoji:'🧴', actif:true, createdAt:new Date('2026-01-01') },
  { id:'15', nom:'Bière Béninoise 65cl',      categorie:'Boissons',   prixVente:1000, prixAchat:700,  stock:36, stockMin:12, unite:'bouteille', emoji:'🍺', actif:true, createdAt:new Date('2026-01-01') },
]

let cpt = 100
const genId  = () => `p${Date.now()}_${++cpt}`
const genMvtId = () => `mvt${Date.now()}_${Math.random().toString(36).slice(2,6)}`

interface ProduitsStore {
  produits: Produit[]
  mouvementsStock: MouvementStock[]
  mouvementsTempsReel: MouvementStockTempsReel[]
  ajouterProduit: (data: Omit<Produit,'id'|'createdAt'>) => string
  modifierProduit: (id: string, data: Partial<Produit>) => void
  supprimerProduit: (id: string) => void
  toggleActif: (id: string) => void
  deduireStock: (id: string, qte: number, caisseId: string, caisseNom: string, venteId?: string) => boolean
  ajouterStock: (id: string, qte: number, motif?: string) => void
  ajusterStock: (id: string, nouvelleQte: number, motif?: string) => void
  enregistrerPerte: (id: string, qte: number, motif?: string) => void
  verifierStockSuffisant: (id: string, qte: number) => { suffisant: boolean; stockActuel: number }
  getStockActuel: (id: string) => number
  getProduitsActifs: () => Produit[]
  getProduitsEnRupture: () => Produit[]
  getProduitsStockBas: () => Produit[]
  getValeurStockTotal: () => number
  getCategories: () => string[]
}

const mkMvt = (produitId: string, type: TypeMouvement, qte: number, avant: number, apres: number, motif?: string, venteId?: string): MouvementStock => ({
  id: genMvtId(), produitId, type, quantite: qte, stockAvant: avant, stockApres: apres, motif, venteId, createdAt: new Date()
})

export const useProduitsStore = create<ProduitsStore>()(
  persist(
    (set, get) => ({
      produits: PRODUITS_INITIAUX,
      mouvementsStock: [],
      mouvementsTempsReel: [],

      ajouterProduit: (data) => {
        const id = genId()
        set(s => ({ produits: [...s.produits, { ...data, id, createdAt: new Date() }] }))
        return id
      },
      modifierProduit: (id, data) => set(s => ({ produits: s.produits.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date() } : p) })),
      supprimerProduit: (id) => set(s => ({ produits: s.produits.filter(p => p.id !== id) })),
      toggleActif: (id) => set(s => ({ produits: s.produits.map(p => p.id === id ? { ...p, actif: !p.actif } : p) })),

      /** Déduit du stock — retourne false si stock insuffisant */
      deduireStock: (id, qte, caisseId, caisseNom, venteId) => {
        const p = get().produits.find(x => x.id === id)
        if (!p) return false
        if (p.stock < qte) return false   // Stock insuffisant — bloque
        const ancienStock = p.stock
        const nouveauStock = ancienStock - qte
        const mvt: MouvementStockTempsReel = {
          produitId: id, produitNom: p.nom,
          ancienStock, nouveauStock, delta: -qte,
          caisseId, caisseNom, timestamp: new Date(),
        }
        set(s => ({
          produits: s.produits.map(x => x.id === id ? { ...x, stock: nouveauStock, updatedAt: new Date() } : x),
          mouvementsStock: [...s.mouvementsStock, mkMvt(id,'sortie_vente',qte,ancienStock,nouveauStock,undefined,venteId)],
          mouvementsTempsReel: [mvt, ...s.mouvementsTempsReel.slice(0,99)],
        }))
        return true
      },

      ajouterStock: (id, qte, motif) => {
        const p = get().produits.find(x => x.id === id); if (!p) return
        const apres = p.stock + qte
        set(s => ({
          produits: s.produits.map(x => x.id === id ? { ...x, stock: apres } : x),
          mouvementsStock: [...s.mouvementsStock, mkMvt(id,'entree',qte,p.stock,apres,motif)],
        }))
      },

      ajusterStock: (id, nouvelleQte, motif) => {
        const p = get().produits.find(x => x.id === id); if (!p) return
        set(s => ({
          produits: s.produits.map(x => x.id === id ? { ...x, stock: nouvelleQte } : x),
          mouvementsStock: [...s.mouvementsStock, mkMvt(id,'ajustement',Math.abs(nouvelleQte-p.stock),p.stock,nouvelleQte,motif)],
        }))
      },

      enregistrerPerte: (id, qte, motif) => {
        const p = get().produits.find(x => x.id === id); if (!p) return
        const apres = Math.max(0, p.stock - qte)
        set(s => ({
          produits: s.produits.map(x => x.id === id ? { ...x, stock: apres } : x),
          mouvementsStock: [...s.mouvementsStock, mkMvt(id,'perte',qte,p.stock,apres,motif)],
        }))
      },

      verifierStockSuffisant: (id, qte) => {
        const p = get().produits.find(x => x.id === id)
        if (!p) return { suffisant: false, stockActuel: 0 }
        return { suffisant: p.stock >= qte, stockActuel: p.stock }
      },

      getStockActuel: (id) => get().produits.find(p => p.id === id)?.stock ?? 0,
      getProduitsActifs: () => get().produits.filter(p => p.actif),
      getProduitsEnRupture: () => get().produits.filter(p => p.actif && p.stock <= 0),
      getProduitsStockBas: () => get().produits.filter(p => p.actif && p.stock > 0 && p.stock <= p.stockMin),
      getValeurStockTotal: () => get().produits.reduce((a,p) => a + p.stock * p.prixAchat, 0),
      getCategories: () => Array.from(new Set(get().produits.map(p => p.categorie))).sort(),
    }),
    { name: 'caisse-produits', partialize: s => ({ produits: s.produits, mouvementsStock: s.mouvementsStock }) }
  )
)
