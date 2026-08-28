import type { PayloadJwt } from '../auth/jwt'
import type {
  FiltrosPagos,
  FiltrosTurnos,
  MetodoPago,
  Pago,
  ResultadoPaginado,
  ResumenCierre,
  Turno,
} from '../domain/pago'
import { erroresCaja } from './errores'
import type { RepositorioCaja } from './repositorio-caja'

export type ServicioCaja = ReturnType<typeof crearServicioCaja>

export function crearServicioCaja(repo: RepositorioCaja) {
  function requerirTenant(usuario: PayloadJwt): string {
    if (usuario.rol !== 'OPERADOR' && usuario.rol !== 'ADMINISTRADOR') {
      throw erroresCaja.rolNoPermitido()
    }
    if (!usuario.empresaId) throw erroresCaja.accesoDenegado()
    return usuario.empresaId
  }

  function resolverSucursal(usuario: PayloadJwt, solicitada?: string): string {
    if (usuario.rol === 'OPERADOR') {
      if (!usuario.sucursalId) throw erroresCaja.accesoDenegado()
      return usuario.sucursalId
    }
    if (!solicitada) throw erroresCaja.sucursalNoEncontrada()
    return solicitada
  }

  async function verificarSucursal(empresaId: string, sucursalId: string): Promise<void> {
    if (await repo.verificarSucursal(empresaId, sucursalId)) return
    const global = await repo.obtenerSucursalGlobal(sucursalId)
    if (global && global.empresaId !== empresaId) throw erroresCaja.accesoDenegado()
    throw erroresCaja.sucursalNoEncontrada()
  }

  async function obtenerTurnoPermitido(usuario: PayloadJwt, turnoId: string): Promise<Turno> {
    const empresaId = requerirTenant(usuario)
    const turno = await repo.obtenerTurno(empresaId, turnoId)
    if (!turno) {
      const global = await repo.obtenerTurnoGlobal(turnoId)
      if (global && global.empresaId !== empresaId) throw erroresCaja.accesoDenegado()
      throw erroresCaja.turnoNoEncontrado()
    }
    if (
      usuario.rol === 'OPERADOR' &&
      (turno.operadorId !== usuario.sub || turno.sucursalId !== usuario.sucursalId)
    ) {
      throw erroresCaja.accesoDenegado()
    }
    return turno
  }

  async function obtenerPagoPermitido(usuario: PayloadJwt, pagoId: string): Promise<Pago> {
    const empresaId = requerirTenant(usuario)
    const pago = await repo.obtenerPago(empresaId, pagoId)
    if (!pago) {
      const global = await repo.obtenerPagoGlobal(pagoId)
      if (global && global.empresaId !== empresaId) throw erroresCaja.accesoDenegado()
      throw erroresCaja.pagoNoEncontrado()
    }
    if (usuario.rol === 'OPERADOR' && pago.sucursalId !== usuario.sucursalId) {
      throw erroresCaja.accesoDenegado()
    }
    return pago
  }

  async function abrirTurno(
    usuario: PayloadJwt,
    sucursalSolicitada: string | undefined,
    cajaInicial: number,
  ): Promise<Turno> {
    const empresaId = requerirTenant(usuario)
    const sucursalId = resolverSucursal(usuario, sucursalSolicitada)
    await verificarSucursal(empresaId, sucursalId)
    const turno = await repo.abrirTurno(empresaId, sucursalId, usuario.sub, cajaInicial)
    if (!turno) throw erroresCaja.turnoAbiertoExistente()
    return turno
  }

  async function obtenerTurnoActual(
    usuario: PayloadJwt,
    sucursalSolicitada?: string,
  ): Promise<Turno | undefined> {
    const empresaId = requerirTenant(usuario)
    const sucursalId = resolverSucursal(usuario, sucursalSolicitada)
    await verificarSucursal(empresaId, sucursalId)
    return repo.obtenerTurnoActual(empresaId, usuario.sub, sucursalId)
  }

  async function listarTurnos(
    usuario: PayloadJwt,
    filtros: FiltrosTurnos,
  ): Promise<ResultadoPaginado<Turno>> {
    const empresaId = requerirTenant(usuario)
    const sucursalId = resolverSucursal(usuario, filtros.sucursalId)
    await verificarSucursal(empresaId, sucursalId)
    return repo.listarTurnos(empresaId, {
      ...filtros,
      sucursalId,
      operadorId: usuario.rol === 'OPERADOR' ? usuario.sub : filtros.operadorId,
    })
  }

  async function cerrarTurno(
    usuario: PayloadJwt,
    turnoId: string,
    efectivoReal: number,
  ): Promise<ResumenCierre> {
    const turno = await obtenerTurnoPermitido(usuario, turnoId)
    if (turno.estado === 'CERRADO') throw erroresCaja.turnoYaCerrado()
    const resumen = await repo.cerrarTurno(turno.empresaId, turnoId, efectivoReal)
    if (!resumen) throw erroresCaja.turnoYaCerrado()
    return resumen
  }

  async function registrarPago(
    usuario: PayloadJwt,
    estanciaId: string,
    monto: number,
    metodo: MetodoPago,
  ): Promise<Pago> {
    const empresaId = requerirTenant(usuario)
    const estancia = await repo.obtenerEstancia(empresaId, estanciaId)
    if (!estancia) {
      const global = await repo.obtenerEstanciaGlobal(estanciaId)
      if (global && global.empresaId !== empresaId) throw erroresCaja.accesoDenegado()
      throw erroresCaja.estanciaNoEncontrada()
    }
    if (usuario.rol === 'OPERADOR' && estancia.sucursalId !== usuario.sucursalId) {
      throw erroresCaja.accesoDenegado()
    }
    if (estancia.estado !== 'CERRADA') throw erroresCaja.estanciaNoCerrada()
    const resultado = await repo.crearPago(
      empresaId,
      estancia.sucursalId,
      usuario.sub,
      estanciaId,
      monto,
      metodo,
    )
    if (resultado.tipo === 'SIN_TURNO') throw erroresCaja.turnoRequerido()
    if (resultado.tipo === 'DUPLICADO') throw erroresCaja.pagoDuplicado()
    return resultado.pago
  }

  async function listarPagos(
    usuario: PayloadJwt,
    filtros: FiltrosPagos,
  ): Promise<ResultadoPaginado<Pago>> {
    const empresaId = requerirTenant(usuario)
    const sucursalId = resolverSucursal(usuario, filtros.sucursalId)
    await verificarSucursal(empresaId, sucursalId)
    return repo.listarPagos(empresaId, { ...filtros, sucursalId })
  }

  async function obtenerPago(usuario: PayloadJwt, pagoId: string): Promise<Pago> {
    return obtenerPagoPermitido(usuario, pagoId)
  }

  async function anularPago(usuario: PayloadJwt, pagoId: string): Promise<Pago> {
    if (usuario.rol !== 'ADMINISTRADOR') throw erroresCaja.rolNoPermitido()
    const pago = await obtenerPagoPermitido(usuario, pagoId)
    return (await repo.anularPago(pago.empresaId, pagoId)) ?? pago
  }

  async function resumenCaja(usuario: PayloadJwt, turnoId: string): Promise<ResumenCierre> {
    const turno = await obtenerTurnoPermitido(usuario, turnoId)
    const resumen = await repo.resumenTurno(turno.empresaId, turnoId)
    if (!resumen) throw erroresCaja.turnoNoEncontrado()
    return resumen
  }

  return {
    abrirTurno,
    obtenerTurnoActual,
    listarTurnos,
    cerrarTurno,
    registrarPago,
    listarPagos,
    obtenerPago,
    anularPago,
    resumenCaja,
  }
}
