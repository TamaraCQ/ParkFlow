import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { LayoutBase, type SeccionNav } from './Barra'
import { t, rolEtiqueta } from '../../i18n/es'

/** NAV oficial del Operador (sección 14). */
const seccionesOperador: SeccionNav[] = [
  {
    items: [{ etiqueta: t.panelPrincipal, ruta: '/operador', icono: '◫' }],
  },
  {
    items: [
      { etiqueta: t.operacion, ruta: '/operador/operacion', icono: '↕' },
      { etiqueta: t.registrarEntrada, ruta: '/operador/entrada', icono: '⬆️' },
      { etiqueta: t.registrarSalida, ruta: '/operador/salida', icono: '⬇️' },
      { etiqueta: t.vehiculosDentro, ruta: '/operador/vehiculos', icono: '🚗' },
      { etiqueta: t.mapaEspacios, ruta: '/operador/mapa', icono: '🅿️' },
      { etiqueta: t.historialDelTurno, ruta: '/operador/historial', icono: '🕒' },
      { etiqueta: t.caja, ruta: '/operador/caja', icono: '💰' },
    ],
  },
]

const accionesInferioresOperador = [
  { etiqueta: t.ayuda, ruta: '/operador/ayuda', icono: '❓' },
  { etiqueta: t.perfil, ruta: '/operador/perfil', icono: '👤' },
  { etiqueta: t.cerrarSesion, ruta: '/salir', icono: '⏻' },
]

interface LayoutOperadorProps {
  children?: ReactNode
  usuarioNombre?: string
}

/** Layout del Operador (pantallas operativas). El operador no ve administración. */
export function LayoutOperador({ children, usuarioNombre = 'Andrea Ruiz' }: LayoutOperadorProps) {
  return (
    <LayoutBase
      secciones={seccionesOperador}
      accionesInferiores={accionesInferioresOperador}
      subtitulo={t.appSubtitulo}
      usuarioNombre={usuarioNombre}
      rolEtiqueta={rolEtiqueta.OPERADOR}
    >
      {children ?? <Outlet />}
    </LayoutBase>
  )
}
