export class ErrorAuditoria extends Error {
  constructor(
    readonly codigo: string,
    mensaje: string,
    readonly status = 400,
  ) {
    super(mensaje)
  }
}

export const erroresAuditoria = {
  noEncontrada: () =>
    new ErrorAuditoria('AUDITORIA_NO_ENCONTRADA', 'El evento de auditoría no existe.', 404),
  accesoDenegado: () =>
    new ErrorAuditoria('ACCESO_DENEGADO', 'No tienes permisos para acceder a esta auditoría.', 403),
  rolNoPermitido: () =>
    new ErrorAuditoria('ROL_NO_PERMITIDO', 'Tu rol no permite consultar la auditoría.', 403),
  rangoInvalido: () =>
    new ErrorAuditoria('RANGO_INVALIDO', 'El rango de fechas debe ser válido y no superar 366 días.'),
} as const
