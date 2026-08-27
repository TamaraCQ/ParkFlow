/**
 * Tipos de dominio de ParkFlow.
 *
 * Estos tipos representan las entidades centrales de la plataforma
 * y siguen la jerarquía multi-tenant: Empresa -> Sucursal -> Zona -> Espacio.
 */

/** Identificador interno de rol. Los textos visibles usan SpanishLabels. */
export type Rol = 'SUPERADMIN' | 'ADMINISTRADOR' | 'OPERADOR'

/** Estado lógico (borrado lógico). */
export type EstadoGeneral = 'activo' | 'inactivo'

/** Estados visuales de un espacio de estacionamiento. */
export type EstadoEspacio = 'disponible' | 'ocupado' | 'reservado' | 'fuera_de_servicio'

/** Estados de una suscripción. */
export type EstadoSuscripcion = 'prueba' | 'activa' | 'pago_pendiente' | 'suspendida' | 'cancelada'

export interface Usuario {
  id: string
  tenantId: string
  nombre: string
  apellido: string
  correo: string
  rol: Rol
  sucursalId?: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

export interface Empresa {
  id: string
  nombreComercial: string
  razonSocial: string
  ruc: string
  telefono?: string
  direccionFiscal?: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

export interface Sucursal {
  id: string
  tenantId: string
  nombre: string
  direccion?: string
  telefono?: string
  horario?: string
  capacidad: number
  estado: EstadoGeneral
  createdAt: string
  updatedAt: string
}

export interface Zona {
  id: string
  tenantId: string
  sucursalId: string
  nombre: string
  activo: boolean
  createdAt: string
  updatedAt: string
}

export interface Espacio {
  id: string
  tenantId: string
  sucursalId: string
  zonaId: string
  codigo: string
  tipoVehiculo: TipoVehiculo
  estado: EstadoEspacio
  createdAt: string
  updatedAt: string
}

export type TipoVehiculo = 'automovil' | 'moto' | 'camioneta' | 'otro'

/** Tipo de cálculo de tarifa. */
export type TipoCalculoTarifa = 'por_minuto' | 'por_hora' | 'por_hora_iniciada' | 'por_bloques' | 'tarifa_plana'

export interface Tarifa {
  id: string
  tenantId: string
  sucursalId: string
  nombre: string
  tipoVehiculo: TipoVehiculo
  tipoCalculo: TipoCalculoTarifa
  monto: number
  toleranciaMinutos: number
  activo: boolean
  createdAt: string
  updatedAt: string
}

export type TipoOperacion = 'entrada' | 'salida'

export interface Auditoria {
  id: string
  tenantId?: string
  usuarioId?: string
  usuarioNombre?: string
  fecha: string
  accion: string
  modulo: string
  entidad?: string
  valorAnterior?: unknown
  valorNuevo?: unknown
}
