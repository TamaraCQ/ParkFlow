import type { PayloadJwt } from '../auth/jwt'
import { calcularImporte } from '../tarifa/calculador'
import { erroresEstancia } from './errores'
import type { RepositorioEstancia } from './repositorio-estancia'
import type { Estancia, DatosEntrada, FiltrosHistorial, ResultadoHistorial, ResultadoSalida } from '../domain/estancia'
import type { Espacio } from '../domain/sucursal'

export type ServicioEstancia = ReturnType<typeof crearServicioEstancia>

export function crearServicioEstancia(repo: RepositorioEstancia) {
  function verificarRol(usuario: PayloadJwt): void {
    if (usuario.rol !== 'OPERADOR' && usuario.rol !== 'ADMINISTRADOR') {
      throw erroresEstancia.rolNoPermitido()
    }
  }

  async function verificarAccesoSucursal(
    empresaId: string,
    sucursalId: string,
  ): Promise<void> {
    if (await repo.verificarSucursal(empresaId, sucursalId)) return
    const global = await repo.obtenerSucursalGlobal(sucursalId)
    if (global && global.empresaId !== empresaId) throw erroresEstancia.accesoDenegado()
    throw erroresEstancia.sucursalNoEncontrada()
  }

  async function verificarAccesoEspacio(
    empresaId: string,
    espacioId: string,
  ): Promise<Espacio> {
    const espacio = await repo.obtenerEspacio(empresaId, espacioId)
    if (espacio) return espacio
    const global = await repo.obtenerEspacioGlobal(espacioId)
    if (global && global.empresaId !== empresaId) throw erroresEstancia.accesoDenegado()
    throw erroresEstancia.espacioNoEncontrado()
  }

  async function verificarAccesoEstancia(
    empresaId: string,
    estanciaId: string,
  ): Promise<Estancia> {
    const estancia = await repo.buscarPorId(empresaId, estanciaId)
    if (estancia) return estancia
    const global = await repo.obtenerEstanciaGlobal(estanciaId)
    if (global && global.empresaId !== empresaId) throw erroresEstancia.accesoDenegado()
    throw erroresEstancia.estanciaNoEncontrada()
  }

  /**
   * Resuelve la sucursal de operación: un OPERADOR siempre trabaja sobre su
   * sucursal asignada; un ADMINISTRADOR elige la sucursal en cada operación.
   */
  function resolverSucursalOperacion(usuario: PayloadJwt, sucursalSolicitada?: string): string {
    if (usuario.rol === 'OPERADOR') {
      if (!usuario.sucursalId) throw erroresEstancia.accesoDenegado()
      return usuario.sucursalId
    }
    if (!sucursalSolicitada) throw erroresEstancia.sucursalNoEncontrada()
    return sucursalSolicitada
  }

  async function registrarEntrada(
    usuario: PayloadJwt,
    datos: DatosEntrada,
    sucursalSolicitada?: string,
  ): Promise<Estancia> {
    verificarRol(usuario)
    if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
    const sucursalId = resolverSucursalOperacion(usuario, sucursalSolicitada)
    await verificarAccesoSucursal(usuario.empresaId, sucursalId)

    const espacio = await verificarAccesoEspacio(usuario.empresaId, datos.espacioId)
    if (espacio.sucursalId !== sucursalId) throw erroresEstancia.accesoDenegado()
    if (espacio.estado !== 'DISPONIBLE') throw erroresEstancia.espacioNoDisponible()

    const placa = datos.placa.trim().toUpperCase()
    const activaExistente = await repo.buscarActivaPorPlaca(usuario.empresaId, sucursalId, placa)
    if (activaExistente) throw erroresEstancia.placaActivaExistente()

    const tipoVehiculo = datos.tipoVehiculo ?? espacio.tipoVehiculo
    const creada = await repo.crearEstanciaEntrada(
      usuario.empresaId,
      sucursalId,
      usuario.sub,
      { ...datos, placa },
      tipoVehiculo,
    )
    if (!creada) throw erroresEstancia.espacioNoDisponible()
    return creada
  }

  async function registrarSalida(
    usuario: PayloadJwt,
    estanciaId: string,
  ): Promise<ResultadoSalida> {
    verificarRol(usuario)
    if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()

    const estancia = await verificarAccesoEstancia(usuario.empresaId, estanciaId)
    if (
      usuario.rol === 'OPERADOR' &&
      (!estancia.sucursalId || estancia.sucursalId !== usuario.sucursalId)
    ) {
      throw erroresEstancia.accesoDenegado()
    }
    if (estancia.estado !== 'ACTIVA') throw erroresEstancia.estanciaYaCerrada()

    const tarifa = await repo.encontrarTarifa(
      usuario.empresaId,
      estancia.sucursalId,
      estancia.tipoVehiculo,
    )
    if (!tarifa) throw erroresEstancia.tarifaNoDisponible()

    const salidaAt = Date.now()
    const duracion = salidaAt - new Date(estancia.entradaAt).getTime()
    const montoCalculado = calcularImporte(
      tarifa.tipoCalculo,
      tarifa.monto,
      tarifa.toleranciaMinutos,
      duracion,
    )

    const cerrada = await repo.cerrarEstancia(usuario.empresaId, estanciaId, usuario.sub)
    if (!cerrada) throw erroresEstancia.estanciaYaCerrada()

    return { estancia: cerrada, montoCalculado, duracion }
  }

  async function listarActivas(empresaId: string, sucursalId: string): Promise<Estancia[]> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.listarActivas(empresaId, sucursalId)
  }

  async function listarHistorial(
    empresaId: string,
    filtros: FiltrosHistorial,
  ): Promise<ResultadoHistorial> {
    await verificarAccesoSucursal(empresaId, filtros.sucursalId)
    return repo.listar(empresaId, filtros)
  }

  async function buscarPorPlaca(
    empresaId: string,
    sucursalId: string,
    placa: string,
  ): Promise<Estancia[]> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.listarPorPlaca(empresaId, sucursalId, placa.trim().toUpperCase())
  }

  return {
    registrarEntrada,
    registrarSalida,
    listarActivas,
    listarHistorial,
    buscarPorPlaca,
  }
}