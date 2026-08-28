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
  desde: Date
  hasta: Date
  page?: number
  limite?: number
}

export interface ResultadoPaginado<T> {
  items: T[]
  total: number
  page: number
  limite: number
}

export interface NuevaAuditoria {
  empresaId?: string
  usuarioId: string
  accion: string
  modulo: string
  entidad: string
  valorAnterior?: unknown
  valorNuevo?: unknown
}
