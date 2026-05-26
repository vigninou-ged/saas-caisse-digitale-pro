import React from 'react'
import { Printer, MessageCircle, CheckCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { formatCFA } from '../../utils/formatCFA'
import { useCaisseStore } from '../../stores/useCaisseStore'
import { useAuthStore } from '../../stores/useAuthStore'
import { useCaissesStore } from '../../stores/useCaissesStore'
import { LABELS_MODE_PAIEMENT } from '../../types'
import { toast } from '../ui/Toast'

interface Props { isOpen: boolean; onClose: () => void }

export const ModalCloture: React.FC<Props> = ({ isOpen, onClose }) => {
  const { ventesJour, caJour, nbVentesJour, montantTVA, reinitialiserJour } = useCaisseStore()
  const { entreprise } = useAuthStore()
  const { caisseActive, fermerCaisse } = useCaissesStore()

  const ventesValidees = ventesJour.filter(v => v.statut === 'validee')
  const tvaTotal = ventesValidees.reduce((a, v) => a + v.tva, 0)
  const htTotal  = ventesValidees.reduce((a, v) => a + v.totalHT, 0)

  const parMode = (['cash','mtn','moov','credit'] as const).map(mode => ({
    mode, label: LABELS_MODE_PAIEMENT[mode],
    montant: ventesValidees.filter(v => v.modePaiement === mode).reduce((a,v)=>a+v.totalTTC,0),
    nb: ventesValidees.filter(v => v.modePaiement === mode).length,
  })).filter(m => m.montant > 0)

  const ventesCredit = ventesValidees.filter(v => v.modePaiement === 'credit')

  const texteWA = encodeURIComponent(
    `*Clôture journalière — ${entreprise?.nom}*\n` +
    `Date : ${new Date().toLocaleDateString('fr-FR')}\n` +
    `Caisse : ${caisseActive?.nom ?? 'Non définie'}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `Transactions : ${nbVentesJour}\n` +
    `CA HT : ${htTotal} FCFA\n` +
    `TVA 18% : ${tvaTotal} FCFA\n` +
    `*CA TTC : ${caJour} FCFA*\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    parMode.map(m => `${m.label} : ${m.montant} FCFA (${m.nb})`).join('\n') +
    (ventesCredit.length > 0 ? `\n⚠️ Crédits non encaissés : ${ventesCredit.length}` : '')
  )

  const handleCloturer = () => {
    if (caisseActive) fermerCaisse(caisseActive.id)
    reinitialiserJour()
    toast.succes('Journée clôturée avec succès')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Clôture journalière" size="md">
      <div className="p-5 flex flex-col gap-5">
        {/* Résumé */}
        <div className="bg-primary-50 rounded-2xl p-4">
          <p className="text-xs font-semibold text-primary-600 mb-3">
            {new Date().toLocaleDateString('fr-FR')} — {caisseActive?.nom ?? 'Caisse'}
          </p>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><p className="text-[10px] text-gray-500">Transactions</p><p className="text-xl font-bold text-primary-900">{nbVentesJour}</p></div>
            <div><p className="text-[10px] text-gray-500">TVA collectée</p><p className="text-sm font-bold text-warning">{formatCFA(tvaTotal)}</p></div>
            <div><p className="text-[10px] text-gray-500">CA TTC</p><p className="text-sm font-bold text-success">{formatCFA(caJour)}</p></div>
          </div>
        </div>

        {/* Détail par mode */}
        <div>
          <p className="text-sm font-bold text-primary-900 mb-2">Détail par mode de paiement</p>
          <div className="space-y-2">
            {parMode.length === 0 && <p className="text-sm text-gray-400 text-center py-2">Aucune vente aujourd'hui</p>}
            {parMode.map(m => (
              <div key={m.mode} className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-700">{m.label} ({m.nb})</span>
                <span className="font-bold text-primary-900">{formatCFA(m.montant)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alertes crédits */}
        {ventesCredit.length > 0 && (
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-3">
            <p className="text-sm font-semibold text-warning">⚠️ {ventesCredit.length} vente{ventesCredit.length > 1 ? 's' : ''} à crédit non encaissée{ventesCredit.length > 1 ? 's' : ''}</p>
            <p className="text-xs text-gray-600 mt-0.5">Montant total : {formatCFA(ventesCredit.reduce((a,v)=>a+v.totalTTC,0))}</p>
          </div>
        )}

        {/* Boutons */}
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={<Printer size={16}/>} onClick={() => window.print()}>Imprimer</Button>
          <Button variant="secondary" icon={<MessageCircle size={16}/>} onClick={() => window.open(`https://wa.me/?text=${texteWA}`, '_blank')}>WhatsApp</Button>
        </div>
        <Button variant="danger" size="lg" fullWidth icon={<CheckCircle size={18}/>} onClick={handleCloturer}>
          Clôturer la journée
        </Button>
      </div>
    </Modal>
  )
}
export default ModalCloture
