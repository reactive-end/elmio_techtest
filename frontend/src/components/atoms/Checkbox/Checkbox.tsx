import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'
import { Check } from 'lucide-react'

/**
 * Props del componente Checkbox
 */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
}

/**
 * Componente de checkbox personalizado con animación
 * Muestra un ícono de check cuando está seleccionado
 * @component
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, checked, ...props }, ref) => {
    return (
      <label className="inline-flex items-center cursor-pointer group">
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            checked={checked}
            className="sr-only peer"
            {...props}
          />
          <div
            className={cn(
              'w-5 h-5 rounded border-2 transition-all duration-200 flex items-center justify-center',
              'peer-focus:ring-2 peer-focus:ring-violet-500 peer-focus:ring-offset-2',
              checked
                ? 'bg-linear-to-r from-violet-600 to-indigo-600 border-transparent'
                : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800',
              className
            )}
          >
            {checked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
          </div>
        </div>
        {label && (
          <span className="ml-2 text-sm text-slate-700 dark:text-slate-300">{label}</span>
        )}
      </label>
    )
  }
)

Checkbox.displayName = 'Checkbox'
