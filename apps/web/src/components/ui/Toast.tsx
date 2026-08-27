import type { ReactNode } from 'react'
import { useState, useCallback } from 'react'
import { cn } from '../../lib/cn'
import { ToastContext } from './toast-context'
import type { VarianteToast } from './toast-context'

interface Toast {
  id: number
  mensaje: string
  variante: VarianteToast
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const mostrarToast = useCallback((mensaje: string, variante: VarianteToast = 'info') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, mensaje, variante }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id))
    }, 4000)
  }, [])

  return (
    <ToastContext.Provider value={{ mostrarToast }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'pointer-events-auto rounded-lg bg-petrolio px-4 py-3 text-sm text-white shadow-flotante',
              toast.variante === 'éxito' && 'bg-estado-disponible',
              toast.variante === 'error' && 'bg-estado-ocupado',
            )}
          >
            {toast.mensaje}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
