import React, { useState } from 'react'
import { CheckCircle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { useClientsStore } from '../../stores/useClientsStore'
import { formatCFA } from '../../utils/formatCFA'
import { toast } from '../ui/Toast'
import type { Client } from '../../types'

interface Props { client: Client | null; isOpen: boolean; onClose: () => void }

export const ModalSolderCredit: React.FC<Props> = ({ client, isOpen, onClose }) => {
  const { encaisserCredit } = useClientsStore()
  const [montant, setMontant] = useState('')
  const [loading, setLoading] = useState(false)

  if (!client) return null
  const m = parseFloat(montant || '0')
  const valide = m > 0 && m <= client.soldeDu
  const nouveauSolde = Math.max(0, client.soldeDu - m)

  const handleEncaisser = async () => {
    if (!valide) return
    setLoading(true)
    try {
      encaisserCredit(client.id, m)
      toast.succes(`${formatCFA(m)} encaissé — Solde restant : ${formatCFA(nouveauSolde)}`)
      setMontant('')
      onClose()
    } finally { setLoading(false) }
  }

  return (
    <Modal isOpen={isOpen} onClose={() => { setMontant(''); onClose() }} title="Encaissement crédit" size="sm">
      <div className="p-5 flex flex-col gap-4">
        <div className="bg-primary-50 rounded-xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-900 flex items-center justify-center font-bold text-white flex-shrink-0">
            {client.nom.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-primary-900">{client.nom}</p>
            <p className="text-sm text-danger font-semibold">Doit : {formatCFA(client.soldeDu)}</p>
          </div>
        </div>
        <Input
          label="Montant à encaisser"
          type="number"
          min="0"
          max={client.soldeDu}
          value={montant}
          onChange={e => setMontant(e.target.value)}
          suffix="FCFA"
          inputMode="numeric"
          helperText={`Maximum : ${formatCFA(client.soldeDu)}`}
        />
        {m > 0 && (
          <div className={`rounded-xl p-3 text-center border ${valide ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            {valide ? (
              <>
                <p className="text-xs text-gray-500">Solde restant après paiement</p>
                <p className="text-xl font-bold text-success">{formatCFA(nouveauSolde)}</p>
                {nouveauSolde === 0 && <p className="text-xs text-success font-semibold mt-1">✅ Compte soldé !</p>}
              </>
            ) : (
              <p className="text-sm text-danger font-semibold">Montant supérieur au solde dû</p>
            )}
          </div>
        )}
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => { setMontant(''); onClose() }}>Annuler</Button>
          <Button variant="success" fullWidth disabled={!valide} loading={loading} icon={<CheckCircle size={16}/>} onClick={handleEncaisser}>
            Encaisser
          </Button>
        </div>
      </div>
    </Modal>
  )
}
export default ModalSolderCredit
