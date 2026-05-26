import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Zap } from 'lucide-react'
import { useCaissesStore } from '../stores/useCaissesStore'
import { useAuthStore } from '../stores/useAuthStore'
import { usePermissions } from '../hooks/usePermissions'
import { Modal } from '../components/ui/Modal'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { formatHeure } from '../utils/dateUtils'
import type { Caisse } from '../types'

export const SelectionCaisse: React.FC = () => {
  const navigate = useNavigate()
  const { caisses, ouvrirCaisse } = useCaissesStore()
  const { utilisateur } = useAuthStore()
  const { peutVoirDashboard, peutVoirGestionCaisses } = usePermissions()

  const [caisseSelectionnee, setCaisseSelectionnee] = useState<Caisse | null>(null)
  const [solde, setSolde] = useState('0')
  const [modalOpen, setModalOpen] = useState(false)

  const caissesActives = caisses.filter(c => c.actif)

  const handleSelectionner = (caisse: Caisse) => {
    if (caisse.statut === 'ouverte') return
    setCaisseSelectionnee(caisse)
    setModalOpen(true)
  }

  const handleOuvrir = () => {
    if (!caisseSelectionnee || !utilisateur) return
    ouvrirCaisse(
      caisseSelectionnee.id,
      utilisateur.id,
      utilisateur.nom,
      parseInt(solde || '0', 10)
    )
    setModalOpen(false)
    navigate('/caisse')
  }

  return (
    <div className="min-h-screen bg-primary-900 flex flex-col items-center justify-center p-6">
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-gold-400 flex items-center justify-center mx-auto mb-4">
          <Zap size={24} className="text-primary-900" strokeWidth={2.5}/>
        </div>
        <p className="text-gold-400 font-bold text-lg mb-1">Bonjour {utilisateur?.nom} 👋</p>
        <h1 className="text-white text-2xl font-bold">Choisissez votre caisse</h1>
        <p className="text-primary-100/50 text-sm mt-1">Sélectionnez une caisse disponible pour commencer</p>
      </div>

      {/* Grille caisses */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {caissesActives.map(caisse => {
          const libre = caisse.statut === 'fermee'
          return (
            <button key={caisse.id} type="button" onClick={() => handleSelectionner(caisse)} disabled={!libre}
              className={`rounded-2xl p-4 text-left transition-all ${libre ? 'bg-white hover:bg-primary-50 active:scale-95 cursor-pointer shadow-card' : 'bg-white/20 cursor-not-allowed'}`}>
              {/* Indicateur statut */}
              <div className={`w-3 h-3 rounded-full mb-3 ${libre ? 'bg-success' : 'bg-danger animate-pulse'}`}/>
              <p className={`font-bold text-sm mb-1 ${libre ? 'text-primary-900' : 'text-white'}`}>{caisse.nom}</p>
              {libre ? (
                <p className="text-xs text-success font-semibold">🟢 Disponible</p>
              ) : (
                <>
                  <p className="text-xs text-white/80">👤 {caisse.caissierActuelNom}</p>
                  <p className="text-xs text-white/50 mt-0.5">
                    depuis {caisse.heureOuverture ? formatHeure(new Date(caisse.heureOuverture)) : '--:--'}
                  </p>
                  <p className="text-xs text-red-300 font-semibold mt-1">Caisse occupée</p>
                </>
              )}
            </button>
          )
        })}
      </div>

      {caissesActives.length === 0 && (
        <div className="bg-white/10 rounded-2xl p-6 text-center max-w-sm">
          <p className="text-white font-semibold mb-2">Aucune caisse configurée</p>
          <p className="text-primary-100/60 text-sm">Contactez le propriétaire pour configurer les caisses.</p>
        </div>
      )}

      {/* Liens propriétaire */}
      <div className="mt-8 flex flex-col items-center gap-2">
        {peutVoirDashboard && (
          <button type="button" onClick={() => navigate('/rapports')} className="text-primary-100/70 text-sm hover:text-white underline transition-colors">
            Accéder aux rapports sans ouvrir de caisse →
          </button>
        )}
        {peutVoirGestionCaisses && (
          <button type="button" onClick={() => navigate('/caisses')} className="text-gold-400/70 text-sm hover:text-gold-400 underline transition-colors">
            Gérer les caisses →
          </button>
        )}
      </div>

      {/* Note bas */}
      <p className="mt-6 text-primary-100/30 text-xs text-center max-w-xs">
        ⚠️ Une caisse occupée par un autre caissier ne peut pas être ouverte simultanément.
      </p>

      {/* Modal solde ouverture */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Ouvrir ${caisseSelectionnee?.nom}`} size="sm">
        <div className="p-5 flex flex-col gap-4">
          <p className="text-sm text-gray-600 leading-relaxed">
            Saisissez le montant en espèces présent dans la caisse au moment de l'ouverture. Ce montant sera inclus dans le rapport de clôture.
          </p>
          <Input
            label="Solde d'ouverture"
            type="number"
            min="0"
            value={solde}
            onChange={e => setSolde(e.target.value)}
            suffix="FCFA"
            placeholder="0"
            inputMode="numeric"
          />
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Annuler</Button>
            <Button variant="primary" fullWidth onClick={handleOuvrir}>Ouvrir la caisse</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default SelectionCaisse
