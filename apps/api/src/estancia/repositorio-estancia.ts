import type { Prisma } from '@prisma/client'
import { prisma } from '../lib/db'
import type { Estancia, FiltrosHistorial } from '../domain/estancia'
import type { ResultadoHistorial } from '../domain/estancia'
import type { DatosEntrada } from '../domain/estancia'
import type { Espacio, TipoVehiculo } from '../domain/sucursal'
import type { Tarifa } from '../domain/tarifa'

export interface RepositorioEstancia {
  crearEstanciaEntrada(
    empresaId: string,
    sucursalId: string,
    operadorId: string,
    datos: DatosEntrada,
    tipoVehiculo: TipoVehiculo,
  ): Promise<Estancia | undefined>
  cerrarEstancia(
    empresaId: string,
    estanciaId: string,
    operadorId: string,
  ): Promise<Estancia | undefined>
  buscarPorId(empresaId: string, estanciaId: string): Promise<Estancia | undefined>
  obtenerEstanciaGlobal(
    estanciaId: string,
  ): Promise<{ id: string; empresaId: string } | undefined>
  listarActivas(empresaId: string, sucursalId: string): Promise<Estancia[]>
  listar(empresaId: string, filtros: FiltrosHistorial): Promise<ResultadoHistorial>
  buscarActivaPorPlaca(
    empresaId: string,
    sucursalId: string,
    placa: string,
  ): Promise<Estancia | undefined>
  listarPorPlaca(empresaId: string, sucursalId: string, placa: string): Promise<Estancia[]>
  obtenerEspacio(empresaId: string, espacioId: string): Promise<Espacio | undefined>
  obtenerEspacioGlobal(
    espacioId: string,
  ): Promise<{ id: string; empresaId: string; sucursalId: string } | undefined>
  verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean>
  obtenerSucursalGlobal(
    sucursalId: string,
  ): Promise<{ id: string; empresaId: string } | undefined>
  encontrarTarifa(
    empresaId: string,
    sucursalId: string,
    tipoVehiculo: TipoVehiculo,
  ): Promise<Tarifa | undefined>
}

export class RepositorioEstanciaPrisma implements RepositorioEstancia {
  async crearEstanciaEntrada(
    empresaId: string,
    sucursalId: string,
    operadorId: string,
    datos: DatosEntrada,
    tipoVehiculo: TipoVehiculo,
  ): Promise<Estancia | undefined> {
    const creada = await prisma.$transaction(async (tx) => {
      const ocupado = await tx.espacio.updateMany({
        where: { id: datos.espacioId, empresaId, estado: 'DISPONIBLE' },
        data: { estado: 'OCUPADO' },
      })
      if (ocupado.count === 0) return undefined
      return tx.estancia.create({
        data: {
          empresaId,
          sucursalId,
          espacioId: datos.espacioId,
          placa: datos.placa,
          tipoVehiculo,
          operadorEntradaId: operadorId,
        },
      })
    })
    return creada ? mapearEstancia(creada) : undefined
  }

  async cerrarEstancia(
    empresaId: string,
    estanciaId: string,
    operadorId: string,
  ): Promise<Estancia | undefined> {
    const cerrada = await prisma.$transaction(async (tx) => {
      const actualizada = await tx.estancia.updateMany({
        where: { id: estanciaId, empresaId, estado: 'ACTIVA' },
        data: { estado: 'CERRADA', salidaAt: new Date(), operadorSalidaId: operadorId },
      })
      if (actualizada.count === 0) return undefined
      const estancia = await tx.estancia.findUnique({ where: { id: estanciaId } })
      if (estancia) {
        await tx.espacio.updateMany({
          where: { id: estancia.espacioId, empresaId },
          data: { estado: 'DISPONIBLE' },
        })
      }
      return estancia
    })
    return cerrada ? mapearEstancia(cerrada) : undefined
  }

  async buscarPorId(empresaId: string, estanciaId: string): Promise<Estancia | undefined> {
    const encontrada = await prisma.estancia.findFirst({
      where: { id: estanciaId, empresaId },
    })
    return encontrada ? mapearEstancia(encontrada) : undefined
  }

  async obtenerEstanciaGlobal(
    estanciaId: string,
  ): Promise<{ id: string; empresaId: string } | undefined> {
    const encontrada = await prisma.estancia.findUnique({
      where: { id: estanciaId },
      select: { id: true, empresaId: true },
    })
    return encontrada ?? undefined
  }

  async listarActivas(empresaId: string, sucursalId: string): Promise<Estancia[]> {
    const estancias = await prisma.estancia.findMany({
      where: { empresaId, sucursalId, estado: 'ACTIVA' },
      orderBy: { entradaAt: 'desc' },
    })
    return estancias.map(mapearEstancia)
  }

