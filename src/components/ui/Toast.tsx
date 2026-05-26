import React from 'react'
import { Toaster, toast as ht } from 'react-hot-toast'
export const ToastProvider: React.FC = () => (
  <Toaster position="top-center" gutter={8} containerStyle={{ top: 16 }}
    toastOptions={{ duration: 3000, style: { background:'#1A3A5C', color:'#fff', fontSize:'13px', fontWeight:'600', borderRadius:'12px', padding:'10px 14px', maxWidth:'340px' } }} />
)
export const toast = {
  succes:        (m:string) => ht.success(m),
  erreur:        (m:string) => ht.error(m, { style: { background:'#922B21', color:'#fff', fontSize:'13px', fontWeight:'600', borderRadius:'12px', padding:'10px 14px' } }),
  avertissement: (m:string) => ht(m, { icon:'⚠️', style: { background:'#CA6F1E', color:'#fff', fontSize:'13px', fontWeight:'600', borderRadius:'12px', padding:'10px 14px' } }),
  info:          (m:string) => ht(m, { icon:'ℹ️' }),
  chargement:    (m:string) => ht.loading(m),
  fermer:        (id:string) => ht.dismiss(id),
}
export default toast
