/** Errores de negocio de autenticación con código y mensaje en español. */
export class ErrorAutenticacion extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresAuth = {
  credencialesInvalidas: () =>
    new ErrorAutenticacion('CREDENCIALES_INVALIDAS', 'Correo o contraseña incorrectos.', 401),
  correoEnUso: () => new ErrorAutenticacion('CORREO_EN_USO', 'Ya existe una cuenta con este correo.', 409),
  usuarioInactivo: () =>
    new ErrorAutenticacion('USUARIO_INACTIVO', 'La cuenta se encuentra desactivada.', 403),
  tokenInvalido: () => new ErrorAutenticacion('TOKEN_INVALIDO', 'Sesión no válida.', 401),
  sesionObligatoria: () => new ErrorAutenticacion('SESION_OBLIGATORIA', 'Debe iniciar sesión.', 401),
  sinPermisos: () => new ErrorAutenticacion('SIN_PERMISOS', 'No tienes permisos para realizar esta acción.', 403),
} as const
