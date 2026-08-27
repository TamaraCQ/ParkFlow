import type { RepositorioUsuario } from './auth/repositorio-usuario'
import { RepositorioUsuarioPrisma } from './auth/repositorio-usuario.prisma'
import { crearServicioAuth, type ServicioAuth } from './auth/servicio-auth'

export interface Contexto {
  repositorioUsuario: RepositorioUsuario
  servicioAuth: ServicioAuth
}

/** Contenedor de dependencias. Permite inyectar un repositorio distinto en tests. */
export function crearContexto(repositorioUsuario: RepositorioUsuario): Contexto {
  return {
    repositorioUsuario,
    servicioAuth: crearServicioAuth(repositorioUsuario),
  }
}

/** Contexto compartido por la aplicación real, con repositorio persistido en Prisma. */
export const contexto: Contexto = crearContexto(new RepositorioUsuarioPrisma())
