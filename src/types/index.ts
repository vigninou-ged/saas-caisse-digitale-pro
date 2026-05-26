// ─────────────────────────────────────────────────────────────────────────────
// /src/types/index.ts — Caisse Digitale Pro — Types complets v2
// ─────────────────────────────────────────────────────────────────────────────

// ── Enums et unions ───────────────────────────────────────────────────────────

export type ModePaiement    = 'cash' | 'mtn' | 'moov' | 'credit'
export type StatutVente     = 'en_cours' | 'validee' | 'annulee'
export type EtatStock       = 'normal' | 'bas' | 'rupture'
export type StatutCaisse    = 'ouverte' | 'fermee' | 'suspendue'
export type TypeMouvement   = 'entree' | 'sortie_vente' | 'ajustement' | 'perte'
export type TypeMotif       = 'Réception fournisseur' | 'Retour client' | 'Transfert' | 'Inventaire physique' | 'Correction erreur' | 'Perte' | 'Casse' | 'Don' | 'Autre'
export type PlanAbonnement  = 'demarrer' | 'croitre' | 'dominer'
export type OperateurMoMo   = 'mtn' | 'moov'
export type RoleUtilisateur = 'proprietaire' | 'gestionnaire' | 'caissier' | 'comptable' | 'admin'
export type StatutSync      = 'synced' | 'pending' | 'error'

// ── Produit ───────────────────────────────────────────────────────────────────

export interface Produit {
  id: string
  nom: string
  categorie: string
  prixVente: number
  prixAchat: number
  stock: number
  stockMin: number
  unite: string
  photo?: string
  codeBarres?: string
  emoji?: string
  exonereTVA?: boolean        // Produits exonérés TVA (alimentation de base, etc.)
  actif: boolean
  createdAt: Date
  updatedAt?: Date
}

// ── Vente ─────────────────────────────────────────────────────────────────────

export interface LigneVente {
  produit: Produit
  quantite: number
  prixUnitaire: number        // Prix au moment de la vente (snapshot)
  remise: number              // En %
  totalHT: number
}

export interface Vente {
  id: string
  lignes: LigneVente[]
  soustotalHT: number
  remiseGlobale: number
  totalHT: number
  tva: number
  totalTTC: number
  modePaiement: ModePaiement
  montantRecu?: number
  renduMonnaie?: number
  referenceMoMo?: string
  numeroDeTelMoMo?: string
  clientId?: string
  clientNom?: string          // Snapshot nom client
  caisseId: string            // Caisse source (obligatoire)
  caisseNom: string           // Snapshot nom caisse
  nimDGI?: string
  signatureDGI?: string
  qrCodeDGI?: string
  statut: StatutVente
  numeroFacture: string       // Ex: FACT-2026-042
  createdAt: Date
  syncedAt?: Date
}

// ── Client ────────────────────────────────────────────────────────────────────

export interface Client {
  id: string
  nom: string
  telephone: string
  email?: string
  adresse?: string
  soldeDu: number             // Montant crédit dû en FCFA
  totalAchats: number
  nbAchats: number
  estVIP: boolean
  notes?: string
  createdAt: Date
  updatedAt?: Date
}

// ── Entreprise ────────────────────────────────────────────────────────────────

export interface Entreprise {
  id: string
  nom: string
  ifu: string
  rccm: string
  adresse: string
  telephone: string
  email?: string
  logo?: string
  nimDGI?: string
  tauxTVA: number
  planAbonnement: PlanAbonnement
  messageRecu?: string
  createdAt: Date
}

// ── Utilisateur ───────────────────────────────────────────────────────────────

export interface Utilisateur {
  id: string
  nom: string
  email: string
  role: RoleUtilisateur
  entrepriseId: string
  actif: boolean
  createdAt: Date
}

// ── Caisse ────────────────────────────────────────────────────────────────────

export interface Caisse {
  id: string
  nom: string
  entrepriseId: string
  caissierActuelId: string | null
  caissierActuelNom: string | null
  statut: StatutCaisse
  heureOuverture: Date | null
  soldeOuverture: number
  actif: boolean
  createdAt: Date
  updatedAt: Date
}

// ── Session caisse ────────────────────────────────────────────────────────────

export interface SessionCaisse {
  id: string
  caisseId: string
  caisseNom: string
  caissierNom: string
  dateOuverture: Date
  dateCloture: Date | null
  soldeOuverture: number
  ventesSession: Vente[]
  estCloturee: boolean
}

