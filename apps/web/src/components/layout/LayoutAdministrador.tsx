import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { LayoutBase, type SeccionNav } from './Barra'
import { SelectorSucursal } from './SelectorSucursal'
import { t, rolEtiqueta } from '../../i18n/es'

/**
 * NAV oficial del Administrador (decisión de unificación).
 * OPERACIÓN: Operación en vivo, Vehículos dentro, Historial, Pagos.
 * ESTACIONAMIENTO: Sucursales, Zonas, Espacios, Tarifas.
 */
const seccionesAdmin: SeccionNav[] = [
  {
    items: [{ etiqueta: t.panelPrincipal, ruta: '/admin', icono: '◫' }],
  },
  {
    titulo: t.seccionOperacion,
    items: [
      { etiqueta: t.operacion, ruta: '/admin/operacion', icono: '↕' },
      { etiqueta: t.vehiculosDentro, ruta: '/admin/vehiculos', icono: '🚗' },
      { etiqueta: t.historial, ruta: '/admin/historial', icono: '🕒' },
      { etiqueta: t.pagos, ruta: '/admin/pagos', icono: '💳' },
    ],
  },
  {
    titulo: t.seccionEstacionamiento,
    items: [
      { etiqueta: t.sucursales, ruta: '/admin/sucursales', icono: '🏢' },
      { etiqueta: t.zonas, ruta: '/admin/zonas', icono: '🗂️' },
      { etiqueta: t.espacios, ruta: '/admin/espacios', icono: '🅿️' },
      { etiqueta: t.tarifas, ruta: '/admin/tarifas', icono: '💲' },
    ],
  },
  {
    titulo: t.seccionAdministracion,
    items: [
      { etiqueta: t.usuarios, ruta: '/admin/usuarios', icono: '👥' },
      { etiqueta: t.turnosYCaja, ruta: '/admin/turnos', icono: '🔄' },
      { etiqueta: t.reportes, ruta: '/admin/reportes', icono: '📊' },
      { etiqueta: t.auditoria, ruta: '/admin/auditoria', icono: '📋' },
    ],
  },
  {
    titulo: t.seccionCuenta,
    items: [
      { etiqueta: t.miSuscripcion, ruta: '/admin/suscripcion', icono: '⭐' },
      { etiqueta: t.configuracion, ruta: '/admin/configuracion', icono: '⚙️' },
    ],
  },
]

const accionesInferioresAdmin = [
  { etiqueta: t.ayuda, ruta: '/admin/ayuda', icono: '❓' },
  { etiqueta: t.perfil, ruta: '/admin/perfil', icono: '👤' },
  { etiqueta: t.cerrarSesion, ruta: '/salir', icono: '⏻' },
]

interface LayoutAdministradorProps {
  children?: ReactNode
  usuarioNombre?: string
}

/** Layout del Administrador de empresa (todas las páginas administrativas lo comparten). */
export function LayoutAdministrador({ children, usuarioNombre = 'Carlos Mendoza' }: LayoutAdministradorProps) {
  return (
    <LayoutBase
      secciones={seccionesAdmin}
      accionesInferiores={accionesInferioresAdmin}
      subtitulo={t.appSubtitulo}
      usuarioNombre={usuarioNombre}
      rolEtiqueta={rolEtiqueta.ADMINISTRADOR}
      selectorSucursal={<SelectorSucursal />}
    >
      {children ?? <Outlet />}
    </LayoutBase>
  )
}
