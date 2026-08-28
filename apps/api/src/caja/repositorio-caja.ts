import type { Prisma } from '@prisma/client'
import { prisma } from '../lib/db'
import type {
  EstadoPago,
  FiltrosPagos,
  FiltrosTurnos,
  MetodoPago,
  Pago,
  ResultadoPaginado,
  ResumenCierre,
  Turno,
} from '../domain/pago'

interface EstanciaCaja {
  id: string
  empresaId: string
  sucursalId: string
  estado: string
}

export type ResultadoCrearPago =
  | { tipo: 'CREADO'; pago: Pago }
  | { tipo: 'DUPLICADO' }
  | { tipo: 'SIN_TURNO' }

export interface RepositorioCaja {
  verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean>
  obtenerSucursalGlobal(sucursalId: string): Promise<{ id: string; empresaId: string } | undefined>
  obtenerEstancia(empresaId: string, estanciaId: string): Promise<EstanciaCaja | undefined>
  obtenerEstanciaGlobal(estanciaId: string): Promise<{ id: string; empresaId: string } | undefined>
  abrirTurno(
    empresaId: string,
    sucursalId: string,
    operadorId: string,
    cajaInicial: number,
  ): Promise<Turno | undefined>
  obtenerTurnoActual(
    empresaId: string,
    operadorId: string,
    sucursalId?: string,
  ): Promise<Turno | undefined>
  obtenerTurno(empresaId: string, turnoId: string): Promise<Turno | undefined>
  obtenerTurnoGlobal(turnoId: string): Promise<{ id: string; empresaId: string } | undefined>
  listarTurnos(empresaId: string, filtros: FiltrosTurnos): Promise<ResultadoPaginado<Turno>>
  cerrarTurno(
    empresaId: string,
    turnoId: string,
    efectivoReal: number,
  ): Promise<ResumenCierre | undefined>
  crearPago(
    empresaId: string,
    sucursalId: string,
    operadorId: string,
    estanciaId: string,
    monto: number,
    metodo: MetodoPago,
  ): Promise<ResultadoCrearPago>
  listarPagos(empresaId: string, filtros: FiltrosPagos): Promise<ResultadoPaginado<Pago>>
  obtenerPago(empresaId: string, pagoId: string): Promise<Pago | undefined>
  obtenerPagoGlobal(pagoId: string): Promise<{ id: string; empresaId: string } | undefined>
  anularPago(empresaId: string, pagoId: string): Promise<Pago | undefined>
  resumenTurno(empresaId: string, turnoId: string): Promise<ResumenCierre | undefined>
}

const incluirPago = { estancia: { select: { sucursalId: true, placa: true } } } as const
const incluirTurno = { operador: { select: { nombre: true, apellido: true } } } as const

export class RepositorioCajaPrisma implements RepositorioCaja {
  async verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean> {
    return Boolean(await prisma.sucursal.findFirst({ where: { id: sucursalId, empresaId }, select: { id: true } }))
  }

  async obtenerSucursalGlobal(sucursalId: string) {
    return (await prisma.sucursal.findUnique({
      where: { id: sucursalId },
      select: { id: true, empresaId: true },
    })) ?? undefined
  }

  async obtenerEstancia(empresaId: string, estanciaId: string): Promise<EstanciaCaja | undefined> {
    return (await prisma.estancia.findFirst({
      where: { id: estanciaId, empresaId },
      select: { id: true, empresaId: true, sucursalId: true, estado: true },
    })) ?? undefined
  }

  async obtenerEstanciaGlobal(estanciaId: string) {
    return (await prisma.estancia.findUnique({
      where: { id: estanciaId },
      select: { id: true, empresaId: true },
    })) ?? undefined
  }

  async abrirTurno(empresaId: string, sucursalId: string, operadorId: string, cajaInicial: number) {
    return prisma.$transaction(async (tx) => {
      const abierto = await tx.turno.findFirst({
        where: { empresaId, operadorId, estado: 'ABIERTO' },
        select: { id: true },
      })
      if (abierto) return undefined
      const turno = await tx.turno.create({
        data: { empresaId, sucursalId, operadorId, cajaInicial, efectivoEsperado: cajaInicial },
        include: incluirTurno,
      })
      return mapearTurno(turno)
    }, { isolationLevel: 'Serializable' })
  }

  async obtenerTurnoActual(empresaId: string, operadorId: string, sucursalId?: string) {
    const turno = await prisma.turno.findFirst({
      where: { empresaId, operadorId, sucursalId, estado: 'ABIERTO' },
      orderBy: { inicioAt: 'desc' },
      include: incluirTurno,
    })
    return turno ? mapearTurno(turno) : undefined
  }

  async obtenerTurno(empresaId: string, turnoId: string) {
    const turno = await prisma.turno.findFirst({
      where: { id: turnoId, empresaId },
      include: incluirTurno,
    })
    return turno ? mapearTurno(turno) : undefined
  }

  async obtenerTurnoGlobal(turnoId: string) {
    return (await prisma.turno.findUnique({
      where: { id: turnoId },
      select: { id: true, empresaId: true },
    })) ?? undefined
  }