// ── Rapport multi-caisses ─────────────────────────────────────────────────────

export interface RapportMultiCaisses {
  date: Date
  caisses: {
    caisseId: string
    caisseNom: string
    caissierNom: string
    caTotal: number
    nbVentes: number
    ventesParMode: {
      cash: number
      mtn: number
      moov: number
      credit: number
    }
  }[]
  totalGlobal: number
  nbVentesGlobal: number
  tvaGlobale: number
}

// ── Mouvements stock ──────────────────────────────────────────────────────────

export interface MouvementStock {
  id: string
  produitId: string
  type: TypeMouvement
  quantite: number
  stockAvant: number
  stockApres: number
  motif?: string
  venteId?: string
  createdAt: Date
}

export interface MouvementStockTempsReel {
  produitId: string
  produitNom: string
  ancienStock: number
  nouveauStock: number
  delta: number               // Négatif = vente, Positif = réception
  caisseId: string
  caisseNom: string
  timestamp: Date
}

// ── Remboursement ─────────────────────────────────────────────────────────────

export interface Remboursement {
  id: string
  venteId?: string
  clientId: string
  montant: number
  motif: string
  modePaiement: ModePaiement
  createdAt: Date
}

// ── Offline / Sync ────────────────────────────────────────────────────────────

export interface ItemOffline<T> {
  id: string
  data: T
  statut: StatutSync
  tentatives: number
  createdAt: Date
  syncedAt?: Date
  erreur?: string
}

// ── Formulaires ───────────────────────────────────────────────────────────────

export interface FormProduit {
  nom: string
  categorie: string
  prixVente: number
  prixAchat: number
  stock: number
  stockMin: number
  unite: string
  photo?: string
  codeBarres?: string
  emoji?: string
  exonereTVA?: boolean
}

export interface FormClient {
  nom: string
  telephone: string
  email?: string
  adresse?: string
  estVIP?: boolean
  notes?: string
}

export interface FormLogin {
  email: string
  motDePasse: string
}

// ── Permissions ───────────────────────────────────────────────────────────────

export type Permission =
  | 'voir_dashboard'    | 'voir_rapports'   | 'voir_prix_achat'
  | 'voir_marges'       | 'modifier_produit'| 'supprimer_produit'
  | 'ajouter_produit'   | 'ajuster_stock'   | 'faire_inventaire'
  | 'vendre'            | 'annuler_vente'   | 'faire_remise'
  | 'gerer_caisses'     | 'voir_parametres' | 'exporter_rapports'
  | 'modifier_client'   | 'voir_clotures'

export const PERMISSIONS_PAR_ROLE: Record<RoleUtilisateur, Permission[]> = {
  proprietaire: ['voir_dashboard','voir_rapports','voir_prix_achat','voir_marges','modifier_produit','supprimer_produit','ajouter_produit','ajuster_stock','faire_inventaire','vendre','annuler_vente','faire_remise','gerer_caisses','voir_parametres','exporter_rapports','modifier_client','voir_clotures'],
  gestionnaire: ['voir_dashboard','voir_rapports','voir_prix_achat','voir_marges','modifier_produit','supprimer_produit','ajouter_produit','ajuster_stock','faire_inventaire','vendre','annuler_vente','faire_remise','gerer_caisses','modifier_client','voir_clotures','exporter_rapports'],
  comptable:    ['voir_dashboard','voir_rapports','voir_prix_achat','voir_marges','voir_clotures','exporter_rapports'],
  caissier:     ['vendre'],
  admin:        ['voir_dashboard','voir_rapports','voir_prix_achat','voir_marges','modifier_produit','supprimer_produit','ajouter_produit','ajuster_stock','faire_inventaire','vendre','annuler_vente','faire_remise','gerer_caisses','voir_parametres','exporter_rapports','modifier_client','voir_clotures'],
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function getEtatStock(produit: Produit): EtatStock {
  if (produit.stock <= 0) return 'rupture'
  if (produit.stock <= produit.stockMin) return 'bas'
  return 'normal'
}

export const LABELS_MODE_PAIEMENT: Record<ModePaiement, string> = {
  cash:   'Espèces',
  mtn:    'MTN Mobile Money',
  moov:   'Moov Money',
  credit: 'Crédit client',
}

export const TAUX_TVA_BENIN = 18

export const LIMITE_CAISSES: Record<PlanAbonnement, number> = {
  demarrer: 1,
  croitre:  3,
  dominer:  999,
}
