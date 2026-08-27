import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { t } from '../../i18n/es'
import { BotonPrimario } from './Boton'
import { cn } from '../../lib/cn'

interface ModalProps {
  abierto: boolean
  titulo: string
  onCerrar: () => void
  children: ReactNode
  className?: string
}

/** Modal reutilizable de ParkFlow con cierre por teclado (Esc) y foco. */
export function Modal({ abierto, titulo, onCerrar, children, className }: ModalProps) {
  useEffect(() => {
    if (!abierto) return
    const manejarTecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCerrar()
    }
    window.addEventListener('keydown', manejarTecla)
    return () => window.removeEventListener('keydown', manejarTecla)
  }, [abierto, onCerrar])

  if (!abierto) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-petrolio/40 p-4"
      onClick={onCerrar}
      role="dialog"
      aria-modal="true"
      aria-label={titulo}
    >
      <div
        className={cn(
          'w-full max-w-lg rounded-xl bg-superficie p-6 shadow-flotante',
          className,
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold text-texto-principal">{titulo}</h2>
          <button
            onClick={onCerrar}
            className="rounded p-1 text-texto-secundario hover:bg-secundario"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

interface DialogoConfirmacionProps {
  abierto: boolean
  titulo: string
  mensaje: string
  onConfirmar: () => void
  onCancelar: () => void
  textoConfirmar?: string
  textoCancelar?: string
  peligroso?: boolean
}

/** Diálogo de confirmación antes de acciones sensibles (sección 57). */
export function DialogoConfirmacion({
  abierto,
  titulo,
  mensaje,
  onConfirmar,
  onCancelar,
  textoConfirmar = t.confirmar,
  textoCancelar = t.cancelar,
  peligroso = false,
}: DialogoConfirmacionProps) {
  return (
    <Modal abierto={abierto} titulo={titulo} onCerrar={onCancelar}>
      <p className="text-sm text-texto-secundario">{mensaje}</p>
      <div className="mt-6 flex justify-end gap-3">
        <BotonPrimario variante="secundario" onClick={onCancelar}>
          {textoCancelar}
        </BotonPrimario>
        <BotonPrimario variante={peligroso ? 'peligro' : 'principal'} onClick={onConfirmar}>
          {textoConfirmar}
        </BotonPrimario>
      </div>
    </Modal>
  )
}
