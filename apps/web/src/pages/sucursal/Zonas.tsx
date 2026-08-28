import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { t } from '../../i18n/es'
import {
  BotonPrimario,
  CampoFormulario,
  IndicadorCarga,
  Modal,
  TablaDatos,
  useToast,
} from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal, Zona, TipoVehiculo, ZonaEnMapa } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

/** Página de zonas de una sucursal con creación de espacios (Fase 4). */
export function Zonas() {
  const { id: sucursalId } = useParams<{ id: string }>()
  const { mostrarToast } = useToast()
  const [sucursal, setSucursal] = useState<Sucursal | undefined>()
  const [zonas, setZonas] = useState<Zona[]>([])
  const [mapa, setMapa] = useState<ZonaEnMapa[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()

  const [modalZona, setModalZona] = useState(false)
  const [zonaEditando, setZonaEditando] = useState<Zona | undefined>()
  const [nombreZona, setNombreZona] = useState('')
  const [guardandoZona, setGuardandoZona] = useState(false)

  const [modalEspacios, setModalEspacios] = useState(false)
  const [zonaEspacios, setZonaEspacios] = useState<Zona | undefined>()
  const [cantidad, setCantidad] = useState('5')
  const [codigoInicio, setCodigoInicio] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo>('AUTOMOVIL')
  const [guardandoEspacios, setGuardandoEspacios] = useState(false)

  async function cargar() {
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    try {
      const [{ sucursal: s, zonas: lista }, { zonaEnMapa }] = await Promise.all([
        servicioSucursal.obtener(sucursalId, token),
        servicioSucursal.obtenerMapa(sucursalId, token),
      ])
      setSucursal(s)
      setZonas(lista)
      setMapa(zonaEnMapa)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId])

  function contarEspacios(zonaId: string): number {
    const z = mapa.find((m) => m.zona.id === zonaId)
    return z ? z.espacios.length : 0
  }

  function abrirNuevaZona() {
    setZonaEditando(undefined)
    setNombreZona('')
    setModalZona(true)
  }

  function abrirEdicionZona(zona: Zona) {
    setZonaEditando(zona)
    setNombreZona(zona.nombre)
    setModalZona(true)
  }

  async function manejarGuardarZona(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) return
    setGuardandoZona(true)
    try {
      if (zonaEditando) {
        await servicioSucursal.actualizarZona(zonaEditando.id, nombreZona, token)
        mostrarToast(t.zonaActualizada, 'éxito')
      } else {
        await servicioSucursal.crearZona(sucursalId, nombreZona, token)
        mostrarToast(t.zonaCreada, 'éxito')
      }
      setModalZona(false)
      setCargando(true)
      await cargar()
    } catch (err) {
      setModalZona(false)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setGuardandoZona(false)
    }
  }

  function abrirEspacios(zona: Zona) {
    setZonaEspacios(zona)
    setCantidad('5')
    setCodigoInicio(`${zona.nombre}-01`)
    setTipoVehiculo('AUTOMOVIL')
    setModalEspacios(true)
  }

  async function manejarCrearEspacios(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!zonaEspacios) return
    const token = obtenerToken()
    if (!token) return
    setGuardandoEspacios(true)
    try {
      const res = await servicioSucursal.crearEspacios(
        zonaEspacios.id,
        { cantidad: Number(cantidad) || 1, codigoInicio, tipoVehiculo },
        token,
      )
      mostrarToast(`${t.espaciosCreados} (${res.espacios.length})`, 'éxito')
      setModalEspacios(false)
      setCargando(true)
      await cargar()
    } catch (err) {
      setModalEspacios(false)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setGuardandoEspacios(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin/sucursales" className="text-sm text-turquesa hover:underline">
            ← {t.secuenciaSucursales}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-texto-principal">
            {t.listaZonas} {sucursal ? `· ${sucursal.nombre}` : ''}
          </h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.zonasSubtitulo}</p>
        </div>
        {sucursal && (
          <div className="flex gap-2">
            <Link to={`/admin/sucursales/${sucursal.id}/mapa`}>
              <BotonPrimario variante="secundario">{t.verMapa}</BotonPrimario>
            </Link>
            <BotonPrimario onClick={abrirNuevaZona}>{t.crearZona}</BotonPrimario>
          </div>
        )}
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <TablaDatos<Zona>
          datos={zonas}
          claveFila={(z) => z.id}
          vacio={t.sinZonas}
          columnas={[
            {
              titulo: t.nombreZona,
              render: (z) => <span className="font-semibold">{z.nombre}</span>,
            },
            {
              titulo: t.espaciosDeSucursal,
              render: (z) => <span>{contarEspacios(z.id)}</span>,
            },
            {
              titulo: t.acciones,
              render: (z) => (
                <div className="flex gap-3">
                  <BotonPrimario variante="terciario" onClick={() => abrirEspacios(z)}>
                    {t.agregarEspacios}
                  </BotonPrimario>
                  <BotonPrimario variante="secundario" onClick={() => abrirEdicionZona(z)}>
                    {t.editar}
                  </BotonPrimario>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal abierto={modalZona} titulo={zonaEditando ? t.editarZona : t.crearZona} onCerrar={() => setModalZona(false)}>
        <form onSubmit={manejarGuardarZona} className="flex flex-col gap-4">
          <CampoFormulario
            name="zona"
            etiqueta={t.nombreZona}
            required
            value={nombreZona}
            onChange={(e) => setNombreZona(e.target.value)}
          />
          <div className="flex justify-end gap-3">
            <BotonPrimario variante="secundario" type="button" onClick={() => setModalZona(false)}>
              {t.cancelar}
            </BotonPrimario>
            <BotonPrimario type="submit" disabled={guardandoZona}>
              {t.guardar}
            </BotonPrimario>
          </div>
        </form>
      </Modal>

      <Modal
        abierto={modalEspacios}
        titulo={`${t.agregarEspacios} ${zonaEspacios ? `· ${zonaEspacios.nombre}` : ''}`}
        onCerrar={() => setModalEspacios(false)}
      >
        <form onSubmit={manejarCrearEspacios} className="flex flex-col gap-4">
          <p className="text-sm text-texto-secundario">{t.espaciosSubtitulo}</p>
          <CampoFormulario
            name="cantidad"
            etiqueta={t.cantidadEspacios}
            type="number"
            min={1}
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />
          <CampoFormulario
            name="codigoInicio"
            etiqueta={t.codigoInicio}
            required
            value={codigoInicio}
            onChange={(e) => setCodigoInicio(e.target.value)}
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.tipoVehiculo}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
              value={tipoVehiculo}
              onChange={(e) => setTipoVehiculo(e.target.value as TipoVehiculo)}
            >
              {(Object.keys(tipoVehiculoEtiqueta) as TipoVehiculo[]).map((tv) => (
                <option key={tv} value={tv}>
                  {tipoVehiculoEtiqueta[tv]}
                </option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-3">
            <BotonPrimario variante="secundario" type="button" onClick={() => setModalEspacios(false)}>
              {t.cancelar}
            </BotonPrimario>
            <BotonPrimario type="submit" disabled={guardandoEspacios}>
              {t.crearEspacios}
            </BotonPrimario>
          </div>
        </form>
      </Modal>
    </div>
  )
}
