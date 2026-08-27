import { t } from '../i18n/es'
import type { EstadoEspacio, TipoVehiculo } from './servicio'

export const estadoEspacioEtiqueta: Record<EstadoEspacio, string> = {
  DISPONIBLE: t.disponible,
  OCUPADO: t.ocupado,
  RESERVADO: t.reservado,
  FUERA_DE_SERVICIO: t.fueraDeServicio,
}

export const estadoEspacioColor: Record<EstadoEspacio, string> = {
  DISPONIBLE: 'bg-estado-disponible',
  OCUPADO: 'bg-estado-ocupado',
  RESERVADO: 'bg-estado-reservado',
  FUERA_DE_SERVICIO: 'bg-estado-fuera',
}

export const tipoVehiculoEtiqueta: Record<TipoVehiculo, string> = {
  AUTOMOVIL: 'Automóvil',
  MOTO: 'Moto',
  CAMIONETA: 'Camioneta',
  OTRO: 'Otro',
}
