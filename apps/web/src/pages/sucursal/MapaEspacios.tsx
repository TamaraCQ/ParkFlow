import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { t } from '../../i18n/es'
import { IndicadorCarga, Modal, useToast } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal, ZonaEnMapa, Espacio, EstadoEspacio } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { estadoEspacioColor, estadoEspacioEtiqueta, tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

const ESTADOS: EstadoEspacio[] = ['DISPONIBLE', 'OCUPADO', 'RESERVADO', 'FUERA_DE_SERVICIO']

/** Mapa visual de espacios de una sucursal, coloreados por estado (Fase 4). */
export function MapaEspacios() {
  const { id: sucursalId } = useParams<{ id: string }>()
  const { mostrarToast } = useToast()
  const [sucursal, setSucursal] = useState<Sucursal | undefined>()
  const [mapa, setMapa] = useState<ZonaEnMapa[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [espacioSeleccionado, setEspacioSeleccionado] = useState<Espacio | undefined>()
  const [actualizando, setActualizando] = useState(false)

  async function cargar() {
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    try {
      const [{ sucursal: s }, { zonaEnMapa }] = await Promise.all([
        servicioSucursal.obtener(sucursalId, token),
        servicioSucursal.obtenerMapa(sucursalId, token),
      ])
      setSucursal(s)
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

  async function cambiarEstado(estado: EstadoEspacio) {
    if (!espacioSeleccionado) return
    const token = obtenerToken()
    if (!token) return
    setActualizando(true)
    try {
      await servicioSucursal.actualizarEspacio(espacioSeleccionado.id, { estado }, token)
      mostrarToast(`${espacioSeleccionado.codigo} → ${estadoEspacioEtiqueta[estado]}`, 'éxito')
      setEspacioSeleccionado(undefined)
      setCargando(true)
      await cargar()
    } catch (err) {
      setEspacioSeleccionado(undefined)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setActualizando(false)
    }
  }

  const total = mapa.reduce((acc, z) => acc + z.espacios.length, 0)

  return (
    <div className="flex flex-col gap-6">
      <header>
        <Link to="/admin/sucursales" className="text-sm text-turquesa hover:underline">
          ← {t.secuenciaSucursales}
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-texto-principal">
          {t.mapaEspacios} {sucursal ? `· ${sucursal.nombre}` : ''}
        </h1>
        <p className="mt-1 text-sm text-texto-secundario">
          {total} {t.espaciosDeSucursal}
        </p>
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <>
          <Leyenda />

          <div className="flex flex-col gap-6">
            {mapa.length === 0 ? (
              <p className="text-sm text-texto-secundario">{t.sinEspacios}</p>
            ) : (
              mapa.map(({ zona, espacios }) => (
                <section key={zona.id} className="flex flex-col gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-wide text-texto-principal">
                    {zona.nombre}
                  </h2>
                  {espacios.length === 0 ? (
                    <p className="text-sm text-texto-secundario">{t.sinEspacios}</p>
                  ) : (
                    <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-12">
                      {espacios.map((espacio) => (
                        <button
                          key={espacio.id}
                          type="button"
                          onClick={() => setEspacioSeleccionado(espacio)}
                          className={`flex aspect-square flex-col items-center justify-center rounded-lg border-2 border-fondo text-xs font-bold text-white transition-transform hover:scale-105 ${estadoEspacioColor[espacio.estado]}`}
                          title={`${espacio.codigo} · ${estadoEspacioEtiqueta[espacio.estado]}`}
                        >
                          <span className="drop-shadow-sm">{espacio.codigo}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              ))
            )}
          </div>
        </>
      )}

      <Modal
        abierto={Boolean(espacioSeleccionado)}
        titulo={`${t.espaciosDeSucursal} ${espacioSeleccionado ? `· ${espacioSeleccionado.codigo}` : ''}`}
        onCerrar={() => setEspacioSeleccionado(undefined)}
      >
        {espacioSeleccionado && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 text-sm">
              <p className="text-texto-principal">
                <span className="font-semibold">{t.codigoInicio}:</span> {espacioSeleccionado.codigo}
              </p>
              <p className="text-texto-principal">
                <span className="font-semibold">{t.tipoVehiculo}:</span>{' '}
                {tipoVehiculoEtiqueta[espacioSeleccionado.tipoVehiculo]}
              </p>
              <p className="flex items-center gap-2 text-texto-principal">
                <span className="font-semibold">{t.estadoActual}:</span>{' '}
                <span className={`h-2.5 w-2.5 rounded-full ${estadoEspacioColor[espacioSeleccionado.estado]}`} />
                {estadoEspacioEtiqueta[espacioSeleccionado.estado]}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-texto-secundario">
                {t.cambiarEstado}
              </span>
              <div className="flex flex-wrap gap-2">
                {ESTADOS.map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => cambiarEstado(estado)}
                    disabled={actualizando || estado === espacioSeleccionado.estado}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-40 ${estadoEspacioColor[estado]}`}
                  >
                    {estadoEspacioEtiqueta[estado]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Leyenda() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-borde bg-superficie p-4 text-xs">
      {ESTADOS.map((estado) => (
        <span key={estado} className="flex items-center gap-1.5 text-texto-secundario">
          <span className={`h-3 w-3 rounded ${estadoEspacioColor[estado]}`} />
          {estadoEspacioEtiqueta[estado]}
        </span>
      ))}
    </div>
  )
}
