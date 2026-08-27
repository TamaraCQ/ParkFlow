import type { Rol } from '../domain/types'

/** Ruta de inicio por rol: se usa tras iniciar sesión y al proteger rutas. */
export const rutaInicioPorRol: Record<Rol, string> = {
  SUPERADMIN: '/superadmin',
  ADMINISTRADOR: '/admin',
  OPERADOR: '/operador',
}
