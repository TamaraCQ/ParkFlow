import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import {
  BotonPrimario,
  CampoFormulario,
  IndicadorCarga,
  Modal,
  TablaDatos,
  useToast,
} from '../../components/ui'
import { useAuth } from '../../auth/auth-context'
import { ErrorApiCliente } from '../../lib/api'
import { cn } from '../../lib/cn'
import type { Sucursal, ZonaEnMapa, TipoVehiculo } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'
import type { Estancia, EstadoEstancia, ResultadoSalida } from '../../estancia/servicio'
import { servicioEstancia } from '../../estancia/servicio'
import {
  estadoEstanciaEtiqueta,
  formatearDuracion,
  formatearFechaHora,
  formatearMoneda,
} from '../../estancia/etiquetas'
import type { MetodoPago } from '../../caja/servicio'
import { servicioCaja } from '../../caja/servicio'
import { metodoPagoEtiqueta } from '../../caja/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'
const CLAVE_COBRO_PENDIENTE = 'parkflow_cobro_pendiente'
const LIMITE_HISTORIAL = 10

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

const TIPOS_VEHICULO: TipoVehiculo[] = ['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']

interface FiltrosHistorialForm {
  placa: string
  estado: EstadoEstancia | ''
  desde: string
  hasta: string
}

const filtrosVacios: FiltrosHistorialForm = {
  placa: '',
  estado: '',
  desde: '',
  hasta: '',
}

function recuperarCobroPendiente(): ResultadoSalida | undefined {
  const guardado = sessionStorage.getItem(CLAVE_COBRO_PENDIENTE)
  if (!guardado) return undefined
  try {
    return JSON.parse(guardado) as ResultadoSalida
  } catch {
    sessionStorage.removeItem(CLAVE_COBRO_PENDIENTE)
    return undefined
  }
}

