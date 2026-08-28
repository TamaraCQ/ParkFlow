import { peticion } from '../lib/api'

export type EstadoEspacio = 'DISPONIBLE' | 'OCUPADO' | 'RESERVADO' | 'FUERA_DE_SERVICIO'
export type TipoVehiculo = 'AUTOMOVIL' | 'MOTO' | 'CAMIONETA' | 'OTRO'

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

export interface Zona {
  id: string
  empresaId: string
  sucursalId: string
  nombre: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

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

export interface ZonaEnMapa {
  zona: Zona
  espacios: Espacio[]
}

export interface DatosSucursal {
  nombre: string
  direccion?: string
  telefono?: string
  horario?: string
  capacidad?: number
}

export interface DatosNuevosEspacios {
  cantidad: number
  codigoInicio: string
  tipoVehiculo: TipoVehiculo
}

const BASE = '/api'

export const servicioSucursal = {
  listar: (token: string) =>
    peticion<{ sucursales: Sucursal[] }>(`${BASE}/sucursales`, { token }),

  crear: (datos: DatosSucursal, token: string) =>
    peticion<{ sucursal: Sucursal }>(`${BASE}/sucursales`, { metodo: 'POST', cuerpo: datos, token }),

  obtener: (id: string, token: string) =>
    peticion<{ sucursal: Sucursal; zonas: Zona[] }>(`${BASE}/sucursales/${id}`, { token }),

  actualizar: (id: string, datos: Partial<DatosSucursal>, token: string) =>
    peticion<{ sucursal: Sucursal }>(`${BASE}/sucursales/${id}`, {
      metodo: 'PATCH',
      cuerpo: datos,
      token,
    }),

  crearZona: (sucursalId: string, nombre: string, token: string) =>
    peticion<{ zona: Zona }>(`${BASE}/sucursales/${sucursalId}/zonas`, {
      metodo: 'POST',
      cuerpo: { nombre },
      token,
    }),

  actualizarZona: (zonaId: string, nombre: string, token: string) =>
    peticion<{ zona: Zona }>(`${BASE}/zonas/${zonaId}`, {
      metodo: 'PATCH',
      cuerpo: { nombre },
      token,
    }),

  crearEspacios: (zonaId: string, datos: DatosNuevosEspacios, token: string) =>
    peticion<{ espacios: Espacio[] }>(`${BASE}/zonas/${zonaId}/espacios`, {
      metodo: 'POST',
      cuerpo: datos,
      token,
    }),

  actualizarEspacio: (
    espacioId: string,
    datos: { estado?: EstadoEspacio; codigo?: string; tipoVehiculo?: TipoVehiculo },
    token: string,
  ) =>
    peticion<{ espacio: Espacio }>(`${BASE}/espacios/${espacioId}`, {
      metodo: 'PATCH',
      cuerpo: datos,
      token,
    }),

  obtenerMapa: (sucursalId: string, token: string) =>
    peticion<{ zonaEnMapa: ZonaEnMapa[] }>(`${BASE}/sucursales/${sucursalId}/mapa`, { token }),
}
