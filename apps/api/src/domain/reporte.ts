export interface FiltrosReporte {
  sucursalId?: string
  desde: Date
  hasta: Date
}

export type MetodoPagoReporte = 'EFECTIVO' | 'TARJETA' | 'YAPE' | 'PLIN' | 'OTRO'
export type TipoVehiculoReporte = 'AUTOMOVIL' | 'MOTO' | 'CAMIONETA' | 'OTRO'

export interface ReporteIngresos {
  resumen: { ingresos: number; totalPagos: number; ticketPromedio: number; anulados: number }
  serieDiaria: { fecha: string; ingresos: number; pagos: number }[]
  porMetodo: { metodo: MetodoPagoReporte; total: number; cantidad: number }[]
  porSucursal: { sucursalId: string; nombre: string; total: number; cantidad: number }[]
}

export interface ResumenOcupacion {
  capacidad: number
  total: number
  disponibles: number
  ocupados: number
  reservados: number
  fueraServicio: number
  porcentajeOcupacion: number
}

export interface ReporteOcupacion {
  resumen: ResumenOcupacion
  porSucursal: (ResumenOcupacion & { sucursalId: string; nombre: string })[]
  porZona: (ResumenOcupacion & { zonaId: string; sucursalId: string; nombre: string })[]
  entradasPorDia: { fecha: string; entradas: number }[]
}

export interface ReporteVehiculos {
  resumen: { totalEntradas: number; activas: number; cerradas: number }
  porTipo: { tipo: TipoVehiculoReporte; total: number }[]
  porSucursal: { sucursalId: string; nombre: string; total: number }[]
  serieDiaria: { fecha: string; entradas: number }[]
}

export type RangoPermanencia = '0-30' | '31-60' | '61-120' | '121-240' | '240+'

export interface ReportePermanencia {
  promedioMinutos: number
  medianaMinutos: number
  maximaMinutos: number
  totalCerradas: number
  porRango: { rango: RangoPermanencia; cantidad: number }[]
  porTipo: { tipo: TipoVehiculoReporte; promedioMinutos: number; cantidad: number }[]
}
