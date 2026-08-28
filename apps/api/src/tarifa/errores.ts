export class ErrorTarifa extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresTarifa = {
  tarifaNoEncontrada: () =>
    new ErrorTarifa('TARIFA_NO_ENCONTRADA', 'La tarifa no existe.', 404),
  sucursalNoEncontrada: () =>
    new ErrorTarifa('SUCURSAL_NO_ENCONTRADA', 'La sucursal no existe.', 404),
  accesoDenegado: () =>
    new ErrorTarifa('ACCESO_DENEGADO', 'No tienes permisos para acceder a este recurso.', 403),
  rolNoPermitido: () =>
    new ErrorTarifa('ROL_NO_PERMITIDO', 'Tu rol no permite realizar esta acción.', 403),
  nombreEnUso: (nombre: string) =>
    new ErrorTarifa(
      'NOMBRE_EN_USO',
      `Ya existe una tarifa activa llamada ${nombre} para esta sucursal.`,
      409,
    ),
  tarifaActivaExistente: () =>
    new ErrorTarifa(
      'TARIFA_ACTIVA_EXISTENTE',
      'Ya existe una tarifa activa para este tipo de vehículo y forma de cálculo. Desactiva la anterior o reemplázala.',
      409,
    ),
} as const
