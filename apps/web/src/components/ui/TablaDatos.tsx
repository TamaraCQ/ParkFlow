import type { ReactNode } from 'react'
import { t } from '../../i18n/es'
import { cn } from '../../lib/cn'

interface Columna<T> {
  titulo: string
  render: (fila: T) => ReactNode
  clave?: keyof T | string
  className?: string
}

interface TablaDatosProps<T> {
  columnas: Array<Columna<T>>
  datos: T[]
  claveFila?: (fila: T, indice: number) => string
  vacio?: ReactNode
  className?: string
}

/** Tabla profesional reutilizable de ParkFlow. */
export function TablaDatos<T>({
  columnas,
  datos,
  claveFila,
  vacio,
  className,
}: TablaDatosProps<T>) {
  if (datos.length === 0) {
    return <div className="py-8 text-center text-sm text-texto-secundario">{vacio ?? t.sinResultados}</div>
  }

  return (
    <div className={cn('overflow-x-auto rounded-lg border border-borde bg-superficie', className)}>
      <table className="w-full min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-borde bg-secundario">
            {columnas.map((col, i) => (
              <th
                key={i}
                className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-texto-principal"
              >
                {col.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.map((fila, indice) => (
            <tr
              key={claveFila ? claveFila(fila, indice) : indice}
              className="border-b border-borde last:border-0 hover:bg-fondo"
            >
              {columnas.map((col, j) => (
                <td key={j} className={cn('px-4 py-3 text-texto-principal', col.className)}>
                  {col.render(fila)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
