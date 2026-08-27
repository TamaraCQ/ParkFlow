import type { InputHTMLAttributes } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface CampoFormularioProps extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string
  error?: string
  sugerencia?: ReactNode
}

/** Campo de formulario con etiqueta siempre visible y borde que cambia al enfocar. */
export function CampoFormulario({
  etiqueta,
  error,
  sugerencia,
  className,
  ...props
}: CampoFormularioProps) {
  const id = props.id ?? props.name
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texto-principal">
        {etiqueta}
      </label>
      <input
        id={id}
        className={cn(
          'rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal',
          'placeholder:text-texto-secundario/60 focus:border-turquesa focus:outline-none',
          error && 'border-estado-ocupado',
          className,
        )}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-estado-ocupado" role="alert">
          {error}
        </p>
      )}
      {sugerencia}
    </div>
  )
}