  async listar(empresaId: string, filtros: FiltrosHistorial): Promise<ResultadoHistorial> {
    const page = filtros.page ?? 1
    const limite = filtros.limite ?? 20
    const where: Prisma.EstanciaWhereInput = {
      empresaId,
      sucursalId: filtros.sucursalId,
    }
    if (filtros.placa) {
      where.placa = { contains: filtros.placa, mode: 'insensitive' }
    }
    if (filtros.estado) {
      where.estado = filtros.estado
    }
    if (filtros.desde || filtros.hasta) {
      where.entradaAt = {}
      if (filtros.desde) where.entradaAt.gte = new Date(filtros.desde)
      if (filtros.hasta) where.entradaAt.lte = new Date(filtros.hasta)
    }
    const [items, total] = await Promise.all([
      prisma.estancia.findMany({
        where,
        orderBy: { entradaAt: 'desc' },
        skip: (page - 1) * limite,
        take: limite,
      }),
      prisma.estancia.count({ where }),
    ])
    return {
      items: items.map(mapearEstancia),
      total,
      page,
      limite,
    }
  }

  async buscarActivaPorPlaca(
    empresaId: string,
    sucursalId: string,
    placa: string,
  ): Promise<Estancia | undefined> {
    const encontrada = await prisma.estancia.findFirst({
      where: { empresaId, sucursalId, placa, estado: 'ACTIVA' },
      orderBy: { entradaAt: 'desc' },
    })
    return encontrada ? mapearEstancia(encontrada) : undefined
  }

  async listarPorPlaca(
    empresaId: string,
    sucursalId: string,
    placa: string,
  ): Promise<Estancia[]> {
    const estancias = await prisma.estancia.findMany({
      where: { empresaId, sucursalId, placa },
      orderBy: { entradaAt: 'desc' },
    })
    return estancias.map(mapearEstancia)
  }

  async obtenerEspacio(empresaId: string, espacioId: string): Promise<Espacio | undefined> {
    const encontrado = await prisma.espacio.findFirst({
      where: { id: espacioId, empresaId },
    })
    return encontrado ? mapearEspacio(encontrado) : undefined
  }

  async obtenerEspacioGlobal(
    espacioId: string,
  ): Promise<{ id: string; empresaId: string; sucursalId: string } | undefined> {
    const encontrado = await prisma.espacio.findUnique({
      where: { id: espacioId },
      select: { id: true, empresaId: true, sucursalId: true },
    })
    return encontrado ?? undefined
  }

  async verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean> {
    const existe = await prisma.sucursal.findFirst({
      where: { id: sucursalId, empresaId },
      select: { id: true },
    })
    return Boolean(existe)
  }

  async obtenerSucursalGlobal(
    sucursalId: string,
  ): Promise<{ id: string; empresaId: string } | undefined> {
    const encontrada = await prisma.sucursal.findUnique({
      where: { id: sucursalId },
      select: { id: true, empresaId: true },
    })
    return encontrada ?? undefined
  }

  async encontrarTarifa(
    empresaId: string,
    sucursalId: string,
    tipoVehiculo: TipoVehiculo,
  ): Promise<Tarifa | undefined> {
    const encontrada = await prisma.tarifa.findFirst({
      where: { empresaId, sucursalId, tipoVehiculo, activo: true },
      orderBy: { createdAt: 'desc' },
    })
    return encontrada ? mapearTarifa(encontrada) : undefined
  }
}

function mapearEstancia(e: {
  id: string
  empresaId: string
  sucursalId: string
  espacioId: string
  placa: string
  tipoVehiculo: string
  entradaAt: Date
  salidaAt: Date | null
  operadorEntradaId: string
  operadorSalidaId: string | null
  estado: string
  createdAt: Date
  updatedAt: Date
}): Estancia {
  return {
    id: e.id,
    empresaId: e.empresaId,
    sucursalId: e.sucursalId,
    espacioId: e.espacioId,
    placa: e.placa,
    tipoVehiculo: e.tipoVehiculo as Estancia['tipoVehiculo'],
    entradaAt: e.entradaAt.toISOString(),
    salidaAt: e.salidaAt?.toISOString(),
    operadorEntradaId: e.operadorEntradaId,
    operadorSalidaId: e.operadorSalidaId ?? undefined,
    estado: e.estado as Estancia['estado'],
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }
}

function mapearEspacio(p: {
  id: string
  empresaId: string
  sucursalId: string
  zonaId: string
  codigo: string
  tipoVehiculo: string
  estado: string
  createdAt: Date
  updatedAt: Date
}): Espacio {
  return {
    id: p.id,
    empresaId: p.empresaId,
    sucursalId: p.sucursalId,
    zonaId: p.zonaId,
    codigo: p.codigo,
    tipoVehiculo: p.tipoVehiculo as Espacio['tipoVehiculo'],
    estado: p.estado as Espacio['estado'],
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }
}

function mapearTarifa(t: {
  id: string
  empresaId: string
  sucursalId: string
  nombre: string
  tipoVehiculo: string
  tipoCalculo: string
  monto: { toNumber: () => number }
  toleranciaMinutos: number
  activo: boolean
  createdAt: Date
  updatedAt: Date
}): Tarifa {
  return {
    id: t.id,
    empresaId: t.empresaId,
    sucursalId: t.sucursalId,
    nombre: t.nombre,
    tipoVehiculo: t.tipoVehiculo as Tarifa['tipoVehiculo'],
    tipoCalculo: t.tipoCalculo as Tarifa['tipoCalculo'],
    monto: t.monto.toNumber(),
    toleranciaMinutos: t.toleranciaMinutos,
    activo: t.activo,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }
}