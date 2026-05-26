import React, { forwardRef } from 'react'
interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>,'size'> {
  label?:string; error?:string; helperText?:string; icon?:React.ReactNode; suffix?:React.ReactNode; fullWidth?:boolean
}
export const Input = forwardRef<HTMLInputElement,InputProps>(({ label, error, helperText, icon, suffix, fullWidth=true, className='', id, ...props }, ref) => {
  const inputId = id ?? `inp-${Math.random().toString(36).slice(2,7)}`
  return (
    <div className={`flex flex-col gap-1 ${fullWidth?'w-full':''}`}>
      {label && <label htmlFor={inputId} className="text-sm font-semibold text-gray-700">{label}{props.required&&<span className="text-danger ml-1">*</span>}</label>}
      <div className="relative flex items-center">
        {icon && <span className="absolute left-3 text-gray-400 pointer-events-none">{icon}</span>}
        <input ref={ref} id={inputId}
          className={`w-full h-12 px-3.5 rounded-xl text-sm text-gray-900 bg-white border transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 disabled:bg-gray-50 disabled:cursor-not-allowed ${icon?'pl-10':''} ${suffix?'pr-16':''} ${error?'border-danger focus:border-danger':'border-gray-300 focus:border-primary-500'} ${className}`}
          {...props} />
        {suffix && <span className="absolute right-3 text-sm font-medium text-gray-500 pointer-events-none select-none">{suffix}</span>}
      </div>
      {error && <p className="text-xs text-danger font-medium">{error}</p>}
      {!error && helperText && <p className="text-xs text-gray-400">{helperText}</p>}
    </div>
  )
})
Input.displayName = 'Input'
export default Input
