import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../../i18n/es'
import { BotonPrimario, CampoFormulario, IndicadorCarga } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Espacio, TipoVehiculo } from '../../sucursal/servicio'
import { servicioSucursal, type ZonaEnMapa } from '../../sucursal/servicio'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'
import { servicioEstancia } from '../../estancia/servicio'
import { useSucursal } from '../../sucursal/contexto-sucursal'

const CLAVE_TOKEN = 'parkflow_token'
const TIPOS: TipoVehiculo[] = ['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

interface Duplicado {
  placa: string
  espacioId: string
  entradaAt: string
}

type Paso = 1 | 2 | 3

/** Wizard de entrada (decisión de unificación): Identificación → Asignación → Confirmación. */
export function OperacionEntrada() {
  const { sucursalId, sucursal } = useSucursal()
  const base =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? '/admin'
      : '/operador'
  const [paso, setPaso] = useState<Paso>(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()

  const [placa, setPlaca] = useState('')
  const [tipo, setTipo] = useState<TipoVehiculo>('AUTOMOVIL')
  const [duplicado, setDuplicado] = useState<Duplicado | undefined>()
  const [verificando, setVerificando] = useState(false)

  const [mapa, setMapa] = useState<ZonaEnMapa[]>([])
  const [espacioId, setEspacioId] = useState('')
  const [auto, setAuto] = useState(true)

  const [confirmando, setConfirmando] = useState(false)
  const [comprobante, setComprobante] = useState<string | undefined>()

  useEffect(() => {
    const token = obtenerToken()
    if (!token || !sucursalId) {
      setCargando(false)
      return
    }
    const cargarMapa = async () => {
      try {
        const { zonaEnMapa } = await servicioSucursal.obtenerMapa(sucursalId, token)
        setMapa(zonaEnMapa)
      } catch (err) {
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      } finally {
        setCargando(false)
      }
    }
    cargarMapa()
  }, [sucursalId])

  const zonas = useMemo(() => {
    const zMap = new Map<string, string>()
    mapa.forEach((z) => z.espacios.forEach((e) => zMap.set(e.id, z.zona.nombre)))
    return zMap
  }, [mapa])

  const compatibles = useMemo(
    () =>
      mapa
        .flatMap((z) => z.espacios)
        .filter((e) => e.estado === 'DISPONIBLE' && e.tipoVehiculo === tipo),
    [mapa, tipo],
  )
  const codigosPorEspacio = useMemo(() => {
    const m = new Map<string, string>()
    mapa.forEach((z) => z.espacios.forEach((e) => m.set(e.id, e.codigo)))
    return m
  }, [mapa])

  const espacioSeleccionado = useMemo(
    () => compatibles.find((e) => e.id === espacioId) ?? compatibles[0],
    [espacioId, compatibles],
  )

  async function verificarYAvanzar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const token = obtenerToken()
    if (!token || !sucursalId) return
    if (!placa.trim()) return
    setVerificando(true)
    try {
      const { estancias } = await servicioEstancia.buscarPorPlaca(
        placa.trim().toUpperCase(),
        sucursalId,
        token,
      )
      const activa = estancias.find((s) => s.estado === 'ACTIVA')
      if (activa) {
        setDuplicado({
          placa: activa.placa,
          espacioId: activa.espacioId,
          entradaAt: activa.entradaAt,
        })
        return
      }
      setDuplicado(undefined)
      setEspacioId(compatibles[0]?.id ?? '')
      setPaso(2)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setVerificando(false)
    }
  }

  async function confirmarEntrada() {
    const token = obtenerToken()
    if (!token || !sucursalId || !espacioSeleccionado) {
      setError(t.errorCarga)
      return
    }
    setConfirmando(true)
    try {
      await servicioEstancia.registrarEntrada(
        {
          espacioId: espacioSeleccionado.id,
          placa: placa.trim().toUpperCase(),
          tipoVehiculo: tipo,
        },
        sucursalId,
        token,
      )
      setComprobante(placa.trim().toUpperCase())
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setConfirmando(false)
    }
  }

  if (cargando) return <IndicadorCarga />
  if (error) return <p className="text-sm text-estado-ocupado" role="alert">{error}</p>

  if (comprobante) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-borde bg-superficie p-8 text-center shadow-tarjeta">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-estado-disponible text-2xl font-bold text-white">
          ✓
        </div>
        <h1 className="mt-4 text-xl font-bold text-texto-principal">
          {t.entradaRegistradaComprobante}
        </h1>
        <dl className="mt-6 grid gap-3 rounded-lg bg-secundario p-4 text-sm text-left">
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.placa}</dt>
            <dd className="font-semibold text-texto-principal">{comprobante}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.tipoVehiculo}</dt>
            <dd className="font-semibold text-texto-principal">{tipoVehiculoEtiqueta[tipo]}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.sucursal}</dt>
            <dd className="font-semibold text-texto-principal">{sucursal?.nombre}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.espacioCodigo}</dt>
            <dd className="font-semibold text-texto-principal">
              {espacioSeleccionado?.codigo ?? '—'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.entrada}</dt>
            <dd className="font-semibold text-texto-principal">
              {new Date().toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-center gap-3">
          <BotonPrimario onClick={() => {
            setComprobante(undefined)
            setPaso(1)
            setPlaca('')
            setDuplicado(undefined)
          }}>
            {t.registrarOtraEntrada}
          </BotonPrimario>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to={`${base}/operacion`} className="text-sm text-turquesa hover:underline">
            ← {t.operacion}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-texto-principal">{t.registrarEntrada}</h1>
        </div>
        <ApuntadorPasos pasos={3} actual={paso} />
      </header>

      <div className="grid gap-0.5 overflow-hidden rounded-xl border border-borde bg-superficie shadow-tarjeta">
        <div
          className="h-1 bg-turquesa transition-all"
          style={{ width: `${(paso / 3) * 100}%` }}
        />
        <div className="p-6">
          {paso === 1 && (
            <form onSubmit={verificarYAvanzar} className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoIdentificacion}</h2>
              <CampoFormulario
                name="placa"
                etiqueta={t.placa}
                required
                value={placa}
                onChange={(e) => setPlaca(e.target.value.toUpperCase().slice(0, 12))}
              />
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-texto-principal">{t.tipoVehiculo}</span>
                <select
                  className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoVehiculo)}
                >
                  {TIPOS.map((tv) => (
                    <option key={tv} value={tv}>
                      {tipoVehiculoEtiqueta[tv]}
                    </option>
                  ))}
                </select>
              </label>

              {duplicado && (
                <div className="rounded-lg border border-estado-ocupado/30 bg-estado-ocupado/5 p-4 text-sm">
                  <p className="font-semibold text-estado-ocupado">{t.placaActivaDuplicada}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-3">
                    <div>
                      <dt className="text-texto-secundario">{t.placa}</dt>
                      <dd className="font-semibold text-texto-principal">{duplicado.placa}</dd>
                    </div>
                    <div>
                      <dt className="text-texto-secundario">{t.espacioCodigo}</dt>
                      <dd className="font-semibold text-texto-principal">
                        {codigosPorEspacio.get(duplicado.espacioId) ?? '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-texto-secundario">{t.entrada}</dt>
                      <dd className="font-semibold text-texto-principal">
                        {new Date(duplicado.entradaAt).toLocaleTimeString('es-PE', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}

              <div className="flex justify-end">
                <BotonPrimario type="submit" disabled={verificando || !placa.trim()}>
                  {verificando ? t.cargando : t.continuar}
                </BotonPrimario>
              </div>
            </form>
          )}

          {paso === 2 && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoAsignacion}</h2>
              <div className="flex flex-wrap gap-3">
                <BotonPrimario
                  variante={auto ? 'principal' : 'secundario'}
                  onClick={() => setAuto(true)}
                >
                  {t.asignarAutomaticamente}
                </BotonPrimario>
                <BotonPrimario
                  variante={!auto ? 'principal' : 'secundario'}
                  onClick={() => setAuto(false)}
                >
                  {t.seleccionarManual}
                </BotonPrimario>
              </div>

              {compatibles.length === 0 ? (
                <div className="rounded-lg border border-estado-ocupado/30 bg-estado-ocupado/5 p-4">
                  <p className="font-semibold text-estado-ocupado">{t.estacionamientoLleno}</p>
                  <p className="mt-1 text-sm text-texto-secundario">{t.sinEspaciosDisponibles}</p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-texto-secundario">
                    {t.espaciosCompatibles}: {compatibles.length}
                  </p>
                  {auto ? (
                    <EspacioCard espacio={espacioSeleccionado!} zona={zonas.get(espacioSeleccionado!.id) ?? ''} />
                  ) : (
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {compatibles.map((e) => (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => setEspacioId(e.id)}
                          className={`rounded-lg border p-3 text-left text-sm transition ${
                            e.id === espacioId
                              ? 'border-turquesa bg-turquesa/5'
                              : 'border-borde bg-fondo hover:border-acero'
                          }`}
                        >
                          <span className="font-bold text-texto-principal">{e.codigo}</span>
                          <span className="block text-xs text-texto-secundario">
                            {zonas.get(e.id) ?? ''} · {tipoVehiculoEtiqueta[e.tipoVehiculo]}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              <div className="flex justify-between">
                <BotonPrimario variante="secundario" onClick={() => setPaso(1)}>
                  {t.anterior}
                </BotonPrimario>
                <BotonPrimario
                  onClick={() => setPaso(3)}
                  disabled={compatibles.length === 0}
                >
                  {t.continuar}
                </BotonPrimario>
              </div>
            </div>
          )}

          {paso === 3 && espacioSeleccionado && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoConfirmacion}</h2>
              <dl className="grid gap-3 rounded-lg bg-secundario p-4 text-sm sm:grid-cols-2">
                <ResumenFila etiqueta={t.placa} valor={placa} />
                <ResumenFila etiqueta={t.tipoVehiculo} valor={tipoVehiculoEtiqueta[tipo]} />
                <ResumenFila etiqueta={t.sucursal} valor={sucursal?.nombre ?? '—'} />
                <ResumenFila etiqueta={t.zona} valor={zonas.get(espacioSeleccionado.id) ?? '—'} />
                <ResumenFila etiqueta={t.espacioCodigo} valor={espacioSeleccionado.codigo} />
                <ResumenFila
                  etiqueta={t.entrada}
                  valor={new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                />
              </dl>
              <div className="flex justify-between">
                <BotonPrimario variante="secundario" onClick={() => setPaso(2)} disabled={confirmando}>
                  {t.anterior}
                </BotonPrimario>
                <BotonPrimario onClick={confirmarEntrada} disabled={confirmando}>
                  {confirmando ? t.cargando : t.confirmarEntrada}
                </BotonPrimario>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function EspacioCard({ espacio, zona }: { espacio: Espacio; zona: string }) {
  return (
    <div className="rounded-lg border border-borde bg-fondo p-4 text-sm">
      <p className="text-xs text-texto-secundario">{t.espacioSugerido}</p>
      <p className="text-xl font-bold text-turquesa">{espacio.codigo}</p>
      <p className="text-texto-secundario">{zona} · {tipoVehiculoEtiqueta[espacio.tipoVehiculo]}</p>
    </div>
  )
}

function ResumenFila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-texto-secundario">{etiqueta}</dt>
      <dd className="font-semibold text-texto-principal">{valor}</dd>
    </div>
  )
}

function ApuntadorPasos({ pasos, actual }: { pasos: number; actual: number }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {Array.from({ length: pasos }, (_, i) => i + 1).map((n) => (
        <span
          key={n}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
            n === actual ? 'bg-turquesa text-white' : 'bg-secundario text-texto-secundario'
          }`}
        >
          {n}
        </span>
      ))}
    </div>
  )
}
