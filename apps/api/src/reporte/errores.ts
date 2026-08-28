export class ErrorReporte extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresReporte = {
  rolNoPermitido: () =>
    new ErrorReporte('ROL_NO_PERMITIDO', 'Tu rol no permite consultar reportes.', 403),
  sucursalNoEncontrada: () =>
    new ErrorReporte('SUCURSAL_NO_ENCONTRADA', 'La sucursal no existe.', 404),
  accesoDenegado: () =>
    new ErrorReporte('ACCESO_DENEGADO', 'No tienes permisos para acceder a esta sucursal.', 403),
  rangoInvalido: () =>
    new ErrorReporte('RANGO_INVALIDO', 'El rango de fechas debe ser válido y no superar 366 días.'),
} as const
