import { verificarContrasena } from './password'
import { firmarToken } from './jwt'
import { erroresAuth } from './errores'
import type { RepositorioUsuario } from './repositorio-usuario'
import type { Rol } from '../domain/usuario'

export interface ResultadoSesion {
  token: string
  usuario: {
    id: string
    nombre: string
    apellido: string
    correo: string
    rol: Rol
    empresaId?: string
    sucursalId?: string
  }
}

export interface CredencialesRegistro {
  nombre: string
  apellido: string
  correo: string
  contrasena: string
}

/**
 * Lógica de negocio de autenticación.
 * No depende de Express para ser testeable de forma aislada.
 */
export function crearServicioAuth(repo: RepositorioUsuario) {
  async function iniciarSesion(correo: string, contrasena: string): Promise<ResultadoSesion> {
    const usuario = await repo.buscarPorCorreo(correo)
    if (!usuario) throw erroresAuth.credencialesInvalidas()

    const valida = await verificarContrasena(contrasena, usuario.contrasenaHash)
    if (!valida) throw erroresAuth.credencialesInvalidas()

    if (!usuario.activo) throw erroresAuth.usuarioInactivo()

    return {
      token: firmarToken({
        sub: usuario.id,
        rol: usuario.rol,
        empresaId: usuario.empresaId,
        sucursalId: usuario.sucursalId,
      }),
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol,
        empresaId: usuario.empresaId,
        sucursalId: usuario.sucursalId,
      },
    }
  }

  async function registrar(datos: CredencialesRegistro, rol: Rol = 'ADMINISTRADOR') {
    const existente = await repo.buscarPorCorreo(datos.correo)
    if (existente) throw erroresAuth.correoEnUso()

    const usuario = await repo.crear({
      nombre: datos.nombre,
      apellido: datos.apellido,
      correo: datos.correo,
      contrasena: datos.contrasena,
      rol,
    })

    return {
      token: firmarToken({ sub: usuario.id, rol: usuario.rol, empresaId: usuario.empresaId }),
      usuario: repo.toPublico(usuario),
    }
  }

  /** En esta fase, la recuperación registra la solicitud; el envío real de correo llega después. */
  async function solicitarRecuperacion(correo: string): Promise<{ enviado: boolean }> {
    const usuario = await repo.buscarPorCorreo(correo)
    // No revelar si el correo existe: la respuesta es idéntica en ambos casos.
    void usuario
    return { enviado: true }
  }

  return { iniciarSesion, registrar, solicitarRecuperacion }
}

export type ServicioAuth = ReturnType<typeof crearServicioAuth>
