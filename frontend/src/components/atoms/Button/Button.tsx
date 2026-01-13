import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

/**
 * Props del componente Button
 */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Variante del botón (primary, secondary, danger, ghost)
   */
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  /**
   * Tamaño del botón (sm, md, lg)
   */
  size?: 'sm' | 'md' | 'lg'
  /**
   * Estado de carga del botón
   */
  isLoading?: boolean
}

/**
 * Componente de botón reutilizable con variantes y estados
 * Soporta estados de carga, deshabilitado y diferentes tamaños
 * @component
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center rounded-full font-medium transition-all duration-300 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed'
    
    const variants = {
      primary: 'bg-[#c4a7e7] text-gray-900 hover:bg-[#d4b7f7] hover:shadow-lg hover:shadow-purple-400/30 active:scale-95 font-semibold',
      secondary: 'bg-[#2a2a2a] text-gray-300 hover:bg-[#3a3a3a] border border-[#3d3d3d]',
      danger: 'bg-red-600 text-white hover:bg-red-700',
      ghost: 'bg-transparent hover:bg-white/10 text-gray-300',
    }

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-5 py-2.5 text-sm',
      lg: 'px-8 py-3 text-base',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        ) : null}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
