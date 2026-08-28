import type { PayloadJwt } from '../auth/jwt'
import type { FiltrosReporte } from '../domain/reporte'
import { erroresReporte } from './errores'
import type { RepositorioReporte } from './repositorio-reporte'

export type ServicioReporte = ReturnType<typeof crearServicioReporte>
export interface FiltrosReporteEntrada { sucursalId?: string; desde?: string; hasta?: string }

const fechaIso = (fecha: Date) => fecha.toISOString().slice(0, 10)

export function crearServicioReporte(repo: RepositorioReporte) {
  function requerirTenant(usuario: PayloadJwt) {
    if (usuario.rol !== 'ADMINISTRADOR') throw erroresReporte.rolNoPermitido()
    if (!usuario.empresaId) throw erroresReporte.accesoDenegado()
    return usuario.empresaId
  }

  function normalizarFiltros(entrada: FiltrosReporteEntrada): FiltrosReporte {
    const hoy = new Date()
    const hastaTexto = entrada.hasta ?? fechaIso(hoy)
    const desdePredeterminado = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate() - 29))
    const desdeTexto = entrada.desde ?? fechaIso(desdePredeterminado)
    const desde = new Date(`${desdeTexto}T00:00:00.000Z`)
    const hasta = new Date(`${hastaTexto}T23:59:59.999Z`)
    const dias = Math.floor((hasta.getTime() - desde.getTime()) / 86_400_000) + 1
    if (!Number.isFinite(desde.getTime()) || !Number.isFinite(hasta.getTime()) || desde > hasta || dias > 366) {
      throw erroresReporte.rangoInvalido()
    }
    return { sucursalId: entrada.sucursalId, desde, hasta }
  }

  async function preparar(usuario: PayloadJwt, entrada: FiltrosReporteEntrada) {
    const empresaId = requerirTenant(usuario)
    const filtros = normalizarFiltros(entrada)
    if (filtros.sucursalId && !(await repo.verificarSucursal(empresaId, filtros.sucursalId))) {
      const global = await repo.obtenerSucursalGlobal(filtros.sucursalId)
      if (global && global.empresaId !== empresaId) throw erroresReporte.accesoDenegado()
      throw erroresReporte.sucursalNoEncontrada()
    }
    return { empresaId, filtros }
  }

  function respuesta<T>(reporte: T, filtros: FiltrosReporte) {
    return {
      reporte,
      filtros: { sucursalId: filtros.sucursalId, desde: fechaIso(filtros.desde), hasta: fechaIso(filtros.hasta) },
    }
  }

  async function obtenerIngresos(usuario: PayloadJwt, entrada: FiltrosReporteEntrada) {
    const { empresaId, filtros } = await preparar(usuario, entrada)
    return respuesta(await repo.obtenerIngresos(empresaId, filtros), filtros)
  }
  async function obtenerOcupacion(usuario: PayloadJwt, entrada: FiltrosReporteEntrada) {
    const { empresaId, filtros } = await preparar(usuario, entrada)
    return respuesta(await repo.obtenerOcupacion(empresaId, filtros), filtros)
  }
  async function obtenerVehiculos(usuario: PayloadJwt, entrada: FiltrosReporteEntrada) {
    const { empresaId, filtros } = await preparar(usuario, entrada)
    return respuesta(await repo.obtenerVehiculos(empresaId, filtros), filtros)
  }
  async function obtenerPermanencia(usuario: PayloadJwt, entrada: FiltrosReporteEntrada) {
    const { empresaId, filtros } = await preparar(usuario, entrada)
    return respuesta(await repo.obtenerPermanencia(empresaId, filtros), filtros)
  }

  return { obtenerIngresos, obtenerOcupacion, obtenerVehiculos, obtenerPermanencia }
}
