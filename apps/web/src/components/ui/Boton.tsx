import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Variante = 'principal' | 'secundario' | 'terciario' | 'peligro'

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  children: ReactNode
}

const estilos: Record<Variante, string> = {
  principal:
    'bg-turquesa text-white hover:bg-turquesa-dark focus-visible:outline-turquesa',
  secundario:
    'bg-transparent border border-acero text-acero hover:bg-secundario focus-visible:outline-acero',
  terciario: 'bg-transparent text-texto-secundario hover:text-texto hover:bg-secundario',
  peligro: 'bg-estado-ocupado text-white hover:opacity-90 focus-visible:outline-estado-ocupado',
}

/** Botón principal de ParkFlow. Variantes: principal, secundario, terciario, peligro. */
export function BotonPrimario({ variante = 'principal', className, children, ...props }: BotonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded px-4 py-2 text-sm font-semibold',
        'transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        estilos[variante],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
