import { RepositorioUsuarioMemoria } from './auth/repositorio-usuario'
import { crearServicioAuth } from './auth/servicio-auth'

/**
 * Contenedor de dependencias compartido por la aplicación.
 * Permite inyectar el repositorio en los servicios y rutas.
 */
export const contexto = {
  repositorioUsuario: new RepositorioUsuarioMemoria(),
}

export const servicioAuth = crearServicioAuth(contexto.repositorioUsuario)
