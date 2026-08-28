/** Identificador interno de rol. Los textos visibles se muestran en español. */
export type Rol = 'SUPERADMIN' | 'ADMINISTRADOR' | 'OPERADOR'

export const ROLES: Rol[] = ['SUPERADMIN', 'ADMINISTRADOR', 'OPERADOR']

/** Entidad de usuario de la API. `contrasenaHash` nunca se expone. */
export interface Usuario {
  id: string
  nombre: string
  apellido: string
  correo: string
  contrasenaHash: string
  rol: Rol
  empresaId?: string
  sucursalId?: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

/** Datos de usuario que sí pueden exponerse en la API (sin contraseña). */
export type UsuarioPublico = Omit<Usuario, 'contrasenaHash'>
