import { t } from '../i18n/es'

interface PaginaPlaceholderProps {
  titulo: string
  descripcion: string
}

/**
 * Página temporal de la Fase 1 para rutas que se implementarán en fases
 * posteriores. Muestra los estados correctos y textos en español.
 */
export function PaginaPlaceholder({ titulo, descripcion }: PaginaPlaceholderProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-borde bg-superficie p-12 text-center">
      <h1 className="text-xl font-semibold text-texto-principal">{titulo}</h1>
      <p className="max-w-md text-sm text-texto-secundario">{descripcion}</p>
      <p className="text-xs text-texto-secundario/70">{t.enviarEnlace}</p>
    </div>
  )
}
