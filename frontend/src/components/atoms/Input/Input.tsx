import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

/**
 * Props del componente Input
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

/**
 * Componente de input de texto con estilos personalizados
 * Soporta mensajes de error y estados de validación
 * @component
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <input
          ref={ref}
          className={cn(
            'w-full px-4 py-2.5 rounded-lg border bg-white/50 backdrop-blur-sm transition-all duration-200',
            'placeholder:text-slate-400 text-slate-900',
            'focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent',
            'dark:bg-slate-800/50 dark:text-slate-100 dark:placeholder:text-slate-500',
            error
              ? 'border-red-500 focus:ring-red-500'
              : 'border-slate-200 dark:border-slate-700',
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-red-500">{error}</p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'
