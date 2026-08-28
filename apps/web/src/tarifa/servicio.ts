import { peticion } from '../lib/api'

export type TipoVehiculo = 'AUTOMOVIL' | 'MOTO' | 'CAMIONETA' | 'OTRO'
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

export interface DatosTarifa {
  nombre: string
  tipoVehiculo: TipoVehiculo
  tipoCalculo: TipoCalculoTarifa
  monto: number
  toleranciaMinutos?: number
}

const BASE = '/api'

export const servicioTarifa = {
  listarPorSucursal: (sucursalId: string, token: string) =>
    peticion<{ tarifas: Tarifa[] }>(`${BASE}/tarifas?sucursalId=${sucursalId}`, { token }),

  crear: (
    sucursalId: string,
    datos: DatosTarifa,
    token: string,
    reemplazar = false,
  ) =>
    peticion<{ tarifa: Tarifa }>(`${BASE}/tarifas`, {
      metodo: 'POST',
      cuerpo: { ...datos, sucursalId, reemplazar },
      token,
    }),

  actualizar: (tarifaId: string, datos: Partial<DatosTarifa>, token: string) =>
    peticion<{ tarifa: Tarifa }>(`${BASE}/tarifas/${tarifaId}`, {
      metodo: 'PATCH',
      cuerpo: datos,
      token,
    }),

  desactivar: (tarifaId: string, token: string) =>
    peticion<{ tarifa: Tarifa }>(`${BASE}/tarifas/${tarifaId}`, {
      metodo: 'DELETE',
      token,
    }),
}
