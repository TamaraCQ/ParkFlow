import type { TipoVehiculo } from './sucursal'

export type EstadoEstancia = 'ACTIVA' | 'CERRADA'

export interface Estancia {
  id: string
  empresaId: string
  sucursalId: string
  espacioId: string
  placa: string
  tipoVehiculo: TipoVehiculo
  entradaAt: string
  salidaAt?: string
  operadorEntradaId: string
  operadorSalidaId?: string
  estado: EstadoEstancia
  createdAt: string
  updatedAt: string
}

export interface DatosEntrada {
  espacioId: string
  placa: string
  tipoVehiculo?: TipoVehiculo
}

export interface DatosSalida {
  operadorId?: string
}

export interface FiltrosHistorial {
  sucursalId: string
  placa?: string
  estado?: EstadoEstancia
  desde?: string
  hasta?: string
  page?: number
  limite?: number
}

export interface ResultadoHistorial {
  items: Estancia[]
  total: number
  page: number
  limite: number
}

export interface ResultadoSalida {
  estancia: Estancia
  montoCalculado: number
  duracion: number
}