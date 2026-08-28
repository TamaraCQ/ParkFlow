import type { Prisma } from '@prisma/client'
import type {
  EventoAuditoria,
  FiltrosAuditoria,
  NuevaAuditoria,
  ResultadoPaginado,
} from '../domain/auditoria'
import { prisma } from '../lib/db'

export interface RepositorioAuditoria {
  registrar(evento: NuevaAuditoria): Promise<void>
  listar(filtros: FiltrosAuditoria): Promise<ResultadoPaginado<EventoAuditoria>>
  obtenerPorId(id: string, empresaId?: string): Promise<EventoAuditoria | undefined>
  obtenerGlobal(id: string): Promise<EventoAuditoria | undefined>
}

const incluirRelaciones = {
  usuario: { select: { nombre: true, apellido: true, correo: true } },
  empresa: { select: { nombreComercial: true } },
} as const

export class RepositorioAuditoriaPrisma implements RepositorioAuditoria {
  async registrar(evento: NuevaAuditoria) {
    await prisma.auditoria.create({
      data: {
        empresaId: evento.empresaId,
        usuarioId: evento.usuarioId,
        accion: evento.accion,
        modulo: evento.modulo,
        entidad: evento.entidad,
        valorAnterior: evento.valorAnterior as Prisma.InputJsonValue | undefined,
        valorNuevo: evento.valorNuevo as Prisma.InputJsonValue | undefined,
      },
    })
  }

  async listar(filtros: FiltrosAuditoria) {
    const page = filtros.page ?? 1
    const limite = filtros.limite ?? 20
    const where: Prisma.AuditoriaWhereInput = {
      empresaId: filtros.empresaId,
      usuarioId: filtros.usuarioId,
      accion: filtros.accion ? { contains: filtros.accion, mode: 'insensitive' } : undefined,
      modulo: filtros.modulo,
      entidad: filtros.entidad,
      fecha: { gte: filtros.desde, lte: filtros.hasta },
    }
    const [items, total] = await Promise.all([
      prisma.auditoria.findMany({
        where,
        include: incluirRelaciones,
        orderBy: { fecha: 'desc' },
        skip: (page - 1) * limite,
        take: limite,
      }),
      prisma.auditoria.count({ where }),
    ])
    return { items: items.map(mapearEvento), total, page, limite }
  }

  async obtenerPorId(id: string, empresaId?: string) {
    const evento = await prisma.auditoria.findFirst({
      where: { id, empresaId },
      include: incluirRelaciones,
    })
    return evento ? mapearEvento(evento) : undefined
  }

  async obtenerGlobal(id: string) {
    const evento = await prisma.auditoria.findUnique({ where: { id }, include: incluirRelaciones })
    return evento ? mapearEvento(evento) : undefined
  }
}

function mapearEvento(evento: {
  id: string
  empresaId: string | null
  usuarioId: string
  fecha: Date
  accion: string
  modulo: string
  entidad: string
  valorAnterior: Prisma.JsonValue | null
  valorNuevo: Prisma.JsonValue | null
  usuario: { nombre: string; apellido: string; correo: string }
  empresa: { nombreComercial: string } | null
}): EventoAuditoria {
  return {
    id: evento.id,
    empresaId: evento.empresaId ?? undefined,
    usuarioId: evento.usuarioId,
    fecha: evento.fecha.toISOString(),
    accion: evento.accion,
    modulo: evento.modulo,
    entidad: evento.entidad,
    valorAnterior: evento.valorAnterior ?? undefined,
    valorNuevo: evento.valorNuevo ?? undefined,
    usuario: {
      nombre: `${evento.usuario.nombre} ${evento.usuario.apellido}`.trim(),
      correo: evento.usuario.correo,
    },
    empresa: evento.empresa ? { nombre: evento.empresa.nombreComercial } : undefined,
  }
}
