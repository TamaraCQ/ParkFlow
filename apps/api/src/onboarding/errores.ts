/** Errores de negocio de onboarding con código y mensaje en español. */
export class ErrorOnboarding extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresOnboarding = {
  rucEnUso: () => new ErrorOnboarding('RUC_EN_USO', 'Ya existe una empresa registrada con este RUC.', 409),
  empresaNoEncontrada: () =>
    new ErrorOnboarding('EMPRESA_NO_ENCONTRADA', 'La empresa no existe.', 404),
  planNoEncontrado: () => new ErrorOnboarding('PLAN_NO_ENCONTRADO', 'El plan seleccionado no existe.', 404),
  accesoDenegado: () =>
    new ErrorOnboarding('ACCESO_DENEGADO', 'No tienes permisos para acceder a esta empresa.', 403),
} as const
