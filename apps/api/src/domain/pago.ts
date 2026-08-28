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
  createdAt: string
  updatedAt: string
}

export interface ResumenCierre {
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

export interface FiltrosTurnos {
  sucursalId?: string
  operadorId?: string
  estado?: EstadoTurno
  desde?: string
  hasta?: string
  page?: number
  limite?: number
}

export interface FiltrosPagos {
  sucursalId?: string
  metodo?: MetodoPago
  estado?: EstadoPago
  desde?: string
  hasta?: string
  page?: number
  limite?: number
}

export interface ResultadoPaginado<T> {
  items: T[]
  total: number
  page: number
  limite: number
}
