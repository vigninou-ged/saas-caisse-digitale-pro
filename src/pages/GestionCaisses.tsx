import React, { useState } from 'react'
import { Plus, Edit, Trash2, Monitor } from 'lucide-react'
import { useCaissesStore } from '../stores/useCaissesStore'
import { useCaisseStore } from '../stores/useCaisseStore'
import { useAuthStore } from '../stores/useAuthStore'
import { usePermissions } from '../hooks/usePermissions'
import { formatCFA } from '../utils/formatCFA'
import { formatHeure } from '../utils/dateUtils'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { ConfirmModal } from '../components/ui/ConfirmModal'
import { toast } from '../components/ui/Toast'
import { LIMITE_CAISSES } from '../types'

export const GestionCaisses: React.FC = () => {
  const { caisses, ajouterCaisse, modifierCaisse, desactiverCaisse } = useCaissesStore()
  const { ventesJour } = useCaisseStore()
  const { entreprise } = useAuthStore()
  const { estProprietaire, peutGererCaisses } = usePermissions()

  const [modalAjout, setModalAjout]         = useState(false)
  const [modalModif, setModalModif]         = useState<string | null>(null)
  const [modalDesact, setModalDesact]       = useState<string | null>(null)
  const [nomNouvelle, setNomNouvelle]       = useState('')
  const [nomModif, setNomModif]             = useState('')

  const plan = entreprise?.planAbonnement ?? 'demarrer'
  const limite = LIMITE_CAISSES[plan]
  const nbActives = caisses.filter(c => c.actif).length
  const peutAjouter = nbActives < limite

  const getCASession = (caisseId: string) =>
    ventesJour.filter(v => v.caisseId === caisseId && v.statut === 'validee').reduce((s,v) => s+v.totalTTC, 0)
  const getNbVentes = (caisseId: string) =>
    ventesJour.filter(v => v.caisseId === caisseId && v.statut === 'validee').length

  const handleAjouter = () => {
    if (!nomNouvelle.trim()) { toast.erreur('Saisissez un nom'); return }
    ajouterCaisse(nomNouvelle.trim())
    toast.succes(`Caisse "${nomNouvelle}" créée`)
    setNomNouvelle(''); setModalAjout(false)
  }

  const handleModifier = () => {
    if (!modalModif || !nomModif.trim()) return
    modifierCaisse(modalModif, nomModif.trim())
    toast.succes('Caisse renommée')
    setModalModif(null); setNomModif('')
  }

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-primary-900 flex items-center gap-2"><Monitor size={20}/>Gestion des Caisses</h1>
          <p className="text-sm text-gray-500">{nbActives} / {limite === 999 ? '∞' : limite} caisses — Plan {plan}</p>
        </div>
        {estProprietaire && (
          <Button variant="primary" icon={<Plus size={16}/>} onClick={() => setModalAjout(true)} disabled={!peutAjouter}>
            Nouvelle caisse
          </Button>
        )}
      </div>

      {/* Alerte limite */}
      {!peutAjouter && (
        <div className="bg-gold-50 border border-gold-400 rounded-xl p-4">
          <p className="text-sm font-semibold text-primary-900">⚠️ Limite atteinte — Plan {plan} ({nbActives}/{limite} caisses)</p>
          <button type="button" className="text-sm text-primary-600 font-bold mt-1 underline" onClick={() => toast.info('Contactez Let God Act pour upgrader')}>
            Passer au plan supérieur →
          </button>
        </div>
      )}

      {/* Liste caisses */}
      <div className="space-y-3">
        {caisses.filter(c => c.actif).map(caisse => (
          <div key={caisse.id} className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full mt-0.5 flex-shrink-0 ${caisse.statut === 'ouverte' ? 'bg-success animate-pulse' : 'bg-gray-300'}`}/>
                <div>
                  <p className="font-bold text-primary-900">{caisse.nom}</p>
                  {caisse.statut === 'ouverte'
                    ? <p className="text-xs text-gray-500">👤 {caisse.caissierActuelNom} · depuis {caisse.heureOuverture ? formatHeure(new Date(caisse.heureOuverture)) : '--'}</p>
                    : <p className="text-xs text-gray-400">Fermée</p>
                  }
                </div>
              </div>
              {peutGererCaisses && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setModalModif(caisse.id); setNomModif(caisse.nom) }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-primary-700 hover:bg-primary-50 transition-colors">
                    <Edit size={15}/>
                  </button>
                  {estProprietaire && caisse.statut !== 'ouverte' && (
                    <button type="button" onClick={() => setModalDesact(caisse.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-danger hover:bg-red-50 transition-colors">
                      <Trash2 size={15}/>
                    </button>
                  )}
                </div>
              )}
            </div>
            {caisse.statut === 'ouverte' && (
              <div className="mt-3 pt-3 border-t border-gray-100 flex gap-4">
                <div><p className="text-xs text-gray-400">CA session</p><p className="font-bold text-primary-900 text-sm">{formatCFA(getCASession(caisse.id))}</p></div>
                <div><p className="text-xs text-gray-400">Ventes</p><p className="font-bold text-primary-900 text-sm">{getNbVentes(caisse.id)}</p></div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal ajouter */}
      <Modal isOpen={modalAjout} onClose={() => setModalAjout(false)} title="Nouvelle caisse" size="sm">
        <div className="p-5 flex flex-col gap-4">
          <Input label="Nom de la caisse" value={nomNouvelle} onChange={e=>setNomNouvelle(e.target.value)} placeholder="Ex: Caisse Bar, Comptoir Principal" required/>
          <div className="flex gap-3"><Button variant="secondary" fullWidth onClick={()=>setModalAjout(false)}>Annuler</Button><Button variant="primary" fullWidth onClick={handleAjouter}>Créer</Button></div>
        </div>
      </Modal>

      {/* Modal modifier */}
      <Modal isOpen={!!modalModif} onClose={()=>setModalModif(null)} title="Renommer la caisse" size="sm">
        <div className="p-5 flex flex-col gap-4">
          <Input label="Nouveau nom" value={nomModif} onChange={e=>setNomModif(e.target.value)} required/>
          <div className="flex gap-3"><Button variant="secondary" fullWidth onClick={()=>setModalModif(null)}>Annuler</Button><Button variant="primary" fullWidth onClick={handleModifier}>Renommer</Button></div>
        </div>
      </Modal>

      {/* Modal désactiver */}
      <ConfirmModal isOpen={!!modalDesact} onClose={()=>setModalDesact(null)}
        onConfirm={()=>{ if(modalDesact){ desactiverCaisse(modalDesact); toast.succes('Caisse désactivée'); setModalDesact(null) } }}
        title="Désactiver cette caisse ?" message="La caisse sera masquée. Les données de ventes sont conservées."
        confirmLabel="Désactiver" confirmVariant="danger"/>
    </div>
  )
}
export default GestionCaisses