  async listarTurnos(empresaId: string, filtros: FiltrosTurnos) {
    const page = filtros.page ?? 1
    const limite = filtros.limite ?? 20
    const where: Prisma.TurnoWhereInput = {
      empresaId,
      sucursalId: filtros.sucursalId,
      operadorId: filtros.operadorId,
      estado: filtros.estado,
    }
    if (filtros.desde || filtros.hasta) {
      where.inicioAt = {
        gte: filtros.desde ? new Date(filtros.desde) : undefined,
        lte: filtros.hasta ? new Date(filtros.hasta) : undefined,
      }
    }
    const [items, total] = await Promise.all([
      prisma.turno.findMany({
        where,
        include: incluirTurno,
        orderBy: { inicioAt: 'desc' },
        skip: (page - 1) * limite,
        take: limite,
      }),
      prisma.turno.count({ where }),
    ])
    return { items: items.map(mapearTurno), total, page, limite }
  }

  async cerrarTurno(empresaId: string, turnoId: string, efectivoReal: number) {
    return prisma.$transaction(async (tx) => {
      const turno = await tx.turno.findFirst({
        where: { id: turnoId, empresaId, estado: 'ABIERTO' },
        include: incluirTurno,
      })
      if (!turno) return undefined
      const cierre = new Date()
      const pagos = await tx.pago.findMany({
        where: {
          empresaId,
          operadorId: turno.operadorId,
          estado: 'PAGADO',
          createdAt: { gte: turno.inicioAt, lte: cierre },
          estancia: { sucursalId: turno.sucursalId },
        },
        select: { monto: true, metodo: true },
      })
      const totales = calcularTotales(pagos.map((p) => ({ monto: p.monto.toNumber(), metodo: p.metodo })))
      const efectivoEsperado = turno.cajaInicial.toNumber() + totales.efectivo
      const diferencia = efectivoReal - efectivoEsperado
      const actualizado = await tx.turno.update({
        where: { id: turno.id },
        data: {
          finAt: cierre,
          estado: 'CERRADO',
          efectivo: totales.efectivo,
          tarjetas: totales.tarjetas,
          pagosDigitales: totales.pagosDigitales,
          totalRecaudado: totales.totalRecaudado,
          efectivoEsperado,
          efectivoReal,
          diferencia,
        },
        include: incluirTurno,
      })
      return crearResumen(mapearTurno(actualizado), pagos.length)
    }, { isolationLevel: 'Serializable' })
  }

  async crearPago(
    empresaId: string,
    sucursalId: string,
    operadorId: string,
    estanciaId: string,
    monto: number,
    metodo: MetodoPago,
  ): Promise<ResultadoCrearPago> {
    return prisma.$transaction(async (tx) => {
      const turno = await tx.turno.findFirst({
        where: { empresaId, sucursalId, operadorId, estado: 'ABIERTO' },
        select: { id: true },
      })
      if (!turno) return { tipo: 'SIN_TURNO' }
      const vigente = await tx.pago.findFirst({
        where: { empresaId, estanciaId, estado: 'PAGADO' },
        select: { id: true },
      })
      if (vigente) return { tipo: 'DUPLICADO' }
      const pago = await tx.pago.create({
        data: { empresaId, estanciaId, monto, metodo, operadorId },
        include: incluirPago,
      })
      return { tipo: 'CREADO', pago: mapearPago(pago) }
    }, { isolationLevel: 'Serializable' })
  }

  async listarPagos(empresaId: string, filtros: FiltrosPagos) {
    const page = filtros.page ?? 1
    const limite = filtros.limite ?? 20
    const where: Prisma.PagoWhereInput = {
      empresaId,
      metodo: filtros.metodo,
      estado: filtros.estado,
      estancia: filtros.sucursalId ? { sucursalId: filtros.sucursalId } : undefined,
    }
    if (filtros.desde || filtros.hasta) {
      where.createdAt = {
        gte: filtros.desde ? new Date(filtros.desde) : undefined,
        lte: filtros.hasta ? new Date(filtros.hasta) : undefined,
      }
    }
    const [items, total] = await Promise.all([
      prisma.pago.findMany({
        where,
        include: incluirPago,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limite,
        take: limite,
      }),
      prisma.pago.count({ where }),
    ])
    return { items: items.map(mapearPago), total, page, limite }
  }

  async obtenerPago(empresaId: string, pagoId: string) {
    const pago = await prisma.pago.findFirst({
      where: { id: pagoId, empresaId },
      include: incluirPago,
    })
    return pago ? mapearPago(pago) : undefined
  }

  async obtenerPagoGlobal(pagoId: string) {
    return (await prisma.pago.findUnique({
      where: { id: pagoId },
      select: { id: true, empresaId: true },
    })) ?? undefined
  }

