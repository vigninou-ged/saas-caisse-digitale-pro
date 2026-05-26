import React from 'react'
type BV = 'success'|'warning'|'danger'|'info'|'neutral'|'gold'
const BVC:Record<BV,string> = { success:'bg-green-50 text-success border border-green-200', warning:'bg-orange-50 text-warning border border-orange-200', danger:'bg-red-50 text-danger border border-red-200', info:'bg-primary-100 text-primary-600 border border-primary-200', neutral:'bg-gray-100 text-gray-600 border border-gray-200', gold:'bg-gold-50 text-yellow-700 border border-yellow-200' }
export const Badge: React.FC<{variant?:BV;size?:'sm'|'md';children:React.ReactNode;className?:string}> = ({variant='neutral',size='md',children,className=''}) => (
  <span className={`inline-flex items-center font-semibold rounded-full whitespace-nowrap ${BVC[variant]} ${size==='sm'?'text-[10px] px-1.5 py-0.5':'text-xs px-2 py-0.5'} ${className}`}>{children}</span>
)
export default Badge
