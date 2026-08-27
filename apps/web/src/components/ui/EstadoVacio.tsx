import { t } from '../../i18n/es'

interface EstadoVacioProps {
  mensaje?: string
  className?: string
}

/** Estado vacío: se muestra cuando no hay resultados (sección 56). */
export function EstadoVacio({ mensaje = t.sinResultados, className }: EstadoVacioProps) {
  return (
    <div className={className}>
      <p className="text-sm text-texto-secundario">{mensaje}</p>
    </div>
  )
}
