import { prisma } from '../lib/db'
import type {
  FiltrosReporte,
  MetodoPagoReporte,
  RangoPermanencia,
  ReporteIngresos,
  ReporteOcupacion,
  ReportePermanencia,
  ReporteVehiculos,
  ResumenOcupacion,
  TipoVehiculoReporte,
} from '../domain/reporte'

export interface RepositorioReporte {
  verificarSucursal(empresaId: string, sucursalId: string): Promise<boolean>
  obtenerSucursalGlobal(sucursalId: string): Promise<{ id: string; empresaId: string } | undefined>
  obtenerIngresos(empresaId: string, filtros: FiltrosReporte): Promise<ReporteIngresos>
  obtenerOcupacion(empresaId: string, filtros: FiltrosReporte): Promise<ReporteOcupacion>
  obtenerVehiculos(empresaId: string, filtros: FiltrosReporte): Promise<ReporteVehiculos>
  obtenerPermanencia(empresaId: string, filtros: FiltrosReporte): Promise<ReportePermanencia>
}

const metodos: MetodoPagoReporte[] = ['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN', 'OTRO']
const tipos: TipoVehiculoReporte[] = ['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']
const rangos: RangoPermanencia[] = ['0-30', '31-60', '61-120', '121-240', '240+']
const redondear = (valor: number) => Math.round(valor * 100) / 100
const fechaDia = (fecha: Date) => fecha.toISOString().slice(0, 10)

function serieDias(desde: Date, hasta: Date) {
  const dias: string[] = []
  for (const fecha = new Date(desde); fecha <= hasta; fecha.setUTCDate(fecha.getUTCDate() + 1)) {
    dias.push(fechaDia(fecha))
  }
  return dias
}

function resumenOcupacion(
  espacios: { estado: string }[],
  capacidad: number,
): ResumenOcupacion {
  const disponibles = espacios.filter((e) => e.estado === 'DISPONIBLE').length
  const ocupados = espacios.filter((e) => e.estado === 'OCUPADO').length
  const reservados = espacios.filter((e) => e.estado === 'RESERVADO').length
  const fueraServicio = espacios.filter((e) => e.estado === 'FUERA_DE_SERVICIO').length
  const total = espacios.length
  return {
    capacidad,
    total,
    disponibles,
    ocupados,
    reservados,
    fueraServicio,
    porcentajeOcupacion: total ? redondear((ocupados / total) * 100) : 0,
  }
}

export class RepositorioReportePrisma implements RepositorioReporte {
  async verificarSucursal(empresaId: string, sucursalId: string) {
    return Boolean(await prisma.sucursal.findFirst({
      where: { id: sucursalId, empresaId },
      select: { id: true },
    }))
  }

  async obtenerSucursalGlobal(sucursalId: string) {
    return (await prisma.sucursal.findUnique({
      where: { id: sucursalId },
      select: { id: true, empresaId: true },
    })) ?? undefined
  }

  async obtenerIngresos(empresaId: string, filtros: FiltrosReporte): Promise<ReporteIngresos> {
    const pagos = await prisma.pago.findMany({
      where: {
        empresaId,
        createdAt: { gte: filtros.desde, lte: filtros.hasta },
        estancia: filtros.sucursalId ? { sucursalId: filtros.sucursalId } : undefined,
        estado: { in: ['PAGADO', 'ANULADO'] },
      },
      select: {
        monto: true,
        metodo: true,
        estado: true,
        createdAt: true,
        estancia: { select: { sucursalId: true, sucursal: { select: { nombre: true } } } },
      },
    })
    const pagados = pagos.filter((p) => p.estado === 'PAGADO')
    const ingresos = redondear(pagados.reduce((total, pago) => total + pago.monto.toNumber(), 0))
    const serieDiaria = serieDias(filtros.desde, filtros.hasta).map((fecha) => {
      const items = pagados.filter((p) => fechaDia(p.createdAt) === fecha)
      return { fecha, ingresos: redondear(items.reduce((s, p) => s + p.monto.toNumber(), 0)), pagos: items.length }
    })
    const porMetodo = metodos.map((metodo) => {
      const items = pagados.filter((p) => p.metodo === metodo)
      return { metodo, total: redondear(items.reduce((s, p) => s + p.monto.toNumber(), 0)), cantidad: items.length }
    }).filter((item) => item.cantidad > 0)
    const sucursales = new Map<string, { nombre: string; total: number; cantidad: number }>()
    for (const pago of pagados) {
      const actual = sucursales.get(pago.estancia.sucursalId) ?? {
        nombre: pago.estancia.sucursal.nombre, total: 0, cantidad: 0,
      }
      actual.total += pago.monto.toNumber()
      actual.cantidad++
      sucursales.set(pago.estancia.sucursalId, actual)
    }
    return {
      resumen: {
        ingresos,
        totalPagos: pagados.length,
        ticketPromedio: pagados.length ? redondear(ingresos / pagados.length) : 0,
        anulados: pagos.length - pagados.length,
      },
      serieDiaria,
      porMetodo,
      porSucursal: [...sucursales].map(([sucursalId, item]) => ({
        sucursalId, nombre: item.nombre, total: redondear(item.total), cantidad: item.cantidad,
      })),
    }
  }

