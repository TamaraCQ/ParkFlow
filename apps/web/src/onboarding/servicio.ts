import { peticion } from '../lib/api'
import type { Empresa } from '../domain/types'

export type EstadoSuscripcionBackend = 'PRUEBA' | 'ACTIVA' | 'PAGO_PENDIENTE' | 'SUSPENDIDA' | 'CANCELADA'

export interface Plan {
  id: string
  nombre: string
  limiteSucursales: number
  limiteUsuarios: number
  limiteEspacios: number
  precioMensual: number
  activo: boolean
}

export interface Suscripcion {
  id: string
  empresaId: string
  planId: string
  estado: EstadoSuscripcionBackend
  fechaInicio: string
  fechaFin?: string
}

export interface DatosNuevaEmpresa {
  nombreComercial: string
  razonSocial: string
  ruc: string
  telefono?: string
  direccionFiscal?: string
}

export interface EstadoOnboarding {
  empresa: Empresa
  planActual?: Plan
  suscripcionActual?: Suscripcion
  suscripciones: Suscripcion[]
}

export const servicioOnboarding = {
  crearEmpresa: (datos: DatosNuevaEmpresa, token: string) =>
    peticion<{ empresa: Empresa }>('/api/onboarding/empresa', {
      metodo: 'POST',
      cuerpo: datos,
      token,
    }),

  listarPlanes: () => peticion<{ planes: Plan[] }>('/api/onboarding/planes'),

  seleccionarPlan: (empresaId: string, planId: string, token: string) =>
    peticion<{ suscripcion: Suscripcion }>(`/api/onboarding/${empresaId}/seleccionar-plan`, {
      metodo: 'POST',
      cuerpo: { planId },
      token,
    }),

  obtenerEstado: (empresaId: string, token: string) =>
    peticion<EstadoOnboarding>(`/api/onboarding/${empresaId}`, { token }),

  listarSuscripciones: (empresaId: string, token: string) =>
    peticion<{ suscripciones: Suscripcion[] }>(`/api/onboarding/${empresaId}/suscripciones`, {
      token,
    }),
}
