import React, { useEffect, useCallback } from 'react'
import { X } from 'lucide-react'
type Size = 'sm'|'md'|'lg'|'fullscreen'
const LARGEURS:Record<Size,string> = { sm:'max-w-sm', md:'max-w-md', lg:'max-w-2xl', fullscreen:'max-w-full w-full h-full' }
interface ModalProps { isOpen:boolean; onClose?:()=>void; title?:string; children:React.ReactNode; footer?:React.ReactNode; size?:Size; disableBackdropClose?:boolean }
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer, size='md', disableBackdropClose=false }) => {
  const handleKey = useCallback((e:KeyboardEvent) => { if(e.key==='Escape' && onClose) onClose() },[onClose])
  useEffect(() => {
    if(isOpen){ document.addEventListener('keydown',handleKey); document.body.style.overflow='hidden' }
    return () => { document.removeEventListener('keydown',handleKey); document.body.style.overflow='' }
  },[isOpen,handleKey])
  if(!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-primary-900/50 backdrop-blur-sm animate-fade-in" onClick={disableBackdropClose?undefined:onClose} />
      <div className={`relative w-full bg-white shadow-modal flex flex-col max-h-[92vh] rounded-t-3xl md:rounded-2xl animate-slide-up md:animate-fade-in ${LARGEURS[size]}`}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
            <h2 className="text-base font-bold text-primary-900">{title}</h2>
            {onClose && <button type="button" onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 transition-colors"><X size={18}/></button>}
          </div>
        )}
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="flex-shrink-0 px-5 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">{footer}</div>}
      </div>
    </div>
  )
}
export default Modal
