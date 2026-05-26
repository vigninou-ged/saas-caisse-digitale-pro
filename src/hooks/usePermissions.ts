import { useAuthStore } from '../stores/useAuthStore'
import type { Permission, RoleUtilisateur } from '../types'
import { PERMISSIONS_PAR_ROLE } from '../types'

export const usePermissions = () => {
  const { utilisateur } = useAuthStore()
  const role: RoleUtilisateur = utilisateur?.role ?? 'caissier'
  const perms = PERMISSIONS_PAR_ROLE[role] ?? []

  const peut = (p: Permission): boolean => perms.includes(p)

  return {
    // Navigation
    peutVoirDashboard:        peut('voir_dashboard'),
    peutVoirCaisse:           true,
    peutVoirStocks:           true,
    peutVoirClients:          true,
    peutVoirRapports:         peut('voir_rapports'),
    peutVoirParametres:       peut('voir_parametres'),
    peutVoirGestionCaisses:   peut('gerer_caisses'),

    // Produits
    peutModifierProduit:      peut('modifier_produit'),
    peutSupprimerProduit:     peut('supprimer_produit'),
    peutAjouterProduit:       peut('ajouter_produit'),
    peutVoirPrixAchat:        peut('voir_prix_achat'),
    peutVoirMarges:           peut('voir_marges'),

    // Stocks
    peutAjusterStock:         peut('ajuster_stock'),
    peutFaireInventaire:      peut('faire_inventaire'),

    // Ventes
    peutVendre:               true,
    peutAnnulerVente:         peut('annuler_vente'),
    peutFaireRemise:          peut('faire_remise'),

    // Caisses
    peutGererCaisses:         peut('gerer_caisses'),
    peutAjouterCaisse:        role === 'proprietaire',

    // Clients
    peutModifierClient:       peut('modifier_client'),
    peutEnregistrerRemboursement: peut('modifier_client'),

    // Rapports
    peutVoirRapportsFinanciers: peut('voir_rapports'),
    peutExporterRapports:     peut('exporter_rapports'),
    peutVoirClotures:         peut('voir_clotures'),

    // Utilitaires
    estProprietaire: role === 'proprietaire',
    estGestionnaire: role === 'gestionnaire',
    estCaissier:     role === 'caissier',
    estComptable:    role === 'comptable',
    role,

    /** Vérification générique */
    peut,
  }
}
