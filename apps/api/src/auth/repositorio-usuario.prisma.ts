import { prisma } from '../lib/db'
import { hashContrasena } from './password'
import type { Rol, Usuario, UsuarioPublico } from '../domain/usuario'
import type { RepositorioUsuario, NuevoUsuario } from './repositorio-usuario'

/** Repositorio de usuarios persistido con Prisma/PostgreSQL. */
export class RepositorioUsuarioPrisma implements RepositorioUsuario {
  async crear(datos: NuevoUsuario): Promise<Usuario> {
    const contrasenaHash = await hashContrasena(datos.contrasena)
    const creado = await prisma.usuario.create({
      data: {
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo.toLowerCase(),
        contrasenaHash,
        rol: datos.rol as Rol,
        empresaId: datos.empresaId,
        sucursalId: datos.sucursalId,
      },
    })
    return this.mapear(creado)
  }

  async buscarPorCorreo(correo: string): Promise<Usuario | undefined> {
    const encontrado = await prisma.usuario.findUnique({
      where: { correo: correo.toLowerCase() },
    })
    return encontrado ? this.mapear(encontrado) : undefined
  }

  async buscarPorId(id: string): Promise<Usuario | undefined> {
    const encontrado = await prisma.usuario.findUnique({ where: { id } })
    return encontrado ? this.mapear(encontrado) : undefined
  }

  toPublico(usuario: Usuario): UsuarioPublico {
    const { contrasenaHash: _contrasenaHash, ...publico } = usuario
    return publico
  }

  private mapear(u: {
    id: string
    nombre: string
    apellido: string
    correo: string
    contrasenaHash: string
    rol: string
    empresaId: string | null
    sucursalId: string | null
    activo: boolean
    createdAt: Date
    updatedAt: Date
  }): Usuario {
    return {
      id: u.id,
      nombre: u.nombre,
      apellido: u.apellido,
      correo: u.correo,
      contrasenaHash: u.contrasenaHash,
      rol: u.rol as Rol,
      empresaId: u.empresaId ?? undefined,
      sucursalId: u.sucursalId ?? undefined,
      activo: u.activo,
      createdAt: u.createdAt.toISOString(),
      updatedAt: u.updatedAt.toISOString(),
    }
  }
}
