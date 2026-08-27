import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface TarjetaIndicadorProps {
  titulo: string
  dato: ReactNode
  tendencia?: 'sube' | 'baja' | 'neutra'
  className?: string
}

/**
 * Tarjeta de indicador (KPI). Muestra un título, un dato numérico destacado
 * y una tendencia opcional.
 */
export function TarjetaIndicador({ titulo, dato, tendencia, className }: TarjetaIndicadorProps) {
  return (
    <div
      className={cn(
        'rounded-lg border border-borde bg-superficie p-5 shadow-tarjeta',
        className,
      )}
    >
      <p className="text-xs font-bold uppercase tracking-wide text-texto-secundario">{titulo}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold leading-8 text-texto-principal">{dato}</span>
        {tendencia && tendencia !== 'neutra' && (
          <span
            aria-hidden="true"
            className={cn(
              'text-sm font-semibold',
              tendencia === 'sube' ? 'text-estado-disponible' : 'text-estado-ocupado',
            )}
          >
            {tendencia === 'sube' ? '▲' : '▼'}
          </span>
        )}
      </div>
    </div>
  )
}
