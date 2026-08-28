import { peticion } from '../lib/api'

export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'YAPE' | 'PLIN' | 'OTRO'
export type EstadoPago = 'PAGADO' | 'ANULADO' | 'REEMBOLSADO'
export type EstadoTurno = 'ABIERTO' | 'CERRADO'

export interface Pago {
  id: string
  empresaId: string
  estanciaId: string
  sucursalId: string
  placa: string
  monto: number
  metodo: MetodoPago
  estado: EstadoPago
  operadorId: string
  createdAt: string
}

export interface Turno {
  id: string
  empresaId: string
  sucursalId: string
  operadorId: string
  operadorNombre?: string
  inicioAt: string
  finAt?: string
  cajaInicial: number
  efectivo: number
  pagosDigitales: number
  tarjetas: number
  totalRecaudado: number
  efectivoEsperado: number
  efectivoReal: number
  diferencia: number
  estado: EstadoTurno
}

export interface ResumenCaja {
  turno: Turno
  efectivo: number
  tarjetas: number
  pagosDigitales: number
  totalRecaudado: number
  efectivoEsperado: number
  efectivoReal: number
  diferencia: number
  cantidadPagos: number
}

export interface FiltrosPagos {
  sucursalId: string
  metodo?: MetodoPago
  estado?: EstadoPago
  desde?: string
  hasta?: string
  page?: number
  limite?: number
}

export interface ResultadoPagos {
  pagos: Pago[]
  total: number
  page: number
  limite: number
}

function parametros(filtros: Record<string, string | number | undefined>) {
  const query = new URLSearchParams()
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== '') query.set(clave, String(valor))
  })
  return query.toString()
}

export const servicioCaja = {
  abrirTurno: (sucursalId: string, cajaInicial: number, token: string) =>
    peticion<{ turno: Turno }>('/api/turnos/abrir', {
      metodo: 'POST',
      cuerpo: { sucursalId, cajaInicial },
      token,
    }),

  turnoActual: (sucursalId: string, token: string) =>
    peticion<{ turno: Turno | null }>(
      `/api/turnos/actual?${parametros({ sucursalId })}`,
      { token },
    ),

  cerrarTurno: (turnoId: string, efectivoReal: number, token: string) =>
    peticion<{ resumen: ResumenCaja; turno: Turno }>(`/api/turnos/${turnoId}/cerrar`, {
      metodo: 'POST',
      cuerpo: { efectivoReal },
      token,
    }),

  resumen: (turnoId: string, token: string) =>
    peticion<{ resumen: ResumenCaja }>(`/api/turnos/${turnoId}/resumen`, { token }),

  listarTurnos: (
    filtros: {
      sucursalId: string
      operadorId?: string
      estado?: EstadoTurno
      desde?: string
      hasta?: string
      page?: number
      limite?: number
    },
    token: string,
  ) =>
    peticion<{ turnos: Turno[]; total: number; page: number; limite: number }>(
      `/api/turnos?${parametros(filtros)}`,
      { token },
    ),

  registrarPago: (estanciaId: string, monto: number, metodo: MetodoPago, token: string) =>
    peticion<{ pago: Pago }>('/api/pagos', {
      metodo: 'POST',
      cuerpo: { estanciaId, monto, metodo },
      token,
    }),

  listarPagos: (filtros: FiltrosPagos, token: string) =>
    peticion<ResultadoPagos>(`/api/pagos?${parametros({ ...filtros })}`, { token }),

  obtenerPago: (pagoId: string, token: string) =>
    peticion<{ pago: Pago }>(`/api/pagos/${pagoId}`, { token }),

  anularPago: (pagoId: string, token: string) =>
    peticion<{ pago: Pago }>(`/api/pagos/${pagoId}/anular`, { metodo: 'POST', token }),
}
