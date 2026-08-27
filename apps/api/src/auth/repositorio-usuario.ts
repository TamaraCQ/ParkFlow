import { hashContrasena } from '../auth/password'
import type { Rol, Usuario, UsuarioPublico } from '../domain/usuario'
import { randomUUID } from 'crypto'

/**
 * Repositorio de usuarios (en memoria para la Fase 2).
 *
 * Está aislado tras una interfaz mínima para poder reemplazarse por una
 * implementación con PostgreSQL (u ORM) en fases posteriores sin tocar la
 * lógica de negocio. El único usuario de demostración disponible es el
 * administrador de "Parking Central Perú".
 */
export interface RepositorioUsuario {
  crear(datos: NuevoUsuario): Promise<Usuario>
  buscarPorCorreo(correo: string): Promise<Usuario | undefined>
  buscarPorId(id: string): Promise<Usuario | undefined>
  toPublico(usuario: Usuario): UsuarioPublico
}

export interface NuevoUsuario {
  nombre: string
  apellido: string
  correo: string
  contrasena: string
  rol: Rol
  empresaId?: string
  sucursalId?: string
}

export class RepositorioUsuarioMemoria implements RepositorioUsuario {
  private usuarios = new Map<string, Usuario>()
  private porCorreo = new Map<string, string>()

  constructor() {
    this.sembrarDemo()
  }

  private sembrarDemo() {
    const id = randomUUID()
    const usuario: Usuario = {
      id,
      nombre: 'Carlos',
      apellido: 'Mendoza',
      correo: 'carlos.mendoza@parkingcentral.pe',
      contrasenaHash: '', // se fija de forma asíncrona
      rol: 'ADMINISTRADOR',
      empresaId: 'empresa-demo',
      sucursalId: 'sucursal-demo',
      activo: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    this.usuarios.set(id, usuario)
    this.porCorreo.set(usuario.correo, id)
    // Contraseña de demostración: parkflow2026
    void hashContrasena('parkflow2026').then((h) => {
      usuario.contrasenaHash = h
    })
  }

  async buscarPorCorreo(correo: string): Promise<Usuario | undefined> {
    const id = this.porCorreo.get(correo.toLowerCase())
    return id ? this.usuarios.get(id) : undefined
  }

  async buscarPorId(id: string): Promise<Usuario | undefined> {
    return this.usuarios.get(id)
  }

  async crear(datos: NuevoUsuario): Promise<Usuario> {
    const id = randomUUID()
    const contrasenaHash = await hashContrasena(datos.contrasena)
    const ahora = new Date().toISOString()
    const usuario: Usuario = {
      id,
      nombre: datos.nombre,
      apellido: datos.apellido,
      correo: datos.correo.toLowerCase(),
      contrasenaHash,
      rol: datos.rol,
      empresaId: datos.empresaId,
      sucursalId: datos.sucursalId,
      activo: true,
      createdAt: ahora,
      updatedAt: ahora,
    }
    this.usuarios.set(id, usuario)
    this.porCorreo.set(usuario.correo, id)
    return usuario
  }

  toPublico(usuario: Usuario): UsuarioPublico {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      correo: usuario.correo,
      rol: usuario.rol,
      empresaId: usuario.empresaId,
      sucursalId: usuario.sucursalId,
      activo: usuario.activo,
      createdAt: usuario.createdAt,
      updatedAt: usuario.updatedAt,
    }
  }
}
