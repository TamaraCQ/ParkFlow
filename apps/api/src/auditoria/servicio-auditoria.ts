import type { PayloadJwt } from '../auth/jwt'
import type { FiltrosAuditoria } from '../domain/auditoria'
import { erroresAuditoria } from './errores'
import type { RepositorioAuditoria } from './repositorio-auditoria'

export interface FiltrosAuditoriaEntrada {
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

export type ServicioAuditoria = ReturnType<typeof crearServicioAuditoria>

const fechaIso = (fecha: Date) => fecha.toISOString().slice(0, 10)

export function crearServicioAuditoria(repo: RepositorioAuditoria) {
  function resolverEmpresa(usuario: PayloadJwt, solicitada?: string) {
    if (usuario.rol === 'OPERADOR') throw erroresAuditoria.rolNoPermitido()
    if (usuario.rol === 'ADMINISTRADOR') {
      if (!usuario.empresaId) throw erroresAuditoria.accesoDenegado()
      if (solicitada && solicitada !== usuario.empresaId) throw erroresAuditoria.accesoDenegado()
      return usuario.empresaId
    }
    if (usuario.rol === 'SUPERADMIN') return solicitada
    throw erroresAuditoria.rolNoPermitido()
  }

  function normalizarFiltros(entrada: FiltrosAuditoriaEntrada, empresaId?: string): FiltrosAuditoria {
    const hoy = new Date()
    const hastaTexto = entrada.hasta ?? fechaIso(hoy)
    const desdeDefault = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate() - 29))
    const desdeTexto = entrada.desde ?? fechaIso(desdeDefault)
    const desde = new Date(`${desdeTexto}T00:00:00.000Z`)
    const hasta = new Date(`${hastaTexto}T23:59:59.999Z`)
    const dias = Math.floor((hasta.getTime() - desde.getTime()) / 86_400_000) + 1
    if (!Number.isFinite(desde.getTime()) || !Number.isFinite(hasta.getTime()) || desde > hasta || dias > 366) {
      throw erroresAuditoria.rangoInvalido()
    }
    return { ...entrada, empresaId, desde, hasta }
  }

  async function listar(usuario: PayloadJwt, entrada: FiltrosAuditoriaEntrada) {
    const empresaId = resolverEmpresa(usuario, entrada.empresaId)
    return repo.listar(normalizarFiltros(entrada, empresaId))
  }

  async function obtener(usuario: PayloadJwt, id: string) {
    const empresaId = resolverEmpresa(usuario)
    const evento = await repo.obtenerPorId(id, empresaId)
    if (evento) return evento
    const global = await repo.obtenerGlobal(id)
    if (global) throw erroresAuditoria.accesoDenegado()
    throw erroresAuditoria.noEncontrada()
  }

  return { listar, obtener }
}