  async obtenerOcupacion(empresaId: string, filtros: FiltrosReporte): Promise<ReporteOcupacion> {
    const [sucursales, zonas, espacios, entradas] = await Promise.all([
      prisma.sucursal.findMany({
        where: { empresaId, id: filtros.sucursalId },
        select: { id: true, nombre: true, capacidad: true },
      }),
      prisma.zona.findMany({
        where: { empresaId, sucursalId: filtros.sucursalId },
        select: { id: true, sucursalId: true, nombre: true },
      }),
      prisma.espacio.findMany({
        where: { empresaId, sucursalId: filtros.sucursalId },
        select: { sucursalId: true, zonaId: true, estado: true },
      }),
      prisma.estancia.findMany({
        where: { empresaId, sucursalId: filtros.sucursalId, entradaAt: { gte: filtros.desde, lte: filtros.hasta } },
        select: { entradaAt: true },
      }),
    ])
    return {
      resumen: resumenOcupacion(espacios, sucursales.reduce((s, item) => s + item.capacidad, 0)),
      porSucursal: sucursales.map((sucursal) => ({
        sucursalId: sucursal.id,
        nombre: sucursal.nombre,
        ...resumenOcupacion(espacios.filter((e) => e.sucursalId === sucursal.id), sucursal.capacidad),
      })),
      porZona: zonas.map((zona) => {
        const items = espacios.filter((e) => e.zonaId === zona.id)
        return { zonaId: zona.id, sucursalId: zona.sucursalId, nombre: zona.nombre, ...resumenOcupacion(items, items.length) }
      }),
      entradasPorDia: serieDias(filtros.desde, filtros.hasta).map((fecha) => ({
        fecha, entradas: entradas.filter((e) => fechaDia(e.entradaAt) === fecha).length,
      })),
    }
  }

  async obtenerVehiculos(empresaId: string, filtros: FiltrosReporte): Promise<ReporteVehiculos> {
    const estancias = await prisma.estancia.findMany({
      where: { empresaId, sucursalId: filtros.sucursalId, entradaAt: { gte: filtros.desde, lte: filtros.hasta } },
      select: { tipoVehiculo: true, estado: true, entradaAt: true, sucursalId: true, sucursal: { select: { nombre: true } } },
    })
    const sucursales = new Map<string, { nombre: string; total: number }>()
    for (const estancia of estancias) {
      const actual = sucursales.get(estancia.sucursalId) ?? { nombre: estancia.sucursal.nombre, total: 0 }
      actual.total++
      sucursales.set(estancia.sucursalId, actual)
    }
    return {
      resumen: {
        totalEntradas: estancias.length,
        activas: estancias.filter((e) => e.estado === 'ACTIVA').length,
        cerradas: estancias.filter((e) => e.estado === 'CERRADA').length,
      },
      porTipo: tipos.map((tipo) => ({ tipo, total: estancias.filter((e) => e.tipoVehiculo === tipo).length })).filter((i) => i.total > 0),
      porSucursal: [...sucursales].map(([sucursalId, item]) => ({ sucursalId, ...item })),
      serieDiaria: serieDias(filtros.desde, filtros.hasta).map((fecha) => ({
        fecha, entradas: estancias.filter((e) => fechaDia(e.entradaAt) === fecha).length,
      })),
    }
  }

  async obtenerPermanencia(empresaId: string, filtros: FiltrosReporte): Promise<ReportePermanencia> {
    const estancias = await prisma.estancia.findMany({
      where: {
        empresaId,
        sucursalId: filtros.sucursalId,
        estado: 'CERRADA',
        salidaAt: { not: null },
        entradaAt: { gte: filtros.desde, lte: filtros.hasta },
      },
      select: { entradaAt: true, salidaAt: true, tipoVehiculo: true },
    })
    const items = estancias.map((e) => ({
      tipo: e.tipoVehiculo as TipoVehiculoReporte,
      minutos: Math.max(0, (e.salidaAt!.getTime() - e.entradaAt.getTime()) / 60_000),
    }))
    const duraciones = items.map((i) => i.minutos).sort((a, b) => a - b)
    const mitad = Math.floor(duraciones.length / 2)
    const mediana = duraciones.length % 2
      ? duraciones[mitad]
      : duraciones.length ? (duraciones[mitad - 1] + duraciones[mitad]) / 2 : 0
    const rangoDe = (minutos: number): RangoPermanencia => {
      if (minutos <= 30) return '0-30'
      if (minutos <= 60) return '31-60'
      if (minutos <= 120) return '61-120'
      if (minutos <= 240) return '121-240'
      return '240+'
    }
    return {
      promedioMinutos: items.length ? redondear(items.reduce((s, i) => s + i.minutos, 0) / items.length) : 0,
      medianaMinutos: redondear(mediana),
      maximaMinutos: redondear(duraciones.at(-1) ?? 0),
      totalCerradas: items.length,
      porRango: rangos.map((rango) => ({ rango, cantidad: items.filter((i) => rangoDe(i.minutos) === rango).length })),
      porTipo: tipos.map((tipo) => {
        const valores = items.filter((i) => i.tipo === tipo)
        return {
          tipo,
          promedioMinutos: valores.length ? redondear(valores.reduce((s, i) => s + i.minutos, 0) / valores.length) : 0,
          cantidad: valores.length,
        }
      }).filter((item) => item.cantidad > 0),
    }
  }
}
