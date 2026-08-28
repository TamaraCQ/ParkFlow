import { t } from '../../i18n/es'

/** Indicador de carga: se muestra mientras se obtienen datos (sección 56). */
export function IndicadorCarga() {
  return (
    <div role="status" aria-live="polite" className="flex items-center gap-2 py-8">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-borde border-t-turquesa"
      />
      <span className="text-sm text-texto-secundario">{t.cargando}</span>
    </div>
  )
}
