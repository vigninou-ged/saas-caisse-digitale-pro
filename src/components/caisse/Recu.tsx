import React from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Printer, MessageCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import type { Vente } from '../../types'
import { LABELS_MODE_PAIEMENT } from '../../types'
import { formatCFA } from '../../utils/formatCFA'
import { formatDate, formatHeure } from '../../utils/dateUtils'
import { useAuthStore } from '../../stores/useAuthStore'

interface Props { vente: Vente | null; isOpen: boolean; onClose: () => void }

export const Recu: React.FC<Props> = ({ vente, isOpen, onClose }) => {
  const { entreprise } = useAuthStore()
  if (!vente || !entreprise) return null

  const date = new Date(vente.createdAt)
  const texteWA = encodeURIComponent(
    `*Reçu - ${entreprise.nom}*\n` +
    `Date: ${formatDate(date)} ${formatHeure(date)}\n` +
    `Facture: ${vente.numeroFacture}\n` +
    `─────────────────\n` +
    vente.lignes.map(l => `${l.produit.nom}\n  ${l.quantite}×${l.prixUnitaire} = ${l.totalHT} FCFA`).join('\n') +
    `\n─────────────────\n` +
    `*TOTAL : ${vente.totalTTC} FCFA*\n` +
    `Paiement : ${LABELS_MODE_PAIEMENT[vente.modePaiement]}\n` +
    (vente.nimDGI ? `NIM : ${vente.nimDGI}` : '')
  )

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Reçu de vente" size="sm">
      <div className="p-4 flex flex-col gap-4">
        <div className="mx-auto w-[280px] bg-white border border-gray-200 rounded-xl p-4 font-mono text-[11px] shadow-inner">
          <div className="text-center mb-3">
            <p className="font-bold text-base text-primary-900">{entreprise.nom}</p>
            <p className="text-gray-600">{entreprise.adresse}</p>
            <p className="text-gray-600">Tél : {entreprise.telephone}</p>
            <p className="text-gray-600">IFU : {entreprise.ifu}</p>
          </div>
          <div className="border-t border-dashed border-gray-300 pt-2 mb-2">
            <p className="font-bold">Facture N° {vente.numeroFacture}</p>
            <p className="text-gray-600">Date : {formatDate(date)} {formatHeure(date)}</p>
            {vente.caisseNom && <p className="text-gray-600">Caisse : {vente.caisseNom}</p>}
          </div>
          <div className="border-t border-dashed border-gray-300 pt-2 mb-2 space-y-1">
            {vente.lignes.map((l,i) => (
              <div key={i}>
                <p className="font-semibold truncate">{l.produit.nom}</p>
                <div className="flex justify-between text-gray-600">
                  <span>{l.quantite} × {l.prixUnitaire} F</span>
                  <span>{l.totalHT} F</span>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t border-dashed border-gray-300 pt-2 mb-2 space-y-0.5">
            {vente.remiseGlobale > 0 && <div className="flex justify-between"><span>Remise ({vente.remiseGlobale}%)</span><span>-{Math.round(vente.soustotalHT * vente.remiseGlobale/100)} F</span></div>}
            <div className="flex justify-between"><span>Sous-total HT</span><span>{vente.totalHT} F</span></div>
            <div className="flex justify-between"><span>TVA 18%</span><span>{vente.tva} F</span></div>
            <div className="flex justify-between font-bold text-sm"><span>TOTAL TTC</span><span>{vente.totalTTC} FCFA</span></div>
          </div>
          <div className="border-t border-dashed border-gray-300 pt-2 mb-2">
            <p>Paiement : {LABELS_MODE_PAIEMENT[vente.modePaiement]}</p>
            {vente.modePaiement === 'credit' && vente.clientNom && <p>Client : {vente.clientNom}</p>}
            {vente.referenceMoMo && <p>Réf : {vente.referenceMoMo}</p>}
            {vente.renduMonnaie !== undefined && vente.renduMonnaie > 0 && <p>Rendu : {vente.renduMonnaie} F</p>}
          </div>
          {vente.nimDGI && (
            <div className="border-t border-dashed border-gray-300 pt-2 mb-2">
              <p>NIM DGI : {vente.nimDGI}</p>
              {vente.signatureDGI && <p className="truncate text-[9px]">Sig : {vente.signatureDGI}</p>}
            </div>
          )}
          <div className="flex justify-center my-2">
            <QRCodeSVG value={vente.qrCodeDGI ?? `https://mecef.impots.bj/verify/${vente.id}`} size={80}/>
          </div>
          <div className="text-center border-t border-dashed border-gray-300 pt-2">
            <p>{entreprise.messageRecu ?? 'Merci pour votre achat !'}</p>
            <p>Revenez nous voir 😊</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth icon={<Printer size={16}/>} onClick={() => window.print()}>Imprimer</Button>
          <Button variant="primary" fullWidth icon={<MessageCircle size={16}/>} onClick={() => window.open(`https://wa.me/?text=${texteWA}`, '_blank')}>WhatsApp</Button>
        </div>
      </div>
    </Modal>
  )
}
export default Recu
