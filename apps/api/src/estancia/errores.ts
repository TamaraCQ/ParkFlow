export class ErrorEstancia extends Error {
  readonly codigo: string
  readonly status: number

  constructor(codigo: string, mensaje: string, status = 400) {
    super(mensaje)
    this.codigo = codigo
    this.status = status
  }
}

export const erroresEstancia = {
  estanciaNoEncontrada: () =>
    new ErrorEstancia('ESTANCIA_NO_ENCONTRADA', 'La estancia no existe.', 404),
  espacioNoEncontrado: () =>
    new ErrorEstancia('ESPACIO_NO_ENCONTRADO', 'El espacio no existe.', 404),
  espacioNoDisponible: () =>
    new ErrorEstancia('ESPACIO_NO_DISPONIBLE', 'El espacio seleccionado no está disponible.', 409),
  placaActivaExistente: () =>
    new ErrorEstancia('PLACA_ACTIVA_EXISTENTE', 'Este vehículo ya se encuentra dentro del estacionamiento.', 409),
  accesoDenegado: () =>
    new ErrorEstancia('ACCESO_DENEGADO', 'No tienes permisos para acceder a este recurso.', 403),
  rolNoPermitido: () =>
    new ErrorEstancia('ROL_NO_PERMITIDO', 'Tu rol no permite realizar esta acción.', 403),
  estanciaYaCerrada: () =>
    new ErrorEstancia('ESTANCIA_YA_CERRADA', 'La estancia ya fue cerrada.', 409),
  sucursalNoEncontrada: () =>
    new ErrorEstancia('SUCURSAL_NO_ENCONTRADA', 'La sucursal no existe.', 404),
  tarifaNoDisponible: () =>
    new ErrorEstancia('TARIFA_NO_DISPONIBLE', 'No hay una tarifa activa para este tipo de vehículo.', 409),
} as const