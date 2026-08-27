import { peticion } from '../lib/api'
import type { TipoVehiculo } from '../sucursal/servicio'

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

export interface ResultadoSalida {
  estancia: Estancia
  montoCalculado: number
  duracion: number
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
  estancias: Estancia[]
  total: number
  page: number
  limite: number
}

const BASE = '/api/estancias'

export const servicioEstancia = {
  registrarEntrada: (datos: DatosEntrada, sucursalId: string, token: string) =>
    peticion<{ estancia: Estancia }>(`${BASE}/entrada`, {
      metodo: 'POST',
      cuerpo: { ...datos, sucursalId },
      token,
    }),

  registrarSalida: (estanciaId: string, token: string) =>
    peticion<ResultadoSalida>(`${BASE}/${estanciaId}/salida`, {
      metodo: 'POST',
      token,
    }),

  listarActivas: (sucursalId: string, token: string) =>
    peticion<{ estancias: Estancia[] }>(`${BASE}/activas?sucursalId=${sucursalId}`, { token }),

  buscarPorPlaca: (placa: string, sucursalId: string, token: string) =>
    peticion<{ estancias: Estancia[] }>(
      `${BASE}/placa/${encodeURIComponent(placa)}?sucursalId=${encodeURIComponent(sucursalId)}`,
      { token },
    ),

  historial: (filtros: FiltrosHistorial, token: string) => {
    const parametros = new URLSearchParams({ sucursalId: filtros.sucursalId })
    if (filtros.placa) parametros.set('placa', filtros.placa)
    if (filtros.estado) parametros.set('estado', filtros.estado)
    if (filtros.desde) parametros.set('desde', filtros.desde)
    if (filtros.hasta) parametros.set('hasta', filtros.hasta)
    if (filtros.page) parametros.set('page', String(filtros.page))
    if (filtros.limite) parametros.set('limite', String(filtros.limite))
    return peticion<ResultadoHistorial>(`${BASE}?${parametros.toString()}`, { token })
  },
}
