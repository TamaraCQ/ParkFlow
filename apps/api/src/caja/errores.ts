export class ErrorCaja extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresCaja = {
  pagoNoEncontrado: () => new ErrorCaja('PAGO_NO_ENCONTRADO', 'El pago no existe.', 404),
  pagoDuplicado: () =>
    new ErrorCaja('PAGO_DUPLICADO', 'La estancia ya tiene un pago vigente.', 409),
  estanciaNoEncontrada: () =>
    new ErrorCaja('ESTANCIA_NO_ENCONTRADA', 'La estancia no existe.', 404),
  estanciaNoCerrada: () =>
    new ErrorCaja('ESTANCIA_NO_CERRADA', 'Solo se puede pagar una estancia cerrada.', 409),
  turnoNoEncontrado: () => new ErrorCaja('TURNO_NO_ENCONTRADO', 'El turno no existe.', 404),
  turnoAbiertoExistente: () =>
    new ErrorCaja('TURNO_ABIERTO_EXISTENTE', 'Ya tienes un turno abierto.', 409),
  turnoRequerido: () =>
    new ErrorCaja('TURNO_REQUERIDO', 'Debes abrir un turno para registrar cobros.', 409),
  turnoYaCerrado: () => new ErrorCaja('TURNO_YA_CERRADO', 'El turno ya fue cerrado.', 409),
  sucursalNoEncontrada: () =>
    new ErrorCaja('SUCURSAL_NO_ENCONTRADA', 'La sucursal no existe.', 404),
  accesoDenegado: () =>
    new ErrorCaja('ACCESO_DENEGADO', 'No tienes permisos para acceder a este recurso.', 403),
  rolNoPermitido: () =>
    new ErrorCaja('ROL_NO_PERMITIDO', 'Tu rol no permite realizar esta acción.', 403),
} as const