  async anularPago(empresaId: string, pagoId: string) {
    return prisma.$transaction(async (tx) => {
      const existente = await tx.pago.findFirst({ where: { id: pagoId, empresaId } })
      if (!existente) return undefined
      const pago = existente.estado === 'PAGADO'
        ? await tx.pago.update({ where: { id: pagoId }, data: { estado: 'ANULADO' }, include: incluirPago })
        : await tx.pago.findUnique({ where: { id: pagoId }, include: incluirPago })
      return pago ? mapearPago(pago) : undefined
    })
  }

  async resumenTurno(empresaId: string, turnoId: string) {
    const turno = await prisma.turno.findFirst({
      where: { id: turnoId, empresaId },
      include: incluirTurno,
    })
    if (!turno) return undefined
    if (turno.estado === 'CERRADO') {
      const cantidadPagos = await prisma.pago.count({
        where: {
          empresaId,
          operadorId: turno.operadorId,
          estado: 'PAGADO',
          createdAt: { gte: turno.inicioAt, lte: turno.finAt ?? undefined },
          estancia: { sucursalId: turno.sucursalId },
        },
      })
      return crearResumen(mapearTurno(turno), cantidadPagos)
    }
    const pagos = await prisma.pago.findMany({
      where: {
        empresaId,
        operadorId: turno.operadorId,
        estado: 'PAGADO',
        createdAt: { gte: turno.inicioAt },
        estancia: { sucursalId: turno.sucursalId },
      },
      select: { monto: true, metodo: true },
    })
    const totales = calcularTotales(pagos.map((p) => ({ monto: p.monto.toNumber(), metodo: p.metodo })))
    const actual = mapearTurno(turno)
    actual.efectivo = totales.efectivo
    actual.tarjetas = totales.tarjetas
    actual.pagosDigitales = totales.pagosDigitales
    actual.totalRecaudado = totales.totalRecaudado
    actual.efectivoEsperado = actual.cajaInicial + totales.efectivo
    return crearResumen(actual, pagos.length)
  }
}

function calcularTotales(pagos: { monto: number; metodo: MetodoPago }[]) {
  let efectivo = 0
  let tarjetas = 0
  let pagosDigitales = 0
  for (const pago of pagos) {
    if (pago.metodo === 'EFECTIVO') efectivo += pago.monto
    else if (pago.metodo === 'TARJETA') tarjetas += pago.monto
    else pagosDigitales += pago.monto
  }
  return { efectivo, tarjetas, pagosDigitales, totalRecaudado: efectivo + tarjetas + pagosDigitales }
}

function crearResumen(turno: Turno, cantidadPagos: number): ResumenCierre {
  return {
    turno,
    efectivo: turno.efectivo,
    tarjetas: turno.tarjetas,
    pagosDigitales: turno.pagosDigitales,
    totalRecaudado: turno.totalRecaudado,
    efectivoEsperado: turno.efectivoEsperado,
    efectivoReal: turno.efectivoReal,
    diferencia: turno.diferencia,
    cantidadPagos,
  }
}

function mapearPago(p: {
  id: string
  empresaId: string
  estanciaId: string
  monto: { toNumber: () => number }
  metodo: string
  estado: string
  operadorId: string
  createdAt: Date
  estancia: { sucursalId: string; placa: string }
}): Pago {
  return {
    id: p.id,
    empresaId: p.empresaId,
    estanciaId: p.estanciaId,
    sucursalId: p.estancia.sucursalId,
    placa: p.estancia.placa,
    monto: p.monto.toNumber(),
    metodo: p.metodo as MetodoPago,
    estado: p.estado as EstadoPago,
    operadorId: p.operadorId,
    createdAt: p.createdAt.toISOString(),
  }
}

function mapearTurno(t: {
  id: string
  empresaId: string
  sucursalId: string
  operadorId: string
  inicioAt: Date
  finAt: Date | null
  cajaInicial: { toNumber: () => number }
  efectivo: { toNumber: () => number }
  pagosDigitales: { toNumber: () => number }
  tarjetas: { toNumber: () => number }
  totalRecaudado: { toNumber: () => number }
  efectivoEsperado: { toNumber: () => number }
  efectivoReal: { toNumber: () => number }
  diferencia: { toNumber: () => number }
  estado: string
  createdAt: Date
  updatedAt: Date
  operador: { nombre: string; apellido: string }
}): Turno {
  return {
    id: t.id,
    empresaId: t.empresaId,
    sucursalId: t.sucursalId,
    operadorId: t.operadorId,
    operadorNombre: `${t.operador.nombre} ${t.operador.apellido}`,
    inicioAt: t.inicioAt.toISOString(),
    finAt: t.finAt?.toISOString(),
    cajaInicial: t.cajaInicial.toNumber(),
    efectivo: t.efectivo.toNumber(),
    pagosDigitales: t.pagosDigitales.toNumber(),
    tarjetas: t.tarjetas.toNumber(),
    totalRecaudado: t.totalRecaudado.toNumber(),
    efectivoEsperado: t.efectivoEsperado.toNumber(),
    efectivoReal: t.efectivoReal.toNumber(),
    diferencia: t.diferencia.toNumber(),
    estado: t.estado as Turno['estado'],
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }
}
