import React, { useState } from 'react'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import { Modal } from './Modal'
import { Button } from './Button'
interface Props { isOpen:boolean; onClose:()=>void; onConfirm:()=>void|Promise<void>; title:string; message:string; confirmLabel?:string; cancelLabel?:string; confirmVariant?:'danger'|'success' }
export const ConfirmModal: React.FC<Props> = ({ isOpen, onClose, onConfirm, title, message, confirmLabel='Confirmer', cancelLabel='Annuler', confirmVariant='danger' }) => {
  const [loading, setLoading] = useState(false)
  const handle = async () => { setLoading(true); try { await onConfirm() } finally { setLoading(false); onClose() } }
  const Ico = confirmVariant === 'danger' ? AlertTriangle : CheckCircle
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm" disableBackdropClose={loading}>
      <div className="p-5 flex flex-col items-center text-center gap-4">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${confirmVariant==='danger'?'bg-red-50 text-danger':'bg-green-50 text-success'}`}><Ico size={26}/></div>
        <div><h3 className="text-base font-bold text-primary-900 mb-1">{title}</h3><p className="text-sm text-gray-500 leading-relaxed">{message}</p></div>
        <div className="flex gap-3 w-full"><Button variant="secondary" fullWidth onClick={onClose} disabled={loading}>{cancelLabel}</Button><Button variant={confirmVariant} fullWidth loading={loading} onClick={handle}>{confirmLabel}</Button></div>
      </div>
    </Modal>
  )
}
export default ConfirmModal
