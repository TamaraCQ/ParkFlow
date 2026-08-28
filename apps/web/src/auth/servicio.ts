import { peticion } from '../lib/api'
import type { Rol } from '../domain/types'

export interface UsuarioSesion {
  id: string
  nombre: string
  apellido: string
  correo: string
  rol: Rol
  empresaId?: string
  sucursalId?: string
}

export interface ResultadoSesion {
  token: string
  usuario: UsuarioSesion
}

export interface CredencialesSesion {
  correo: string
  contrasena: string
}

export interface DatosRegistro {
  nombre: string
  apellido: string
  correo: string
  contrasena: string
  confirmarContrasena: string
}

/** Servicio de autenticación: llamadas a la API. */
export const servicioAuth = {
  iniciarSesion: (datos: CredencialesSesion) =>
    peticion<ResultadoSesion>('/api/auth/iniciar-sesion', {
      metodo: 'POST',
      cuerpo: datos,
    }),

  registrar: (datos: DatosRegistro) =>
    peticion<ResultadoSesion>('/api/auth/registro', {
      metodo: 'POST',
      cuerpo: datos,
    }),

  recuperarContrasena: (correo: string) =>
    peticion<{ enviado: boolean }>('/api/auth/recuperar-contrasena', {
      metodo: 'POST',
      cuerpo: { correo },
    }),

  cerrarSesion: () =>
    peticion<{ ok: boolean }>('/api/auth/cerrar-sesion', {
      metodo: 'POST',
      cuerpo: {},
    }),
}
