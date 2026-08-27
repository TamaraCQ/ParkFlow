/** Errores de negocio de sucursales con código y mensaje en español. */
export class ErrorSucursal extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresSucursal = {
  sucursalNoEncontrada: () =>
    new ErrorSucursal('SUCURSAL_NO_ENCONTRADA', 'La sucursal no existe.', 404),
  zonaNoEncontrada: () => new ErrorSucursal('ZONA_NO_ENCONTRADA', 'La zona no existe.', 404),
  espacioNoEncontrado: () =>
    new ErrorSucursal('ESPACIO_NO_ENCONTRADO', 'El espacio no existe.', 404),
  codigoEnUso: (codigo: string) =>
    new ErrorSucursal('CODIGO_EN_USO', `Ya existe un espacio con el código ${codigo}.`, 409),
  accesoDenegado: () =>
    new ErrorSucursal('ACCESO_DENEGADO', 'No tienes permisos para acceder a este recurso.', 403),
  rolNoPermitido: () =>
    new ErrorSucursal('ROL_NO_PERMITIDO', 'Tu rol no permite realizar esta acción.', 403),
  limitePlanSuperado: () =>
    new ErrorSucursal(
      'LIMITE_PLAN_SUPERADO',
      'Has superado el límite permitido por tu plan.',
      409,
    ),
} as const
