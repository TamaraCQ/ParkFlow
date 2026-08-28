import { erroresSucursal } from './errores'
import type { RepositorioSucursal } from './repositorio-sucursal'
import { generarCodigos } from './repositorio-sucursal'
import type {
  Sucursal,
  Zona,
  Espacio,
  DatosNuevaSucursal,
  DatosNuevaZona,
  DatosNuevosEspacios,
  ZonaEnMapa,
} from '../domain/sucursal'

export type ServicioSucursal = ReturnType<typeof crearServicioSucursal>

export function crearServicioSucursal(repo: RepositorioSucursal) {
  async function verificarAccesoSucursal(
    empresaId: string,
    sucursalId: string,
  ): Promise<Sucursal> {
    const sucursal = await repo.obtenerSucursal(empresaId, sucursalId)
    if (sucursal) return sucursal
    const global = await repo.obtenerSucursalGlobal(sucursalId)
    if (global && global.empresaId !== empresaId) {
      throw erroresSucursal.accesoDenegado()
    }
    throw erroresSucursal.sucursalNoEncontrada()
  }

  async function verificarAccesoZona(empresaId: string, zonaId: string): Promise<Zona> {
    const zona = await repo.obtenerZona(empresaId, zonaId)
    if (!zona) throw erroresSucursal.zonaNoEncontrada()
    return zona
  }

  async function verificarLimiteSucursales(empresaId: string): Promise<void> {
    const limite = (await repo.obtenerLimitesPlan(empresaId))?.limiteSucursales
    if (limite === undefined) return
    const actuales = await repo.contarSucursales(empresaId)
    if (actuales + 1 > limite) throw erroresSucursal.limitePlanSuperado()
  }

  async function createSucursal(empresaId: string, datos: DatosNuevaSucursal): Promise<Sucursal> {
    await verificarLimiteSucursales(empresaId)
    return repo.crearSucursal(empresaId, datos)
  }

  async function updateSucursal(
    empresaId: string,
    sucursalId: string,
    datos: Partial<DatosNuevaSucursal>,
  ): Promise<Sucursal> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    const actualizada = await repo.actualizarSucursal(empresaId, sucursalId, datos)
    if (!actualizada) throw erroresSucursal.sucursalNoEncontrada()
    return actualizada
  }

  async function listSucursales(empresaId: string): Promise<Sucursal[]> {
    return repo.listarSucursales(empresaId)
  }

  async function getSucursal(empresaId: string, sucursalId: string): Promise<Sucursal> {
    return verificarAccesoSucursal(empresaId, sucursalId)
  }

  async function createZona(
    empresaId: string,
    sucursalId: string,
    datos: DatosNuevaZona,
  ): Promise<Zona> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.crearZona(empresaId, sucursalId, datos)
  }

  async function updateZona(
    empresaId: string,
    zonaId: string,
    datos: Partial<DatosNuevaZona>,
  ): Promise<Zona> {
    const zona = await verificarAccesoZona(empresaId, zonaId)
    const actualizada = await repo.actualizarZona(empresaId, zona.sucursalId, zonaId, datos)
    if (!actualizada) throw erroresSucursal.zonaNoEncontrada()
    return actualizada
  }

  async function listZonas(empresaId: string, sucursalId: string): Promise<Zona[]> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.listarZonas(empresaId, sucursalId)
  }

  async function createEspacios(
    empresaId: string,
    zonaId: string,
    datos: DatosNuevosEspacios,
  ): Promise<Espacio[]> {
    const zona = await verificarAccesoZona(empresaId, zonaId)
    const sucursalId = zona.sucursalId
    await verificarAccesoSucursal(empresaId, sucursalId)

    const codigos = generarCodigos(datos.codigoInicio, datos.cantidad)
    for (const codigo of codigos) {
      const enUso = await repo.encontrarCodigoEnSucursal(empresaId, sucursalId, codigo)
      if (enUso) throw erroresSucursal.codigoEnUso(codigo)
    }

    const limiteEspacios = (await repo.obtenerLimitesPlan(empresaId))?.limiteEspacios
    if (limiteEspacios !== undefined) {
      const actuales = await repo.contarEspaciosDeSucursal(empresaId, sucursalId)
      if (actuales + datos.cantidad > limiteEspacios) throw erroresSucursal.limitePlanSuperado()
    }

    const creados: Espacio[] = []
    for (const codigo of codigos) {
      creados.push(
        await repo.crearEspacio({
          empresaId,
          sucursalId,
          zonaId,
          codigo,
          tipoVehiculo: datos.tipoVehiculo,
        }),
      )
    }
    return creados
  }

  async function updateEspacioEstado(
    empresaId: string,
    espacioId: string,
    datos: { estado?: Espacio['estado']; codigo?: string; tipoVehiculo?: Espacio['tipoVehiculo'] },
  ): Promise<Espacio> {
    if (datos.codigo) {
      const actual = await repo.obtenerEspacio(empresaId, espacioId)
      if (!actual) throw erroresSucursal.espacioNoEncontrado()
      const enUso = await repo.encontrarCodigoEnSucursal(
        empresaId,
        actual.sucursalId,
        datos.codigo,
        espacioId,
      )
      if (enUso) throw erroresSucursal.codigoEnUso(datos.codigo)
    }
    const actualizado = await repo.actualizarEspacio(empresaId, espacioId, datos)
    if (!actualizado) throw erroresSucursal.espacioNoEncontrado()
    return actualizado
  }

  async function listarEspaciosPorZona(empresaId: string, zonaId: string): Promise<Espacio[]> {
    await verificarAccesoZona(empresaId, zonaId)
    return repo.listarEspaciosDeZona(empresaId, zonaId)
  }

  async function getMapa(empresaId: string, sucursalId: string): Promise<ZonaEnMapa[]> {
    await verificarAccesoSucursal(empresaId, sucursalId)
    return repo.obtenerMapa(empresaId, sucursalId)
  }

  return {
    createSucursal,
    updateSucursal,
    listSucursales,
    getSucursal,
    createZona,
    updateZona,
    listZonas,
    createEspacios,
    updateEspacioEstado,
    listarEspaciosPorZona,
    getMapa,
  }
}
