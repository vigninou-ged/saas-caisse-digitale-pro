import React, { useState, useCallback } from 'react'
import { ShoppingCart } from 'lucide-react'
import { CatalogueProduits } from '../components/caisse/CatalogueProduits'
import { PanierVente } from '../components/caisse/PanierVente'
import { ModalCash } from '../components/caisse/ModalCash'
import { ModalMobileMoney } from '../components/caisse/ModalMobileMoney'
import { Recu } from '../components/caisse/Recu'
import { Modal } from '../components/ui/Modal'
import { useCaisseStore } from '../stores/useCaisseStore'
import { useProduitsStore } from '../stores/useProduitsStore'
import { useClientsStore } from '../stores/useClientsStore'
import { useCaissesStore } from '../stores/useCaissesStore'
import { mecefService } from '../services/mecef'
import { sauvegarderVenteOffline } from '../utils/indexedDB'
import { useOnlineStatus } from '../hooks/useOnlineStatus'
import { toast } from '../components/ui/Toast'
import type { ModePaiement, Produit, Vente, OperateurMoMo } from '../types'
import { formatCFA } from '../utils/formatCFA'

let venteCounter = 0
const genId = () => `vente_${Date.now()}_${++venteCounter}`

export const Caisse: React.FC = () => {
  const {
    panier, totalHT, montantTVA, totalTTC, remiseGlobale, clientId, clientNom,
    ajouterProduit, ajouterVente, viderPanier, setVenteEnCours, venteEnCours, getNumeroFacture
  } = useCaisseStore()
  const { deduireStock } = useProduitsStore()
  const { ajouterCredit, enregistrerAchat } = useClientsStore()
  const { caisseActive } = useCaissesStore()
  const { isOnline } = useOnlineStatus()

  const [modalCash, setModalCash]       = useState(false)
  const [modalMTN,  setModalMTN]        = useState(false)
  const [modalMoov, setModalMoov]       = useState(false)
  const [modalRecu, setModalRecu]       = useState(false)
  const [panierDrawer, setPanierDrawer] = useState(false)

  const nbArticles = panier.reduce((a, l) => a + l.quantite, 0)

  const handleAjouterProduit = useCallback((produit: Produit) => {
    const res = ajouterProduit(produit)
    if (res.succes) {
      toast.succes(`${produit.nom} ajouté`)
    } else {
      toast.erreur(res.message ?? 'Stock insuffisant')
    }
  }, [ajouterProduit])

  const creerVente = useCallback((modePaiement: ModePaiement, extras?: Partial<Vente>): Vente => ({
    id: genId(),
    lignes: panier,
    soustotalHT: totalHT,
    remiseGlobale,
    totalHT,
    tva: montantTVA,
    totalTTC,
    modePaiement,
    clientId: clientId ?? undefined,
    clientNom: clientNom ?? undefined,
    caisseId:  caisseActive?.id  ?? 'caisse-1',
    caisseNom: caisseActive?.nom ?? 'Caisse 1',
    statut: 'en_cours',
    numeroFacture: getNumeroFacture(),
    createdAt: new Date(),
    ...extras,
  }), [panier, totalHT, montantTVA, totalTTC, remiseGlobale, clientId, clientNom, caisseActive, getNumeroFacture])

  const finaliserVente = useCallback(async (vente: Vente) => {
    // Vérification stock de chaque article avant déduction
    for (const ligne of vente.lignes) {
      const ok = deduireStock(ligne.produit.id, ligne.quantite, vente.caisseId, vente.caisseNom, vente.id)
      if (!ok) {
        toast.erreur(`Stock insuffisant pour "${ligne.produit.nom}" — vente annulée`)
        return
      }
    }

    // MECeF DGI
    try {
      const cert = await mecefService.soumettre(vente)
      vente.nimDGI       = cert.nim
      vente.signatureDGI = cert.signature
      vente.qrCodeDGI    = cert.qrData
      vente.statut       = 'validee'
    } catch {
      vente.statut = 'validee'
      toast.avertissement('MECeF indisponible — synchronisation en attente')
    }

    // Sauvegarde offline si pas de connexion
    if (!isOnline) {
      try { await sauvegarderVenteOffline(vente) } catch { /* IndexedDB indisponible */ }
    }

    // Mise à jour client si crédit ou achat
    if (clientId) {
      enregistrerAchat(clientId, vente.totalTTC)
      if (vente.modePaiement === 'credit') {
        ajouterCredit(clientId, vente.totalTTC)
      }
    }

    ajouterVente(vente)
    setVenteEnCours(vente)
    viderPanier()
    setPanierDrawer(false)
    setModalRecu(true)
    toast.succes(`Vente validée — ${formatCFA(vente.totalTTC)}`)
  }, [deduireStock, isOnline, clientId, enregistrerAchat, ajouterCredit, ajouterVente, setVenteEnCours, viderPanier])

  const handlePayer = useCallback((mode: ModePaiement) => {
    if (panier.length === 0) { toast.erreur('Le panier est vide'); return }
    if (mode === 'credit' && !clientId) {
      toast.erreur('Sélectionnez un client pour une vente à crédit')
      return
    }
    if (mode === 'cash')   { setModalCash(true); return }
    if (mode === 'mtn')    { setModalMTN(true);  return }
    if (mode === 'moov')   { setModalMoov(true); return }
    finaliserVente(creerVente('credit'))
  }, [panier, clientId, finaliserVente, creerVente])

  const handleConfirmerCash = useCallback((montantRecu: number, renduMonnaie: number) => {
    const vente = creerVente('cash', { montantRecu, renduMonnaie })
    setModalCash(false)
    finaliserVente(vente)
  }, [creerVente, finaliserVente])

  const makeConfirmerMoMo = useCallback((op: OperateurMoMo) => (reference: string, telephone: string) => {
    const vente = creerVente(op, { referenceMoMo: reference, numeroDeTelMoMo: telephone })
    if (op === 'mtn') setModalMTN(false); else setModalMoov(false)
    finaliserVente(vente)
  }, [creerVente, finaliserVente])

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full">
      <div className="flex-1 min-h-0 lg:flex-[6]">
        <CatalogueProduits onAjouterAuPanier={handleAjouterProduit} />
      </div>
      <div className="hidden lg:flex lg:flex-[4] min-h-0">
        <div className="w-full"><PanierVente onPayer={handlePayer} /></div>
      </div>
      {nbArticles > 0 && (
        <button type="button" onClick={() => setPanierDrawer(true)}
          className="lg:hidden fixed bottom-20 right-4 z-30 flex items-center gap-2 bg-primary-900 text-white px-4 py-3 rounded-2xl shadow-modal font-bold text-sm active:scale-95 transition-transform">
          <ShoppingCart size={18} />
          Panier ({nbArticles}) — {formatCFA(totalTTC)}
        </button>
      )}
      <Modal isOpen={panierDrawer} onClose={() => setPanierDrawer(false)} title="Panier" size="lg">
        <div className="p-3 h-[80vh]"><PanierVente onPayer={handlePayer} /></div>
      </Modal>
      <ModalCash isOpen={modalCash} onClose={() => setModalCash(false)} onConfirmer={handleConfirmerCash} montantDu={totalTTC} />
      <ModalMobileMoney isOpen={modalMTN} onClose={() => setModalMTN(false)} onConfirmer={makeConfirmerMoMo('mtn')} onChangerMode={() => { setModalMTN(false); setModalCash(true) }} montantDu={totalTTC} operateur="mtn" />
      <ModalMobileMoney isOpen={modalMoov} onClose={() => setModalMoov(false)} onConfirmer={makeConfirmerMoMo('moov')} onChangerMode={() => { setModalMoov(false); setModalCash(true) }} montantDu={totalTTC} operateur="moov" />
      <Recu vente={venteEnCours} isOpen={modalRecu} onClose={() => { setModalRecu(false); setVenteEnCours(null) }} />
    </div>
  )
}
export default Caisse
