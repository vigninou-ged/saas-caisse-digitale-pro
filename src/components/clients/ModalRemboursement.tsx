import React, { useState } from 'react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useClientsStore } from '../../stores/useClientsStore'
import { formatCFA } from '../../utils/formatCFA'
import { toast } from '../ui/Toast'
import type { Client } from '../../types'

interface Props { client:Client|null; isOpen:boolean; onClose:()=>void }
export const ModalRemboursement: React.FC<Props> = ({ client, isOpen, onClose }) => {
  const { encaisserCredit } = useClientsStore()
  const [montant, setMontant] = useState('')
  const [loading, setLoading] = useState(false)
  if (!client) return null
  const montantNum = parseInt(montant || '0', 10)
  const valide = montantNum > 0 && montantNum <= client.soldeDu

  const handleEncaisser = async () => {
    if (!valide) return
    setLoading(true)
    try {
      await new Promise(r => setTimeout(r, 300))
      encaisserCredit(client.id, montantNum)
      toast.succes(`${formatCFA(montantNum)} encaissé — crédit de ${client.nom} mis à jour`)
      setMontant('')
      onClose()
    } finally { setLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Encaisser un crédit" size="sm">
      <div className="p-5 flex flex-col gap-4">
        <div className="bg-red-50 rounded-2xl p-4">
          <p className="text-xs font-semibold text-danger mb-1">Crédit dû par {client.nom}</p>
          <p className="text-2xl font-bold text-danger">{formatCFA(client.soldeDu)}</p>
        </div>
        <Input label="Montant encaissé" type="number" min="1" max={client.soldeDu} value={montant} onChange={e => setMontant(e.target.value)} suffix="FCFA" inputMode="numeric" helperText={`Maximum : ${formatCFA(client.soldeDu)}`}/>
        {montantNum > 0 && montantNum <= client.soldeDu && (
          <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
            <p className="text-xs text-gray-500 mb-1">Solde restant après encaissement</p>
            <p className="text-lg font-bold text-success">{formatCFA(client.soldeDu - montantNum)}</p>
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={onClose}>Annuler</Button>
          <Button variant="success" fullWidth disabled={!valide} loading={loading} onClick={handleEncaisser}>Encaisser</Button>
        </div>
      </div>
    </Modal>
  )
}
export default ModalRemboursement
