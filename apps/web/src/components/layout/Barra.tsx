import type { ReactNode } from 'react'
import { useState } from 'react'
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
  onCerrar?: () => void
}

/** Barra lateral oficial de ParkFlow, compartida por todos los layouts por rol. */
export function BarraLateral({ secciones, accionesInferiores, subtitulo, onCerrar }: BarraLateralProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-petrolio text-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-turquesa font-bold">
          P
        </div>
        <div className="flex-1">
          <p className="text-base font-bold leading-tight text-white">{t.appNombre}</p>
          <p className="text-xs text-white/60">{subtitulo ?? t.appSubtitulo}</p>
        </div>
        {onCerrar && (
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={onCerrar}
            className="rounded p-1 text-white/70 hover:bg-white/10 lg:hidden"
          >
            ✕
          </button>
        )}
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
                    onClick={onCerrar}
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
                  onClick={onCerrar}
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
  onAbrirMenu?: () => void
  children?: ReactNode
}

/** Barra superior con selector de sucursal y menú de usuario. */
export function BarraSuperior({ usuarioNombre, rolEtiqueta, onAbrirMenu, children }: BarraSuperiorProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-borde bg-superficie px-4 py-3 sm:px-6">
      <div className="flex items-center gap-4">
        {onAbrirMenu && (
          <button
            type="button"
            aria-label="Abrir menú"
            onClick={onAbrirMenu}
            className="rounded p-1.5 text-texto-principal hover:bg-secundario lg:hidden"
          >
            <span className="text-xl leading-none">☰</span>
          </button>
        )}
        {children}
      </div>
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
  const [sidebarAbierta, setSidebarAbierta] = useState(false)

  return (
    <div className="flex min-h-screen bg-fondo">
      {/* Sidebar fija en escritorio (lg+). */}
      <div className="sticky top-0 hidden h-screen lg:block">
        <BarraLateral secciones={secciones} accionesInferiores={accionesInferiores} subtitulo={subtitulo} />
      </div>

      {/* Drawer lateral en tablet/móvil. */}
      {sidebarAbierta && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-petrolio/40"
            onClick={() => setSidebarAbierta(false)}
          />
          <div className="absolute left-0 top-0 h-full shadow-flotante">
            <BarraLateral
              secciones={secciones}
              accionesInferiores={accionesInferiores}
              subtitulo={subtitulo}
              onCerrar={() => setSidebarAbierta(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior
          usuarioNombre={usuarioNombre}
          rolEtiqueta={rolEtiqueta}
          onAbrirMenu={() => setSidebarAbierta(true)}
        >
          {selectorSucursal}
        </BarraSuperior>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
