import { peticion } from '../lib/api'

export interface EventoAuditoria {
  id: string
  empresaId?: string
  usuarioId: string
  fecha: string
  accion: string
  modulo: string
  entidad: string
  valorAnterior?: unknown
  valorNuevo?: unknown
  usuario: { nombre: string; correo: string }
  empresa?: { nombre: string }
}

export interface FiltrosAuditoria {
  empresaId?: string
  usuarioId?: string
  accion?: string
  modulo?: string
  entidad?: string
  desde?: string
  hasta?: string
  page?: number
  limite?: number
}

export interface ResultadoAuditoria {
  auditorias: EventoAuditoria[]
  total: number
  page: number
  limite: number
}

function parametros(filtros: FiltrosAuditoria) {
  const query = new URLSearchParams()
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== '') query.set(clave, String(valor))
  })
  return query.toString()
}

export const servicioAuditoria = {
  listar: (filtros: FiltrosAuditoria, token: string) =>
    peticion<ResultadoAuditoria>(`/api/auditoria?${parametros(filtros)}`, { token }),
  obtener: (id: string, token: string) =>
    peticion<{ auditoria: EventoAuditoria }>(`/api/auditoria/${id}`, { token }),
}
