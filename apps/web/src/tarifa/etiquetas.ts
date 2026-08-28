import type { TipoVehiculo, TipoCalculoTarifa } from './servicio'

export const tipoVehiculoEtiqueta: Record<TipoVehiculo, string> = {
  AUTOMOVIL: 'Automóvil',
  MOTO: 'Moto',
  CAMIONETA: 'Camioneta',
  OTRO: 'Otro',
}

export const tipoCalculoTarifaEtiqueta: Record<TipoCalculoTarifa, string> = {
  POR_MINUTO: 'Por minuto',
  POR_HORA: 'Por hora',
  POR_HORA_INICIADA: 'Por hora iniciada',
  POR_BLOQUES: 'Por bloques',
  TARIFA_PLANA: 'Tarifa plana',
}