/** Pantalla de operación: registro de entrada y salida de vehículos (Fase 6). */
export function Operacion() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { mostrarToast } = useToast()
  const esAdministrador = usuario?.rol === 'ADMINISTRADOR'

  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalId, setSucursalId] = useState('')
  const [sucursalNombre, setSucursalNombre] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()

  const [activas, setActivas] = useState<Estancia[]>([])
  const [mapa, setMapa] = useState<ZonaEnMapa[]>([])
  const [placaEntrada, setPlacaEntrada] = useState('')
  const [espacioSeleccionado, setEspacioSeleccionado] = useState('')
  const [tipoVehiculoEntrada, setTipoVehiculoEntrada] = useState<TipoVehiculo>('AUTOMOVIL')
  const [registrandoEntrada, setRegistrandoEntrada] = useState(false)

  const [placaBusqueda, setPlacaBusqueda] = useState('')
  const [buscandoPlaca, setBuscandoPlaca] = useState(false)

  const [estanciaSalida, setEstanciaSalida] = useState<Estancia | undefined>()
  const [resultadoSalida, setResultadoSalida] = useState<ResultadoSalida | undefined>(
    recuperarCobroPendiente,
  )
  const [guardandoSalida, setGuardandoSalida] = useState(false)
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('EFECTIVO')
  const [cobrando, setCobrando] = useState(false)
  const [turnoRequerido, setTurnoRequerido] = useState(false)

  const [filtros, setFiltros] = useState<FiltrosHistorialForm>(filtrosVacios)
  const [historial, setHistorial] = useState<Estancia[]>([])
  const [historialTotal, setHistorialTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [cargandoHistorial, setCargandoHistorial] = useState(false)

  useEffect(() => {
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    const preparar = async () => {
      try {
        const { sucursales: lista } = await servicioSucursal.listar(token)
        setSucursales(lista)
        if (usuario?.rol === 'OPERADOR') {
          if (!usuario.sucursalId) {
            setError(t.errorCarga)
            setCargando(false)
            return
          }
          setSucursalId(usuario.sucursalId)
          setSucursalNombre(lista.find((s) => s.id === usuario.sucursalId)?.nombre ?? '')
        } else if (lista[0]) {
          setSucursalId(lista[0].id)
          setSucursalNombre(lista[0].nombre)
        }
      } catch (err) {
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      } finally {
        setCargando(false)
      }
    }
    preparar()
  }, [usuario])

  async function cargarDatosSucursal(sid: string) {
    const token = obtenerToken()
    if (!token) return
    setCargando(true)
    try {
      const [activasRes, mapaRes, historialRes] = await Promise.all([
        servicioEstancia.listarActivas(sid, token),
        servicioSucursal.obtenerMapa(sid, token),
        servicioEstancia.historial(
          { sucursalId: sid, page: 1, limite: LIMITE_HISTORIAL },
          token,
        ),
      ])
      setActivas(activasRes.estancias)
      setMapa(mapaRes.zonaEnMapa)
      setHistorial(historialRes.estancias)
      setHistorialTotal(historialRes.total)
      setEspacioSeleccionado('')
      setPagina(1)
      setError(undefined)
    } catch (err) {
      setActivas([])
      setMapa([])
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (!sucursalId) return
    cargarDatosSucursal(sucursalId)
  }, [sucursalId])

  async function cargarHistorial(pag: number) {
    const token = obtenerToken()
    if (!token || !sucursalId) return
    setCargandoHistorial(true)
    try {
      const res = await servicioEstancia.historial(
        {
          sucursalId,
          placa: filtros.placa.trim() || undefined,
          estado: filtros.estado || undefined,
          desde: filtros.desde || undefined,
          hasta: filtros.hasta || undefined,
          page: pag,
          limite: LIMITE_HISTORIAL,
        },
        token,
      )
      setHistorial(res.estancias)
      setHistorialTotal(res.total)
      setPagina(pag)
      setError(undefined)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargandoHistorial(false)
    }
  }

  const espaciosDisponibles = mapa.flatMap((z) =>
    z.espacios.filter((e) => e.estado === 'DISPONIBLE'),
  )
  const codigoPorEspacio = new Map<string, string>(
    mapa.flatMap((z) => z.espacios.map((e) => [e.id, e.codigo]) as [string, string][]),
  )
  const totalPaginas = Math.max(1, Math.ceil(historialTotal / LIMITE_HISTORIAL))

  function cambiarSucursal(sid: string) {
    const seleccionada = sucursales.find((s) => s.id === sid)
    setSucursalId(sid)
    setSucursalNombre(seleccionada?.nombre ?? '')
  }

  async function manejarEntrada(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) return
    setRegistrandoEntrada(true)
    try {
      await servicioEstancia.registrarEntrada(
        {
          espacioId: espacioSeleccionado,
          placa: placaEntrada,
          tipoVehiculo: tipoVehiculoEntrada,
        },
        sucursalId,
        token,
      )
      mostrarToast(t.entradaRegistrada, 'éxito')
      setPlacaEntrada('')
      await cargarDatosSucursal(sucursalId)
    } catch (err) {
      mostrarToast(err instanceof ErrorApiCliente ? err.message : t.errorCarga, 'error')
    } finally {
      setRegistrandoEntrada(false)
    }
  }

  async function manejarBuscarPlaca() {
    if (!sucursalId || !placaBusqueda.trim()) return
    const token = obtenerToken()
    if (!token) return
    setBuscandoPlaca(true)
    try {
      const { estancias } = await servicioEstancia.buscarPorPlaca(
        placaBusqueda.trim(),
        sucursalId,
        token,
      )
      const activa = estancias.find((e) => e.estado === 'ACTIVA')
      if (activa) {
        setResultadoSalida(undefined)
        setEstanciaSalida(activa)
      } else {
        mostrarToast(t.sinEstanciaActivaParaPlaca, 'error')
      }
    } catch (err) {
      mostrarToast(err instanceof ErrorApiCliente ? err.message : t.errorCarga, 'error')
    } finally {
      setBuscandoPlaca(false)
    }
  }

  function abrirSalida(estancia: Estancia) {
    setResultadoSalida(undefined)
    setTurnoRequerido(false)
    setEstanciaSalida(estancia)
  }

  async function confirmarSalida() {
    if (!estanciaSalida) return
    const token = obtenerToken()
    if (!token) return
    setGuardandoSalida(true)
    try {
      const resultado = await servicioEstancia.registrarSalida(estanciaSalida.id, token)
      setResultadoSalida(resultado)
      sessionStorage.setItem(CLAVE_COBRO_PENDIENTE, JSON.stringify(resultado))
      setTurnoRequerido(false)
      mostrarToast(t.salidaRegistrada, 'éxito')
      setError(undefined)
      setEstanciaSalida(undefined)
      await cargarDatosSucursal(resultado.estancia.sucursalId)
    } catch (err) {
      setEstanciaSalida(undefined)
      setResultadoSalida(undefined)
      mostrarToast(err instanceof ErrorApiCliente ? err.message : t.errorCarga, 'error')
    } finally {
      setGuardandoSalida(false)
    }
  }

  function cerrarModalSalida() {
    if (resultadoSalida && !window.confirm(t.descartarCobroPendiente)) return
    setEstanciaSalida(undefined)
    setResultadoSalida(undefined)
    sessionStorage.removeItem(CLAVE_COBRO_PENDIENTE)
    setTurnoRequerido(false)
  }

  async function cobrarSalida() {
    if (!resultadoSalida) return
    const token = obtenerToken()
    if (!token) return
    setCobrando(true)
    try {
      await servicioCaja.registrarPago(
        resultadoSalida.estancia.id,
        resultadoSalida.montoCalculado,
        metodoPago,
        token,
      )
      mostrarToast(t.pagoRegistrado, 'éxito')
      setResultadoSalida(undefined)
      sessionStorage.removeItem(CLAVE_COBRO_PENDIENTE)
      setTurnoRequerido(false)
    } catch (err) {
      if (err instanceof ErrorApiCliente && err.codigo === 'TURNO_REQUERIDO') {
        setTurnoRequerido(true)
      } else {
        mostrarToast(err instanceof ErrorApiCliente ? err.message : t.errorCarga, 'error')
      }
    } finally {
      setCobrando(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-texto-principal">
            {t.operacion} {sucursalNombre ? `· ${sucursalNombre}` : ''}
          </h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.operacionSubtitulo}</p>
        </div>
        {esAdministrador && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.seleccionarSucursal}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
              value={sucursalId}
              onChange={(e) => cambiarSucursal(e.target.value)}
            >
              {sucursales.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <div className="flex flex-col gap-6">
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-borde bg-superficie p-5">
              <h2 className="text-base font-bold text-texto-principal">
                {t.registrarEntradaVehiculo}
              </h2>
              <form onSubmit={manejarEntrada} className="mt-4 flex flex-col gap-4">
                <CampoFormulario
                  name="placaEntrada"
                  etiqueta={t.placa}
                  required
                  value={placaEntrada}
                  onChange={(e) => setPlacaEntrada(e.target.value.toUpperCase().slice(0, 12))}
                />
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-texto-principal">
                    {t.seleccionarEspacio}
                  </span>
                  <select
                    className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                    required
                    value={espacioSeleccionado}
                    onChange={(e) => {
                      const elegido = e.target.value
                      setEspacioSeleccionado(elegido)
                      const espacio = espaciosDisponibles.find((es) => es.id === elegido)
                      if (espacio) {
                        setTipoVehiculoEntrada(espacio.tipoVehiculo)
                      }
                    }}
                  >
                    <option value="" disabled>
                      {t.seleccionarEspacio}
                    </option>
                    {espaciosDisponibles.map((espacio) => (
                      <option key={espacio.id} value={espacio.id}>
                        {espacio.codigo} · {tipoVehiculoEtiqueta[espacio.tipoVehiculo]}
                      </option>
                    ))}
                  </select>
                  {espaciosDisponibles.length === 0 && (
                    <p className="text-xs text-texto-secundario">{t.sinEspaciosDisponibles}</p>
                  )}
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-texto-principal">
                    {t.espacioSelTipoVehiculo}
                  </span>
                  <select
                    className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                    value={tipoVehiculoEntrada}
                    onChange={(e) => setTipoVehiculoEntrada(e.target.value as TipoVehiculo)}
                  >
                    {TIPOS_VEHICULO.map((tv) => (
                      <option key={tv} value={tv}>
                        {tipoVehiculoEtiqueta[tv]}
                      </option>
                    ))}
                  </select>
                </label>
                <BotonPrimario type="submit" disabled={registrandoEntrada || espaciosDisponibles.length === 0}>
                  {registrandoEntrada ? t.cargando : t.registrarEntradaVehiculo}
                </BotonPrimario>
              </form>
            </div>

            <div className="rounded-xl border border-borde bg-superficie p-5">
              <h2 className="text-base font-bold text-texto-principal">
                {t.registrarSalidaVehiculo}
              </h2>
              <div className="mt-4 flex gap-3">
                <div className="flex-1">
                  <CampoFormulario
                    name="placaBusqueda"
                    etiqueta={t.placa}
                    value={placaBusqueda}
                    onChange={(e) => setPlacaBusqueda(e.target.value.toUpperCase().slice(0, 12))}
                  />
                </div>
                <div className="flex items-end">
                  <BotonPrimario
                    variante="secundario"
                    onClick={manejarBuscarPlaca}
                    disabled={buscandoPlaca || !placaBusqueda.trim()}
                  >
                    {buscandoPlaca ? t.cargando : t.buscarPlaca}
                  </BotonPrimario>
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <div>
              <h2 className="text-base font-bold text-texto-principal">{t.vehiculosActivos}</h2>
              <p className="text-sm text-texto-secundario">{t.vehiculosActivosSubtitulo}</p>
            </div>
            <TablaDatos<Estancia>
              datos={activas}
              claveFila={(e) => e.id}
              vacio={t.sinEstanciasActivas}
              columnas={[
                {
                  titulo: t.placa,
                  render: (e) => <span className="font-semibold">{e.placa}</span>,
                },
                {
                  titulo: t.espacioCodigo,
                  render: (e) => <span>{codigoPorEspacio.get(e.espacioId) ?? '—'}</span>,
                },
                {
                  titulo: t.tipoVehiculo,
                  render: (e) => <span>{tipoVehiculoEtiqueta[e.tipoVehiculo]}</span>,
                },
                {
                  titulo: t.entrada,
                  render: (e) => <span>{formatearFechaHora(e.entradaAt)}</span>,
                },
                {
                  titulo: t.acciones,
                  render: (e) => (
                    <BotonPrimario variante="secundario" onClick={() => abrirSalida(e)}>
                      {t.registrarSalida}
                    </BotonPrimario>
                  ),
                },
              ]}
            />
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-texto-principal">{t.historialDeEstancias}</h2>
                <p className="text-sm text-texto-secundario">{t.historialDeEstanciasSubtitulo}</p>
              </div>
              <div className="flex flex-wrap items-end gap-3">
                <CampoFormulario
                  name="filtroPlaca"
                  etiqueta={t.placa}
                  value={filtros.placa}
                  onChange={(e) => setFiltros((f) => ({ ...f, placa: e.target.value }))}
                />
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium text-texto-principal">{t.estadoActual}</span>
                  <select
                    className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                    value={filtros.estado}
                    onChange={(e) =>
                      setFiltros((f) => ({
                        ...f,
                        estado: e.target.value as EstadoEstancia | '',
                      }))
                    }
                  >
                    <option value="">{t.todoEstado}</option>
                    <option value="ACTIVA">{estadoEstanciaEtiqueta.ACTIVA}</option>
                    <option value="CERRADA">{estadoEstanciaEtiqueta.CERRADA}</option>
                  </select>
                </label>
                <CampoFormulario
                  name="filtroDesde"
                  etiqueta={t.desde}
                  type="date"
                  value={filtros.desde}
                  onChange={(e) => setFiltros((f) => ({ ...f, desde: e.target.value }))}
                />
                <CampoFormulario
                  name="filtroHasta"
                  etiqueta={t.hasta}
                  type="date"
                  value={filtros.hasta}
                  onChange={(e) => setFiltros((f) => ({ ...f, hasta: e.target.value }))}
                />
                <BotonPrimario variante="secundario" onClick={() => cargarHistorial(1)}>
                  {t.filtrar}
                </BotonPrimario>
              </div>
            </div>

            {cargandoHistorial && <IndicadorCarga />}

            <TablaDatos<Estancia>
              datos={historial}
              claveFila={(e) => e.id}
              vacio={t.sinEstanciasHistorial}
              columnas={[
                {
                  titulo: t.placa,
                  render: (e) => <span className="font-semibold">{e.placa}</span>,
                },
                {
                  titulo: t.espacioCodigo,
                  render: (e) => <span>{codigoPorEspacio.get(e.espacioId) ?? '—'}</span>,
                },
                {
                  titulo: t.entrada,
                  render: (e) => <span>{formatearFechaHora(e.entradaAt)}</span>,
                },
                {
                  titulo: t.salida,
                  render: (e) => <span>{e.salidaAt ? formatearFechaHora(e.salidaAt) : '—'}</span>,
                },
                {
                  titulo: t.estadoActual,
                  render: (e) => <InsigniaEstancia estado={e.estado} />,
                },
              ]}
            />

            <div className="flex items-center justify-between">
              <span className="text-sm text-texto-secundario">
                {t.paginaActualDe} {pagina} / {totalPaginas}
              </span>
              <div className="flex gap-2">
                <BotonPrimario
                  variante="secundario"
                  onClick={() => cargarHistorial(pagina - 1)}
                  disabled={pagina <= 1 || cargandoHistorial}
                >
                  {t.paginaAnterior}
                </BotonPrimario>
                <BotonPrimario
                  variante="secundario"
                  onClick={() => cargarHistorial(pagina + 1)}
                  disabled={pagina >= totalPaginas || cargandoHistorial}
                >
                  {t.paginaSiguiente}
                </BotonPrimario>
              </div>
            </div>
          </section>
        </div>
      )}

      <Modal
        abierto={Boolean(estanciaSalida || resultadoSalida)}
        titulo={t.registrarSalidaVehiculo}
        onCerrar={cerrarModalSalida}
      >
        {resultadoSalida ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-lg bg-secundario p-4 text-sm">
              <p className="font-semibold text-texto-principal">
                {t.vehiculo}: {resultadoSalida.estancia.placa}
              </p>
              <p className="mt-1 text-texto-principal">
                {t.duracionDeEstancia}: {formatearDuracion(resultadoSalida.duracion)}
              </p>
              <p className="mt-1 text-lg font-bold text-turquesa">
                {t.montoCalculado}: {formatearMoneda(resultadoSalida.montoCalculado)}
              </p>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-texto-principal">{t.metodoPago}</span>
              <select
                className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                value={metodoPago}
                onChange={(e) => {
                  setMetodoPago(e.target.value as MetodoPago)
                  setTurnoRequerido(false)
                }}
              >
                {(Object.keys(metodoPagoEtiqueta) as MetodoPago[]).map((metodo) => (
                  <option key={metodo} value={metodo}>{metodoPagoEtiqueta[metodo]}</option>
                ))}
              </select>
            </label>
            {turnoRequerido && (
              <div className="rounded-lg border border-estado-ocupado/30 bg-estado-ocupado/5 p-3">
                <p className="text-sm text-estado-ocupado" role="alert">{t.turnoRequeridoCobro}</p>
                <BotonPrimario
                  className="mt-3"
                  variante="secundario"
                  onClick={() => navigate(esAdministrador ? '/admin/turnos' : '/operador/caja')}
                >
                  {t.irACaja}
                </BotonPrimario>
              </div>
            )}
            <div className="flex justify-end gap-3">
              <BotonPrimario
                variante="secundario"
                onClick={cerrarModalSalida}
                disabled={cobrando}
              >
                {t.cancelar}
              </BotonPrimario>
              <BotonPrimario onClick={cobrarSalida} disabled={cobrando}>
                {cobrando ? t.cobrando : t.cobrar}
              </BotonPrimario>
            </div>
          </div>
        ) : (
          estanciaSalida && (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-texto-secundario">
                {t.confirmarSalidaMensaje} <span className="font-semibold text-texto-principal">{estanciaSalida.placa}</span>
                {estanciaSalida.sucursalId ? ` (${codigoPorEspacio.get(estanciaSalida.espacioId) ?? '—'})` : ''}.
              </p>
              <div className="flex justify-end gap-3">
                <BotonPrimario
                  variante="secundario"
                  onClick={() => setEstanciaSalida(undefined)}
                  disabled={guardandoSalida}
                >
                  {t.cancelar}
                </BotonPrimario>
                <BotonPrimario onClick={confirmarSalida} disabled={guardandoSalida}>
                  {guardandoSalida ? t.cargando : t.confirmar}
                </BotonPrimario>
              </div>
            </div>
          )
        )}
      </Modal>
    </div>
  )
}

function InsigniaEstancia({ estado }: { estado: EstadoEstancia }) {
  const activa = estado === 'ACTIVA'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        activa ? 'bg-estado-ocupado/10 text-estado-ocupado' : 'bg-estado-disponible/10 text-estado-disponible',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('h-1.5 w-1.5 rounded-full', activa ? 'bg-estado-ocupado' : 'bg-estado-disponible')}
      />
      {estadoEstanciaEtiqueta[estado]}
    </span>
  )
}
