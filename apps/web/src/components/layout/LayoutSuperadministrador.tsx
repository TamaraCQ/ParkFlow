import type { ReactNode } from 'react'
import { Outlet } from 'react-router-dom'
import { LayoutBase, type SeccionNav } from './Barra'
import { t, rolEtiqueta } from '../../i18n/es'

/** NAV oficial del Superadministrador (sección 16). */
const seccionesSuperadmin: SeccionNav[] = [
  {
    items: [{ etiqueta: t.panelPrincipal, ruta: '/superadmin', icono: '◫' }],
  },
  {
    items: [
      { etiqueta: t.empresas, ruta: '/superadmin/empresas', icono: '🏢' },
      { etiqueta: t.planes, ruta: '/superadmin/planes', icono: '📦' },
      { etiqueta: t.suscripciones, ruta: '/superadmin/suscripciones', icono: '⭐' },
      { etiqueta: t.usuarios, ruta: '/superadmin/usuarios', icono: '👥' },
      { etiqueta: t.soporte, ruta: '/superadmin/soporte', icono: '❓' },
      { etiqueta: t.auditoria, ruta: '/superadmin/auditoria', icono: '📋' },
      { etiqueta: t.configuracion, ruta: '/superadmin/configuracion', icono: '⚙️' },
    ],
  },
]

const accionesInferioresSuperadmin = [
  { etiqueta: t.perfil, ruta: '/superadmin/perfil', icono: '👤' },
  { etiqueta: t.cerrarSesion, ruta: '/salir', icono: '⏻' },
]

interface LayoutSuperadministradorProps {
  children?: ReactNode
  usuarioNombre?: string
}

/** Layout del Superadministrador (administración de la plataforma). */
export function LayoutSuperadministrador({
  children,
  usuarioNombre = 'Sistema',
}: LayoutSuperadministradorProps) {
  return (
    <LayoutBase
      secciones={seccionesSuperadmin}
      accionesInferiores={accionesInferioresSuperadmin}
      subtitulo={t.superAdminSubtitulo}
      usuarioNombre={usuarioNombre}
      rolEtiqueta={rolEtiqueta.SUPERADMIN}
    >
      {children ?? <Outlet />}
    </LayoutBase>
  )
}
