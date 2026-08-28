import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { t } from '../../i18n/es'

export interface ItemNav {
  etiqueta: string
  ruta: string
  icono?: string
}

export interface SeccionNav {
  titulo?: string
  items: ItemNav[]
}

interface BarraLateralProps {
  secciones: SeccionNav[]
  accionesInferiores?: ItemNav[]
  subtitulo?: string
  colapsable?: boolean
}

/** Barra lateral oficial de ParkFlow, compartida por todos los layouts por rol. */
export function BarraLateral({ secciones, accionesInferiores, subtitulo }: BarraLateralProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-petrolio text-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-turquesa font-bold">
          P
        </div>
        <div>
          <p className="text-base font-bold leading-tight text-white">{t.appNombre}</p>
          <p className="text-xs text-white/60">{subtitulo ?? t.appSubtitulo}</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Navegación principal">
        {secciones.map((seccion, i) => (
          <div key={i} className="mb-4">
            {seccion.titulo && (
              <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-white/40">
                {seccion.titulo}
              </p>
            )}
            <ul className="space-y-0.5">
              {seccion.items.map((item) => (
                <li key={item.ruta}>
                  <NavLink
                    to={item.ruta}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded px-3 py-2 text-sm transition-colors',
                        isActive
                          ? 'bg-turquesa font-semibold text-white'
                          : 'text-white/80 hover:bg-white/10',
                      )
                    }
                  >
                    {item.icono && <span aria-hidden="true">{item.icono}</span>}
                    {item.etiqueta}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {accionesInferiores && accionesInferiores.length > 0 && (
        <div className="border-t border-white/10 px-3 py-3">
          <ul className="space-y-0.5">
            {accionesInferiores.map((item) => (
              <li key={item.ruta}>
                <NavLink
                  to={item.ruta}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded px-3 py-2 text-sm transition-colors',
                      isActive ? 'bg-turquesa text-white' : 'text-white/80 hover:bg-white/10',
                    )
                  }
                >
                  {item.icono && <span aria-hidden="true">{item.icono}</span>}
                  {item.etiqueta}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  )
}

interface BarraSuperiorProps {
  usuarioNombre?: string
  rolEtiqueta?: string
  children?: ReactNode
}

/** Barra superior con selector de sucursal y menú de usuario. */
export function BarraSuperior({ usuarioNombre, rolEtiqueta, children }: BarraSuperiorProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-borde bg-superficie px-6 py-3">
      <div className="flex items-center gap-4">{children}</div>
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-texto-principal">{usuarioNombre ?? 'Usuario'}</p>
          {rolEtiqueta && <p className="text-xs text-texto-secundario">{rolEtiqueta}</p>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-acero text-sm font-bold text-white">
          {usuarioNombre?.charAt(0) ?? 'U'}
        </div>
      </div>
    </header>
  )
}

interface LayoutBaseProps {
  secciones: SeccionNav[]
  accionesInferiores?: ItemNav[]
  subtitulo?: string
  usuarioNombre?: string
  rolEtiqueta?: string
  selectorSucursal?: ReactNode
  children: ReactNode
}

/** Layout base reutilizado por LayoutAdministrador, LayoutOperador y LayoutSuperadministrador. */
export function LayoutBase({
  secciones,
  accionesInferiores,
  subtitulo,
  usuarioNombre,
  rolEtiqueta,
  selectorSucursal,
  children,
}: LayoutBaseProps) {
  return (
    <div className="flex min-h-screen bg-fondo">
      <BarraLateral secciones={secciones} accionesInferiores={accionesInferiores} subtitulo={subtitulo} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior usuarioNombre={usuarioNombre} rolEtiqueta={rolEtiqueta}>
          {selectorSucursal}
        </BarraSuperior>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  )
}
