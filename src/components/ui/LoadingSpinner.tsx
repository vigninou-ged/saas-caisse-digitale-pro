import React from 'react'
type Size = 'sm'|'md'|'lg'; type Color = 'primary'|'white'|'success'|'danger'
const S:Record<Size,string> = { sm:'w-4 h-4 border-2', md:'w-6 h-6 border-2', lg:'w-10 h-10 border-[3px]' }
const C:Record<Color,string> = { primary:'border-primary-100 border-t-primary-900', white:'border-white/30 border-t-white', success:'border-green-200 border-t-success', danger:'border-red-200 border-t-danger' }
export const LoadingSpinner: React.FC<{size?:Size;color?:Color;className?:string}> = ({size='md',color='primary',className=''}) => (
  <span role="status" aria-label="Chargement" className={`inline-block rounded-full animate-spin ${S[size]} ${C[color]} ${className}`} />
)
export default LoadingSpinner
