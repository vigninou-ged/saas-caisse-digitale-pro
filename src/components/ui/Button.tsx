import React from 'react'
import { LoadingSpinner } from './LoadingSpinner'
type Variant = 'primary'|'secondary'|'success'|'danger'|'ghost'
type Size = 'sm'|'md'|'lg'
const V:Record<Variant,string> = {
  primary:   'bg-primary-900 text-white hover:bg-primary-600 active:bg-primary-900 shadow-btn',
  secondary: 'bg-white text-primary-900 border border-primary-200 hover:bg-primary-50',
  success:   'bg-success text-white hover:opacity-90 active:opacity-80',
  danger:    'bg-danger text-white hover:opacity-90 active:opacity-80',
  ghost:     'bg-transparent text-primary-600 hover:bg-primary-50',
}
const SZ:Record<Size,string> = { sm:'h-9 px-3 text-sm gap-1.5 rounded-lg', md:'h-12 px-4 text-sm gap-2 rounded-xl', lg:'h-14 px-6 text-base gap-2.5 rounded-xl' }
interface ButtonProps { variant?:Variant; size?:Size; loading?:boolean; disabled?:boolean; fullWidth?:boolean; icon?:React.ReactNode; iconRight?:React.ReactNode; onClick?:(e:React.MouseEvent<HTMLButtonElement>)=>void; type?:'button'|'submit'|'reset'; className?:string; children:React.ReactNode }
export const Button: React.FC<ButtonProps> = ({ variant='primary', size='md', loading=false, disabled=false, fullWidth=false, icon, iconRight, onClick, type='button', className='', children }) => (
  <button type={type} onClick={onClick} disabled={disabled||loading}
    className={`inline-flex items-center justify-center font-semibold select-none transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.97] ${V[variant]} ${SZ[size]} ${fullWidth?'w-full':''} ${className}`}>
    {loading ? <LoadingSpinner size="sm" color={variant==='secondary'||variant==='ghost'?'primary':'white'} /> : icon ? <span className="flex-shrink-0">{icon}</span> : null}
    <span>{children}</span>
    {!loading && iconRight && <span className="flex-shrink-0 ml-auto">{iconRight}</span>}
  </button>
)
export default Button
