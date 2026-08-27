import type { EstadoEspacio } from '../../domain/types'
import { estadoEspacioEtiqueta } from '../../i18n/es'
import { cn } from '../../lib/cn'

interface InsigniaEstadoProps {
  estado: EstadoEspacio
  className?: string
}

const estilos: Record<EstadoEspacio, string> = {
  disponible: 'bg-estado-disponible/10 text-estado-disponible',
  ocupado: 'bg-estado-ocupado/10 text-estado-ocupado',
  reservado: 'bg-estado-reservado/10 text-estado-reservado',
  fuera_de_servicio: 'bg-estado-fuera/10 text-estado-fuera',
}

const puntos: Record<EstadoEspacio, string> = {
  disponible: 'bg-estado-disponible',
  ocupado: 'bg-estado-ocupado',
  reservado: 'bg-estado-reservado',
  fuera_de_servicio: 'bg-estado-fuera',
}

/**
 * Insignia para estados de espacios.
 * Incluye indicador de forma (punto) además del color para accesibilidad (sección 58).
 */
export function InsigniaEstado({ estado, className }: InsigniaEstadoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        estilos[estado],
        className,
      )}
    >
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', puntos[estado])} />
      {estadoEspacioEtiqueta[estado]}
    </span>
  )
}
