import React from 'react'
import { Button } from './Button'
export const EmptyState: React.FC<{icon?:React.ReactNode;title:string;description?:string;actionLabel?:string;onAction?:()=>void;className?:string}> = ({icon,title,description,actionLabel,onAction,className=''}) => (
  <div className={`flex flex-col items-center justify-center text-center py-10 px-4 ${className}`}>
    {icon && <div className="w-16 h-16 rounded-2xl bg-primary-50 flex items-center justify-center mb-4 text-primary-300">{icon}</div>}
    <p className="text-base font-bold text-gray-600 mb-1">{title}</p>
    {description && <p className="text-sm text-gray-400 max-w-xs leading-relaxed mb-4">{description}</p>}
    {actionLabel && onAction && <Button variant="primary" size="sm" onClick={onAction}>{actionLabel}</Button>}
  </div>
)
export default EmptyState
