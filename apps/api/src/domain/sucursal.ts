/** Estados de un espacio, mapeados al enum EstadoEspacio de Prisma. */
export type EstadoEspacio = 'DISPONIBLE' | 'OCUPADO' | 'RESERVADO' | 'FUERA_DE_SERVICIO'

/** Tipo de vehículo que admite un espacio, mapeado al enum TipoVehiculo de Prisma. */
export type TipoVehiculo = 'AUTOMOVIL' | 'MOTO' | 'CAMIONETA' | 'OTRO'

/** Sucursal de una empresa (tenant). */
export interface Sucursal {
  id: string
  empresaId: string
  nombre: string
  direccion?: string
  telefono?: string
  horario?: string
  capacidad: number
  activo: boolean
  createdAt: string
  updatedAt: string
}

/** Zona de estacionamiento dentro de una sucursal. */
export interface Zona {
  id: string
  empresaId: string
  sucursalId: string
  nombre: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

/** Espacio (estacionamiento individual) dentro de una zona. */
export interface Espacio {
  id: string
  empresaId: string
  sucursalId: string
  zonaId: string
  codigo: string
  tipoVehiculo: TipoVehiculo
  estado: EstadoEspacio
  createdAt: string
  updatedAt: string
}

/** Datos para crear una sucursal. */
export interface DatosNuevaSucursal {
  nombre: string
  direccion?: string
  telefono?: string
  horario?: string
  capacidad?: number
}

/** Datos para crear una zona. */
export interface DatosNuevaZona {
  nombre: string
}

/** Datos para crear uno o varios espacios en una zona. */
export interface DatosNuevosEspacios {
  cantidad: number
  codigoInicio: string
  tipoVehiculo: TipoVehiculo
}

/** Zona con sus espacios, para pintar el mapa de la sucursal. */
export interface ZonaEnMapa {
  zona: Zona
  espacios: Espacio[]
}
