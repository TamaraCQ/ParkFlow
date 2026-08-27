import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/auth-context'
import { rutaInicioPorRol } from '../../auth/rutas'
import type { Rol } from '../../domain/types'
import { t } from '../../i18n/es'

interface RequerirRolProps {
  rol: Rol
}

/**
 * Guarda de ruta por rol (RBAC en frontend).
 * El backend también aplica permisos; esta capa mejora la experiencia de navegación.
 */
export function RequerirRol({ rol }: RequerirRolProps) {
  const { usuario } = useAuth()
  const ubicacion = useLocation()

  if (!usuario) {
    return <Navigate to="/iniciar-sesion" state={{ desde: ubicacion.pathname }} replace />
  }
  if (usuario.rol !== rol) {
    const inicio = rutaInicioPorRol[usuario.rol]
    if (inicio === ubicacion.pathname) {
      return <div className="p-6 text-sm text-texto-secundario">{t.sinPermisos}</div>
    }
    return <Navigate to={inicio} replace />
  }
  return <Outlet />
}
