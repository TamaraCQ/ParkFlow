/** Estados de una suscripción, mapeados al enum EstadoSuscripcion de Prisma. */
export type EstadoSuscripcion = 'PRUEBA' | 'ACTIVA' | 'PAGO_PENDIENTE' | 'SUSPENDIDA' | 'CANCELADA'

/** Empresa (cliente/tenant) de la plataforma. */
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

/** Plan de suscripción ofrecido por la plataforma. */
export interface Plan {
  id: string
  nombre: string
  limiteSucursales: number
  limiteUsuarios: number
  limiteEspacios: number
  precioMensual: number
  activo: boolean
  createdAt: string
  updatedAt: string
}

/** Suscripción de una empresa a un plan. */
export interface Suscripcion {
  id: string
  empresaId: string
  planId: string
  estado: EstadoSuscripcion
  fechaInicio: string
  fechaFin?: string
  createdAt: string
  updatedAt: string
}

/** Datos para crear una empresa durante el onboarding. */
export interface DatosNuevaEmpresa {
  nombreComercial: string
  razonSocial: string
  ruc: string
  telefono?: string
  direccionFiscal?: string
}
