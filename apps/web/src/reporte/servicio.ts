import { peticion } from '../lib/api'
import type { MetodoPago } from '../caja/servicio'
import type { TipoVehiculo } from '../sucursal/servicio'

export interface FiltrosReporte { sucursalId?: string; desde?: string; hasta?: string }
export interface FiltrosAplicados { sucursalId?: string; desde: string; hasta: string }
export interface ReporteIngresos {
  resumen: { ingresos: number; totalPagos: number; ticketPromedio: number; anulados: number }
  serieDiaria: { fecha: string; ingresos: number; pagos: number }[]
  porMetodo: { metodo: MetodoPago; total: number; cantidad: number }[]
  porSucursal: { sucursalId: string; nombre: string; total: number; cantidad: number }[]
}
export interface ResumenOcupacion {
  capacidad: number; total: number; disponibles: number; ocupados: number
  reservados: number; fueraServicio: number; porcentajeOcupacion: number
}
export interface ReporteOcupacion {
  resumen: ResumenOcupacion
  porSucursal: (ResumenOcupacion & { sucursalId: string; nombre: string })[]
  porZona: (ResumenOcupacion & { zonaId: string; sucursalId: string; nombre: string })[]
  entradasPorDia: { fecha: string; entradas: number }[]
}
export interface ReporteVehiculos {
  resumen: { totalEntradas: number; activas: number; cerradas: number }
  porTipo: { tipo: TipoVehiculo; total: number }[]
  porSucursal: { sucursalId: string; nombre: string; total: number }[]
  serieDiaria: { fecha: string; entradas: number }[]
}
export type RangoPermanencia = '0-30' | '31-60' | '61-120' | '121-240' | '240+'
export interface ReportePermanencia {
  promedioMinutos: number; medianaMinutos: number; maximaMinutos: number; totalCerradas: number
  porRango: { rango: RangoPermanencia; cantidad: number }[]
  porTipo: { tipo: TipoVehiculo; promedioMinutos: number; cantidad: number }[]
}
export interface RespuestaReporte<T> { reporte: T; filtros: FiltrosAplicados }

function parametros(filtros: FiltrosReporte) {
  const query = new URLSearchParams()
  Object.entries(filtros).forEach(([clave, valor]) => { if (valor) query.set(clave, valor) })
  return query.toString()
}
function obtener<T>(ruta: string, filtros: FiltrosReporte, token: string) {
  return peticion<RespuestaReporte<T>>(`/api/reportes/${ruta}?${parametros(filtros)}`, { token })
}

export const servicioReporte = {
  ingresos: (filtros: FiltrosReporte, token: string) => obtener<ReporteIngresos>('ingresos', filtros, token),
  ocupacion: (filtros: FiltrosReporte, token: string) => obtener<ReporteOcupacion>('ocupacion', filtros, token),
  vehiculos: (filtros: FiltrosReporte, token: string) => obtener<ReporteVehiculos>('vehiculos', filtros, token),
  permanencia: (filtros: FiltrosReporte, token: string) => obtener<ReportePermanencia>('permanencia', filtros, token),
}
