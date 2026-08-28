import { erroresTarifa } from './errores'
import type { RepositorioTarifa } from './repositorio-tarifa'
import type { Tarifa, DatosNuevaTarifa } from '../domain/tarifa'

export type ServicioTarifa = ReturnType<typeof crearServicioTarifa>

export function crearServicioTarifa(repo: RepositorioTarifa) {
  async function verificarAccesoSucursal(
    empresaId: string,
    sucursalId: string,
  ): Promise<void> {
    if (await repo.verificarSucursal(empresaId, sucursalId)) return
    const global = await repo.obtenerSucursalGlobal(sucursalId)
    if (global && global.empresaId !== empresaId) throw erroresTarifa.accesoDenegado()
    throw erroresTarifa.sucursalNoEncontrada()
  }

  function verificarRol(rol: string): void {
    if (rol !== 'ADMINISTRADOR' && rol !== 'SUPERADMIN') {
      throw erroresTarifa.rolNoPermitido()
    }
  }

  async function validarNombreLibre(
    empresaId: string,
    sucursalId: string,
    nombre: string,
    excluirTarifaId?: string,
  ): Promise<void> {
    const existente = await repo.encontrarActivaPorNombre(
      empresaId,
      sucursalId,
      nombre,
      excluirTarifaId,
    )
    if (existente) throw erroresTarifa.nombreEnUso(nombre)
  }

  /**
   * Crea una tarifa.
   * Regla de unicidad: solo puede existir UNA tarifa activa por
   * (sucursalId, tipoVehiculo, tipoCalculo). Si ya existe una activa,
   * se rechaza con TARIFA_ACTIVA_EXISTENTE salvo que se pida
   * `reemplazar = true`, en cuyo caso se desactiva la anterior.
   */
  async function createTarifa(
    empresaId: string,
    sucursalId: string,
    datos: DatosNuevaTarifa,
    reemplazar = false,
  ): Promise<Tarifa> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    await validarNombreLibre(empresaId, sucursalId, datos.nombre)

    const existente = await repo.encontrarActivaPorClave(
      empresaId,
      sucursalId,
      datos.tipoVehiculo,
      datos.tipoCalculo,
    )
    if (existente && !reemplazar) {
      throw erroresTarifa.tarifaActivaExistente()
    }
    if (existente && reemplazar) {
      await repo.desactivarTarifa(empresaId, existente.id)
    }
    return repo.crearTarifa(empresaId, sucursalId, datos)
  }

  async function updateTarifa(
    empresaId: string,
    sucursalId: string,
    tarifaId: string,
    datos: Partial<DatosNuevaTarifa>,
  ): Promise<Tarifa> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    const actual = await repo.obtenerTarifa(empresaId, tarifaId)
    if (!actual) throw erroresTarifa.tarifaNoEncontrada()

    if (datos.nombre !== undefined && datos.nombre !== actual.nombre) {
      await validarNombreLibre(empresaId, sucursalId, datos.nombre, tarifaId)
    }

    const nuevoTipoVehiculo = datos.tipoVehiculo ?? actual.tipoVehiculo
    const nuevoTipoCalculo = datos.tipoCalculo ?? actual.tipoCalculo
    if (
      nuevoTipoVehiculo !== actual.tipoVehiculo ||
      nuevoTipoCalculo !== actual.tipoCalculo
    ) {
      const conflicto = await repo.encontrarActivaPorClave(
        empresaId,
        sucursalId,
        nuevoTipoVehiculo,
        nuevoTipoCalculo,
        tarifaId,
      )
      if (conflicto) throw erroresTarifa.tarifaActivaExistente()
    }

    const actualizada = await repo.actualizarTarifa(empresaId, tarifaId, datos)
    if (!actualizada) throw erroresTarifa.tarifaNoEncontrada()
    return actualizada
  }

  async function listTarifas(empresaId: string, sucursalId: string): Promise<Tarifa[]> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.listarTarifas(empresaId, sucursalId)
  }

  async function getTarifa(empresaId: string, tarifaId: string): Promise<Tarifa> {
    const tarifa = await repo.obtenerTarifa(empresaId, tarifaId)
    if (!tarifa) throw erroresTarifa.tarifaNoEncontrada()
    return tarifa
  }

  async function deleteTarifa(empresaId: string, tarifaId: string): Promise<Tarifa> {
    const desactivada = await repo.desactivarTarifa(empresaId, tarifaId)
    if (!desactivada) throw erroresTarifa.tarifaNoEncontrada()
    return desactivada
  }

  return {
    createTarifa,
    updateTarifa,
    listTarifas,
    getTarifa,
    deleteTarifa,
    verificarRol,
  }
}
