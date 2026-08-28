import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import { useAuth } from '../../auth/auth-context'
import {
  BotonPrimario,
  CampoFormulario,
  IndicadorCarga,
  TablaDatos,
  TarjetaIndicador,
  useToast,
} from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import type { Pago, ResumenCaja, Turno } from '../../caja/servicio'
import { servicioCaja } from '../../caja/servicio'
import { formatearFechaHora, formatearMoneda, metodoPagoEtiqueta } from '../../caja/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'
const CLAVE_COBRO_PENDIENTE = 'parkflow_cobro_pendiente'

function sucursalCobroPendiente(): string | undefined {
  const guardado = sessionStorage.getItem(CLAVE_COBRO_PENDIENTE)
  if (!guardado) return undefined
  try {
    return (JSON.parse(guardado) as { estancia?: { sucursalId?: string } }).estancia?.sucursalId
  } catch {
    return undefined
  }
}

export function Caja() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { mostrarToast } = useToast()
  const esAdmin = usuario?.rol === 'ADMINISTRADOR'
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalId, setSucursalId] = useState('')
  const [turno, setTurno] = useState<Turno | null>(null)
  const [resumen, setResumen] = useState<ResumenCaja | null>(null)
  const [pagos, setPagos] = useState<Pago[]>([])
  const [cajaInicial, setCajaInicial] = useState('0')
  const [efectivoReal, setEfectivoReal] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState<string>()

  const token = localStorage.getItem(CLAVE_TOKEN)

  useEffect(() => {
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    servicioSucursal.listar(token)
      .then(({ sucursales: lista }) => {
        setSucursales(lista)
        const pendiente = sucursalCobroPendiente()
        const inicial = usuario?.rol === 'OPERADOR'
          ? usuario.sucursalId
          : lista.some((sucursal) => sucursal.id === pendiente) ? pendiente : lista[0]?.id
        setSucursalId(inicial ?? '')
      })
      .catch((err) => setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga))
      .finally(() => setCargando(false))
  }, [token, usuario])

  async function cargarCaja(sid: string) {
    if (!token) return
    setCargando(true)
    try {
      const actual = await servicioCaja.turnoActual(sid, token)
      setTurno(actual.turno)
      setEfectivoReal('')
      if (actual.turno) {
        const [resumenRes, pagosRes] = await Promise.all([
          servicioCaja.resumen(actual.turno.id, token),
          servicioCaja.listarPagos(
            { sucursalId: sid, desde: actual.turno.inicioAt, estado: 'PAGADO', limite: 100 },
            token,
          ),
        ])
        setResumen(resumenRes.resumen)
        setPagos(
          pagosRes.pagos.filter((pago) => pago.operadorId === actual.turno?.operadorId),
        )
      } else {
        setResumen(null)
        setPagos([])
      }
      setError(undefined)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (sucursalId) cargarCaja(sucursalId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId])

  async function abrir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!token || !sucursalId) return
    setGuardando(true)
    try {
      await servicioCaja.abrirTurno(sucursalId, Number(cajaInicial), token)
      mostrarToast(t.turnoAbiertoExito, 'éxito')
      await cargarCaja(sucursalId)
      if (sessionStorage.getItem(CLAVE_COBRO_PENDIENTE)) {
        navigate(esAdmin ? '/admin/operacion' : '/operador/operacion')
      }
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setGuardando(false)
    }
  }

  async function cerrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!token || !turno) return
    setGuardando(true)
    try {
      await servicioCaja.cerrarTurno(turno.id, Number(efectivoReal), token)
      mostrarToast(t.turnoCerradoExito, 'éxito')
      await cargarCaja(sucursalId)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setGuardando(false)
    }
  }

  const esperado = resumen?.efectivoEsperado ?? 0
  const diferencia = efectivoReal === '' ? 0 : Number(efectivoReal) - esperado

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-texto-principal">{t.turnosYCaja}</h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.cajaSubtitulo}</p>
        </div>
        {esAdmin && (
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.seleccionarSucursal}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm"
              value={sucursalId}
              onChange={(e) => setSucursalId(e.target.value)}
            >
              {sucursales.map((sucursal) => (
                <option key={sucursal.id} value={sucursal.id}>{sucursal.nombre}</option>
              ))}
            </select>
          </label>
        )}
      </header>

      {cargando && <IndicadorCarga />}
      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !turno && sucursalId && (
        <section className="max-w-lg rounded-xl border border-borde bg-superficie p-6">
          <h2 className="text-lg font-bold text-texto-principal">{t.abrirTurno}</h2>
          <p className="mt-1 text-sm text-texto-secundario">{t.sinTurnoAbierto}</p>
          <form className="mt-5 flex flex-col gap-4" onSubmit={abrir}>
            <CampoFormulario
              name="cajaInicial"
              etiqueta={t.cajaInicial}
              type="number"
              min={0}
              step="0.01"
              required
              value={cajaInicial}
              onChange={(e) => setCajaInicial(e.target.value)}
            />
            <BotonPrimario type="submit" disabled={guardando}>{t.abrirTurno}</BotonPrimario>
          </form>
        </section>
      )}

      {!cargando && !sucursalId && !error && (
        <p className="text-sm text-texto-secundario">{t.sinSucursalesParaCaja}</p>
      )}

      {!cargando && turno && resumen && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <TarjetaIndicador titulo={t.cajaInicial} dato={formatearMoneda(turno.cajaInicial)} />
            <TarjetaIndicador titulo={t.totalRecaudado} dato={formatearMoneda(resumen.totalRecaudado)} />
            <TarjetaIndicador titulo={t.efectivoEsperado} dato={formatearMoneda(resumen.efectivoEsperado)} />
            <TarjetaIndicador titulo={t.cantidadPagos} dato={resumen.cantidadPagos} />
          </div>

          <section className="flex flex-col gap-2">
            <h2 className="text-base font-bold text-texto-principal">{t.pagosDelTurno}</h2>
            <TablaDatos<Pago>
              datos={pagos}
              claveFila={(pago) => pago.id}
              vacio={t.sinPagosTurno}
              columnas={[
                { titulo: t.fecha, render: (pago) => <span>{formatearFechaHora(pago.createdAt)}</span> },
                { titulo: t.placa, render: (pago) => <span className="font-semibold">{pago.placa}</span> },
                { titulo: t.metodoPago, render: (pago) => <span>{metodoPagoEtiqueta[pago.metodo]}</span> },
                { titulo: t.montoTarifa, render: (pago) => <span>{formatearMoneda(pago.monto)}</span> },
              ]}
            />
          </section>

          <section className="rounded-xl border border-borde bg-superficie p-6">
            <h2 className="text-lg font-bold text-texto-principal">{t.cerrarTurno}</h2>
            <form className="mt-4 grid items-end gap-4 sm:grid-cols-3" onSubmit={cerrar}>
              <CampoFormulario
                name="efectivoReal"
                etiqueta={t.efectivoReal}
                type="number"
                min={0}
                step="0.01"
                required
                value={efectivoReal}
                onChange={(e) => setEfectivoReal(e.target.value)}
              />
              <div>
                <p className="text-xs font-bold uppercase text-texto-secundario">{t.diferencia}</p>
                <p className="mt-2 text-xl font-semibold">{formatearMoneda(diferencia)}</p>
              </div>
              <BotonPrimario type="submit" disabled={guardando || efectivoReal === ''}>
                {t.cerrarTurno}
              </BotonPrimario>
            </form>
          </section>
        </>
      )}
    </div>
  )
}
