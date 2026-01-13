import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Utilidad para combinar clases de Tailwind CSS de forma segura
 * Fusiona clases usando clsx y resuelve conflictos con tailwind-merge
 * @param inputs - Clases CSS a combinar (strings, objetos, arrays)
 * @returns String con las clases combinadas y optimizadas
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
