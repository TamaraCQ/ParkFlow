import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../../i18n/es'
import { BotonPrimario, CampoFormulario } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Estancia, ResultadoSalida } from '../../estancia/servicio'
import { servicioEstancia } from '../../estancia/servicio'
import { formatearDuracion, formatearFechaHora, formatearMoneda } from '../../estancia/etiquetas'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'
import { servicioCaja, type MetodoPago } from '../../caja/servicio'
import { metodoPagoEtiqueta } from '../../caja/etiquetas'
import { useSucursal } from '../../sucursal/contexto-sucursal'

const CLAVE_TOKEN = 'parkflow_token'
const METODOS: MetodoPago[] = ['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN', 'OTRO']

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

type Paso = 1 | 2 | 3 | 4

/** Wizard de salida (decisión de unificación): Buscar → Liquidación → Pago → Autorizar. */
export function OperacionSalida() {
  const { sucursalId, sucursal } = useSucursal()
  const base =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? '/admin'
      : '/operador'

  const [paso, setPaso] = useState<Paso>(1)
  const [placaBusqueda, setPlacaBusqueda] = useState('')
  const [estancia, setEstancia] = useState<Estancia | undefined>()
  const [resultado, setResultado] = useState<ResultadoSalida | undefined>()
  const [buscando, setBuscando] = useState(false)
  const [liquidando, setLiquidando] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [turnoRequerido, setTurnoRequerido] = useState(false)

  const [metodo, setMetodo] = useState<MetodoPago>('EFECTIVO')
  const [montoRecibido, setMontoRecibido] = useState('')
  const [cobrando, setCobrando] = useState(false)
  const [comprobante, setComprobante] = useState<string | undefined>()

  async function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const token = obtenerToken()
    if (!token || !sucursalId || !placaBusqueda.trim()) return
    setBuscando(true)
    setError(undefined)
    setEstancia(undefined)
    setResultado(undefined)
    try {
      const { estancias } = await servicioEstancia.buscarPorPlaca(
        placaBusqueda.trim().toUpperCase(),
        sucursalId,
        token,
      )
      const activa = estancias.find((s) => s.estado === 'ACTIVA')
      if (activa) {
        setEstancia(activa)
        setPaso(2)
      } else {
        setError(t.sinEstanciaActivaParaPlaca)
      }
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setBuscando(false)
    }
  }

  async function liquidar() {
    if (!estancia) return
    const token = obtenerToken()
    if (!token) return
    setLiquidando(true)
    setError(undefined)
    try {
      const res = await servicioEstancia.registrarSalida(estancia.id, token)
      setResultado(res)
      setPaso(3)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setLiquidando(false)
    }
  }

  async function autorizarSalida() {
    if (!resultado) return
    const token = obtenerToken()
    if (!token) return
    setCobrando(true)
    setError(undefined)
    try {
      await servicioCaja.registrarPago(
        resultado.estancia.id,
        resultado.montoCalculado,
        metodo,
        token,
      )
      setComprobante(resultado.estancia.placa)
    } catch (err) {
      if (err instanceof ErrorApiCliente && err.codigo === 'TURNO_REQUERIDO') {
        setTurnoRequerido(true)
      } else {
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      }
    } finally {
      setCobrando(false)
    }
  }

  const monto = resultado?.montoCalculado ?? 0
  const recibido = Number(montoRecibido) || 0
  const vuelto = Math.max(0, recibido - monto)

  if (comprobante) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-borde bg-superficie p-8 text-center shadow-tarjeta">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-estado-disponible text-2xl font-bold text-white">
          ✓
        </div>
        <h1 className="mt-4 text-xl font-bold text-texto-principal">
          {resultado?.montoCalculado ? t.salidaRegistradaComprobante : t.salidaRegistradaComprobante}
        </h1>
        <dl className="mt-6 grid gap-3 rounded-lg bg-secundario p-4 text-sm text-left">
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.placa}</dt>
            <dd className="font-semibold text-texto-principal">{comprobante}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.sucursal}</dt>
            <dd className="font-semibold text-texto-principal">{sucursal?.nombre}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.metodoPago}</dt>
            <dd className="font-semibold text-texto-principal">{metodoPagoEtiqueta[metodo]}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-secundario">{t.totalACobrar}</dt>
            <dd className="font-semibold text-texto-principal">{formatearMoneda(monto)}</dd>
          </div>
        </dl>
        <div className="mt-6 flex justify-center gap-3">
          <BotonPrimario
            onClick={() => {
              setComprobante(undefined)
              setPaso(1)
              setPlacaBusqueda('')
              setEstancia(undefined)
              setResultado(undefined)
              setTurnoRequerido(false)
            }}
          >
            {t.registrarOtraSalida}
          </BotonPrimario>
        </div>
      </div>
    )
  }

  if (turnoRequerido && resultado) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-borde bg-superficie p-8 text-center shadow-tarjeta">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-estado-reservado text-2xl font-bold text-white">
          !
        </div>
        <h1 className="mt-4 text-xl font-bold text-estado-ocupado">{t.pagoPendienteError}</h1>
        <p className="mt-2 text-sm text-texto-secundario">{t.turnoRequeridoCobro}</p>
        <div className="mt-6 flex justify-center gap-3">
          <BotonPrimario
            variante="secundario"
            onClick={() => {
              setTurnoRequerido(false)
              setPaso(1)
              setPlacaBusqueda('')
              setEstancia(undefined)
              setResultado(undefined)
            }}
          >
            {t.cancelar}
          </BotonPrimario>
          <BotonPrimario onClick={() => window.location.assign(base === '/admin' ? '/admin/turnos' : '/operador/caja')}>
            {t.irACaja}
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
          <h1 className="mt-1 text-2xl font-bold text-texto-principal">{t.registrarSalida}</h1>
        </div>
        <ApuntadorPasos pasos={4} actual={paso} />
      </header>

      <div className="grid gap-0.5 overflow-hidden rounded-xl border border-borde bg-superficie shadow-tarjeta">
        <div className="h-1 bg-turquesa transition-all" style={{ width: `${(paso / 4) * 100}%` }} />
        <div className="p-6">
          {paso === 1 && (
            <form onSubmit={buscar} className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoBuscar}</h2>
              <CampoFormulario
                name="placaBusqueda"
                etiqueta={t.buscarPlaca}
                value={placaBusqueda}
                autoFocus
                onChange={(e) => setPlacaBusqueda(e.target.value.toUpperCase().slice(0, 12))}
              />
              {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}
              <div className="flex justify-end">
                <BotonPrimario type="submit" disabled={buscando || !placaBusqueda.trim()}>
                  {buscando ? t.cargando : t.buscarVehiculoOperacion}
                </BotonPrimario>
              </div>
            </form>
          )}

          {paso === 2 && estancia && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoLiquidacion}</h2>
              <dl className="grid gap-3 rounded-lg bg-secundario p-4 text-sm sm:grid-cols-2">
                <ResumenFila etiqueta={t.placa} valor={estancia.placa} />
                <ResumenFila etiqueta={t.tipoVehiculo} valor={tipoVehiculoEtiqueta[estancia.tipoVehiculo]} />
                <ResumenFila etiqueta={t.espacioCodigo} valor="—" />
                <ResumenFila etiqueta={t.entrada} valor={formatearFechaHora(estancia.entradaAt)} />
                <ResumenFila
                  etiqueta={t.horaActual}
                  valor={new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                />
              </dl>
              {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}
              <div className="flex justify-end">
                <BotonPrimario onClick={liquidar} disabled={liquidando}>
                  {liquidando ? t.cargando : t.continuar}
                </BotonPrimario>
              </div>
            </div>
          )}

          {paso === 3 && resultado && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoPago}</h2>
              <div className="rounded-lg bg-secundario p-4 text-sm">
                <p className="flex justify-between">
                  <span className="text-texto-secundario">{t.placa}</span>
                  <span className="font-semibold text-texto-principal">{resultado.estancia.placa}</span>
                </p>
                <p className="mt-2 flex justify-between">
                  <span className="text-texto-secundario">{t.permanencia}</span>
                  <span className="font-semibold text-texto-principal">
                    {formatearDuracion(resultado.duracion)}
                  </span>
                </p>
                <p className="mt-2 flex justify-between text-lg">
                  <span className="text-texto-secundario">{t.montoCalculado}</span>
                  <span className="font-bold text-turquesa">{formatearMoneda(monto)}</span>
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-texto-principal">{t.metodoPago}</span>
                <select
                  className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
                  value={metodo}
                  onChange={(e) => {
                    setMetodo(e.target.value as MetodoPago)
                    setTurnoRequerido(false)
                  }}
                >
                  {METODOS.map((m) => (
                    <option key={m} value={m}>
                      {metodoPagoEtiqueta[m]}
                    </option>
                  ))}
                </select>
              </label>

              {metodo === 'EFECTIVO' && (
                <div className="flex flex-col gap-3 rounded-lg border border-borde p-4">
                  <h3 className="text-sm font-semibold text-texto-principal">{t.pagoEfectivo}</h3>
                  <CampoFormulario
                    name="montoRecibido"
                    etiqueta={t.montoRecibido}
                    type="number"
                    step="0.01"
                    min={0}
                    value={montoRecibido}
                    onChange={(e) => setMontoRecibido(e.target.value)}
                  />
                  <p className="flex justify-between text-sm">
                    <span className="text-texto-secundario">{t.vuelto}</span>
                    <span className="font-semibold text-texto-principal">{formatearMoneda(vuelto)}</span>
                  </p>
                </div>
              )}

              {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

              <div className="flex justify-between">
                <BotonPrimario variante="secundario" onClick={() => setPaso(2)} disabled={cobrando}>
                  {t.anterior}
                </BotonPrimario>
                <BotonPrimario onClick={() => setPaso(4)} disabled={metodo === 'EFECTIVO' && recibido < monto}>
                  {t.continuar}
                </BotonPrimario>
              </div>
            </div>
          )}

          {paso === 4 && resultado && (
            <div className="flex flex-col gap-4">
              <h2 className="text-base font-bold text-texto-principal">{t.pasoAutorizar}</h2>
              <dl className="grid gap-3 rounded-lg bg-secundario p-4 text-sm sm:grid-cols-2">
                <ResumenFila etiqueta={t.placa} valor={resultado.estancia.placa} />
                <ResumenFila etiqueta={t.tipoVehiculo} valor={resultado.estancia.tipoVehiculo} />
                <ResumenFila etiqueta={t.permanencia} valor={formatearDuracion(resultado.duracion)} />
                <ResumenFila etiqueta={t.metodoPago} valor={metodoPagoEtiqueta[metodo]} />
                <ResumenFila etiqueta={t.montoCalculado} valor={formatearMoneda(monto)} />
              </dl>
              {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}
              <div className="flex justify-between">
                <BotonPrimario variante="secundario" onClick={() => setPaso(3)} disabled={cobrando}>
                  {t.anterior}
                </BotonPrimario>
                <BotonPrimario onClick={autorizarSalida} disabled={cobrando}>
                  {cobrando ? t.cargando : t.confirmar}
                </BotonPrimario>
              </div>
            </div>
          )}
        </div>
      </div>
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
