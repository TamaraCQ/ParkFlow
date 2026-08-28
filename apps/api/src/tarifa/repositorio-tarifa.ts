import { prisma } from '../lib/db'
import type { Tarifa, DatosNuevaTarifa, TipoCalculoTarifa } from '../domain/tarifa'
import type { TipoVehiculo } from '../domain/sucursal'

export interface RepositorioTarifa {
  listarTarifas(empresaId: string, sucursalId: string): Promise<Tarifa[]>
  obtenerTarifa(empresaId: string, tarifaId: string): Promise<Tarifa | undefined>
  obtenerTarifaGlobal(
    tarifaId: string,
  ): Promise<{ id: string; empresaId: string; sucursalId: string } | undefined>
  crearTarifa(
    empresaId: string,
    sucursalId: string,
    datos: DatosNuevaTarifa,
  ): Promise<Tarifa>
  actualizarTarifa(
    empresaId: string,
    tarifaId: string,
    datos: Partial<DatosNuevaTarifa>,
  ): Promise<Tarifa | undefined>
  desactivarTarifa(empresaId: string, tarifaId: string): Promise<Tarifa | undefined>
  verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean>
  obtenerSucursalGlobal(
    sucursalId: string,
  ): Promise<{ id: string; empresaId: string } | undefined>
  encontrarActivaPorClave(
    empresaId: string,
    sucursalId: string,
    tipoVehiculo: TipoVehiculo,
    tipoCalculo: TipoCalculoTarifa,
    excluirTarifaId?: string,
  ): Promise<Tarifa | undefined>
  encontrarActivaPorNombre(
    empresaId: string,
    sucursalId: string,
    nombre: string,
    excluirTarifaId?: string,
  ): Promise<Tarifa | undefined>
}

export class RepositorioTarifaPrisma implements RepositorioTarifa {
  async listarTarifas(empresaId: string, sucursalId: string): Promise<Tarifa[]> {
    const tarifas = await prisma.tarifa.findMany({
      where: { empresaId, sucursalId },
      orderBy: { createdAt: 'asc' },
    })
    return tarifas.map(mapearTarifa)
  }

  async obtenerTarifa(empresaId: string, tarifaId: string): Promise<Tarifa | undefined> {
    const encontrada = await prisma.tarifa.findFirst({
      where: { id: tarifaId, empresaId },
    })
    return encontrada ? mapearTarifa(encontrada) : undefined
  }

  async obtenerTarifaGlobal(
    tarifaId: string,
  ): Promise<{ id: string; empresaId: string; sucursalId: string } | undefined> {
    const encontrada = await prisma.tarifa.findUnique({
      where: { id: tarifaId },
      select: { id: true, empresaId: true, sucursalId: true },
    })
    return encontrada ?? undefined
  }

  async crearTarifa(
    empresaId: string,
    sucursalId: string,
    datos: DatosNuevaTarifa,
  ): Promise<Tarifa> {
    const creada = await prisma.tarifa.create({
      data: {
        empresaId,
        sucursalId,
        nombre: datos.nombre,
        tipoVehiculo: datos.tipoVehiculo,
        tipoCalculo: datos.tipoCalculo,
        monto: datos.monto,
        toleranciaMinutos: datos.toleranciaMinutos ?? 0,
      },
    })
    return mapearTarifa(creada)
  }

  async actualizarTarifa(
    empresaId: string,
    tarifaId: string,
    datos: Partial<DatosNuevaTarifa>,
  ): Promise<Tarifa | undefined> {
    const actualizada = await prisma.tarifa.updateMany({
      where: { id: tarifaId, empresaId },
      data: {
        nombre: datos.nombre,
        tipoVehiculo: datos.tipoVehiculo,
        tipoCalculo: datos.tipoCalculo,
        monto: datos.monto,
        toleranciaMinutos: datos.toleranciaMinutos,
      },
    })
    if (actualizada.count === 0) return undefined
    return this.obtenerTarifa(empresaId, tarifaId)
  }

  async desactivarTarifa(empresaId: string, tarifaId: string): Promise<Tarifa | undefined> {
    const desactivada = await prisma.tarifa.updateMany({
      where: { id: tarifaId, empresaId },
      data: { activo: false },
    })
    if (desactivada.count === 0) return undefined
    return this.obtenerTarifa(empresaId, tarifaId)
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

  async encontrarActivaPorClave(
    empresaId: string,
    sucursalId: string,
    tipoVehiculo: TipoVehiculo,
    tipoCalculo: TipoCalculoTarifa,
    excluirTarifaId?: string,
  ): Promise<Tarifa | undefined> {
    const encontrada = await prisma.tarifa.findFirst({
      where: {
        empresaId,
        sucursalId,
        tipoVehiculo,
        tipoCalculo,
        activo: true,
        NOT: excluirTarifaId ? { id: excluirTarifaId } : undefined,
      },
    })
    return encontrada ? mapearTarifa(encontrada) : undefined
  }

  async encontrarActivaPorNombre(
    empresaId: string,
    sucursalId: string,
    nombre: string,
    excluirTarifaId?: string,
  ): Promise<Tarifa | undefined> {
    const encontrada = await prisma.tarifa.findFirst({
      where: {
        empresaId,
        sucursalId,
        nombre,
        activo: true,
        NOT: excluirTarifaId ? { id: excluirTarifaId } : undefined,
      },
    })
    return encontrada ? mapearTarifa(encontrada) : undefined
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
