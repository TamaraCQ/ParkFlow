import { useEffect, useState } from 'react'
import { t } from '../../i18n/es'
import {
  BotonPrimario,
  CampoFormulario,
  DialogoConfirmacion,
  IndicadorCarga,
  TablaDatos,
  useToast,
} from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import type { EstadoPago, MetodoPago, Pago } from '../../caja/servicio'
import { servicioCaja } from '../../caja/servicio'
import {
  estadoPagoEtiqueta,
  formatearFechaHora,
  formatearMoneda,
  metodoPagoEtiqueta,
} from '../../caja/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'
const LIMITE = 20

export function HistorialPagos() {
  const { mostrarToast } = useToast()
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalId, setSucursalId] = useState('')
  const [metodo, setMetodo] = useState<MetodoPago | ''>('')
  const [estado, setEstado] = useState<EstadoPago | ''>('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [pagos, setPagos] = useState<Pago[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string>()
  const [porAnular, setPorAnular] = useState<Pago>()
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
        setSucursalId(lista[0]?.id ?? '')
      })
      .catch((err) => setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga))
      .finally(() => setCargando(false))
  }, [token])

  async function cargar(pag = 1) {
    if (!token || !sucursalId) return
    setCargando(true)
    try {
      const resultado = await servicioCaja.listarPagos({
        sucursalId,
        metodo: metodo || undefined,
        estado: estado || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
        page: pag,
        limite: LIMITE,
      }, token)
      setPagos(resultado.pagos)
      setTotal(resultado.total)
      setPagina(pag)
      setError(undefined)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (sucursalId) cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId])

  async function anular() {
    if (!token || !porAnular) return
    try {
      await servicioCaja.anularPago(porAnular.id, token)
      setPorAnular(undefined)
      mostrarToast(t.pagoAnuladoExito, 'éxito')
      await cargar(pagina)
    } catch (err) {
      setPorAnular(undefined)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    }
  }

  const totalPaginas = Math.max(1, Math.ceil(total / LIMITE))

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-texto-principal">{t.historialPagos}</h1>
        <p className="mt-1 text-sm text-texto-secundario">{t.historialPagosSubtitulo}</p>
      </header>

      <section className="flex flex-wrap items-end gap-3 rounded-xl border border-borde bg-superficie p-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.seleccionarSucursal}</span>
          <select className="rounded border border-borde px-3 py-2 text-sm" value={sucursalId} onChange={(e) => setSucursalId(e.target.value)}>
            {sucursales.map((sucursal) => <option key={sucursal.id} value={sucursal.id}>{sucursal.nombre}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.metodoPago}</span>
          <select className="rounded border border-borde px-3 py-2 text-sm" value={metodo} onChange={(e) => setMetodo(e.target.value as MetodoPago | '')}>
            <option value="">{t.todosMetodos}</option>
            {(Object.keys(metodoPagoEtiqueta) as MetodoPago[]).map((valor) => <option key={valor} value={valor}>{metodoPagoEtiqueta[valor]}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.estadoActual}</span>
          <select className="rounded border border-borde px-3 py-2 text-sm" value={estado} onChange={(e) => setEstado(e.target.value as EstadoPago | '')}>
            <option value="">{t.todoEstado}</option>
            {(Object.keys(estadoPagoEtiqueta) as EstadoPago[]).map((valor) => <option key={valor} value={valor}>{estadoPagoEtiqueta[valor]}</option>)}
          </select>
        </label>
        <CampoFormulario name="desdePago" etiqueta={t.desde} type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
        <CampoFormulario name="hastaPago" etiqueta={t.hasta} type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
        <BotonPrimario variante="secundario" onClick={() => cargar()}>{t.filtrar}</BotonPrimario>
      </section>

      {cargando && <IndicadorCarga />}
      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}
      {!cargando && !error && (
        <>
          <TablaDatos<Pago>
            datos={pagos}
            claveFila={(pago) => pago.id}
            vacio={t.sinPagos}
            columnas={[
              { titulo: t.fecha, render: (pago) => <span>{formatearFechaHora(pago.createdAt)}</span> },
              { titulo: t.placa, render: (pago) => <span className="font-semibold">{pago.placa}</span> },
              { titulo: t.metodoPago, render: (pago) => <span>{metodoPagoEtiqueta[pago.metodo]}</span> },
              { titulo: t.montoTarifa, render: (pago) => <span>{formatearMoneda(pago.monto)}</span> },
              { titulo: t.estadoActual, render: (pago) => <span>{estadoPagoEtiqueta[pago.estado]}</span> },
              {
                titulo: t.acciones,
                render: (pago) => pago.estado === 'PAGADO' ? (
                  <BotonPrimario variante="peligro" onClick={() => setPorAnular(pago)}>{t.anularPago}</BotonPrimario>
                ) : <span>{t.sinAcciones}</span>,
              },
            ]}
          />
          <div className="flex items-center justify-between">
            <span className="text-sm text-texto-secundario">{t.paginaActualDe} {pagina} / {totalPaginas}</span>
            <div className="flex gap-2">
              <BotonPrimario variante="secundario" disabled={pagina <= 1} onClick={() => cargar(pagina - 1)}>{t.paginaAnterior}</BotonPrimario>
              <BotonPrimario variante="secundario" disabled={pagina >= totalPaginas} onClick={() => cargar(pagina + 1)}>{t.paginaSiguiente}</BotonPrimario>
            </div>
          </div>
        </>
      )}

      <DialogoConfirmacion
        abierto={Boolean(porAnular)}
        titulo={t.anularPago}
        mensaje={t.confirmarAnularPago}
        textoConfirmar={t.anularPago}
        onConfirmar={anular}
        onCancelar={() => setPorAnular(undefined)}
        peligroso
      />
    </div>
  )
}
