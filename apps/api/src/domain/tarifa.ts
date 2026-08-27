import type { TipoVehiculo } from './sucursal'

export type TipoCalculoTarifa =
  | 'POR_MINUTO'
  | 'POR_HORA'
  | 'POR_HORA_INICIADA'
  | 'POR_BLOQUES'
  | 'TARIFA_PLANA'

export interface Tarifa {
  id: string
  empresaId: string
  sucursalId: string
  nombre: string
  tipoVehiculo: TipoVehiculo
  tipoCalculo: TipoCalculoTarifa
  monto: number
  toleranciaMinutos: number
  activo: boolean
  createdAt: string
  updatedAt: string
}

export interface DatosNuevaTarifa {
  nombre: string
  tipoVehiculo: TipoVehiculo
  tipoCalculo: TipoCalculoTarifa
  monto: number
  toleranciaMinutos?: number
}

export const TIPOS_CALCULO_TARIFA: TipoCalculoTarifa[] = [
  'POR_MINUTO',
  'POR_HORA',
  'POR_HORA_INICIADA',
  'POR_BLOQUES',
  'TARIFA_PLANA',
]
