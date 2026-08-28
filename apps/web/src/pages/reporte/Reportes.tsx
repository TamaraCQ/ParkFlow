import { useEffect, useState } from 'react'
import { BotonPrimario, CampoFormulario, IndicadorCarga, TarjetaIndicador } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import { formatearMoneda, metodoPagoEtiqueta } from '../../caja/etiquetas'
import type { Sucursal, TipoVehiculo } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { t } from '../../i18n/es'
import { descargarCsv, type CeldaCsv } from '../../reporte/exportar-csv'
import type {
  FiltrosAplicados,
  ReporteIngresos,
  ReporteOcupacion,
  ReportePermanencia,
  ReporteVehiculos,
} from '../../reporte/servicio'
import { servicioReporte } from '../../reporte/servicio'

const CLAVE_TOKEN = 'parkflow_token'
const tipoEtiqueta: Record<TipoVehiculo, string> = {
  AUTOMOVIL: t.automovil, MOTO: t.moto, CAMIONETA: t.camioneta, OTRO: t.otroVehiculo,
}

function Barra({ valor, maximo, color = 'bg-marca' }: { valor: number; maximo: number; color?: string }) {
  const porcentaje = maximo ? Math.max(2, (valor / maximo) * 100) : 0
  return <div className="h-2.5 overflow-hidden rounded-full bg-fondo"><div className={`h-full rounded-full ${color}`} style={{ width: `${porcentaje}%` }} /></div>
}

function TituloSeccion({ children, detalle }: { children: string; detalle?: string }) {
  return <header className="mb-5"><h2 className="text-lg font-bold text-texto-principal">{children}</h2>{detalle && <p className="mt-1 text-sm text-texto-secundario">{detalle}</p>}</header>
}

export function Reportes() {
  const token = localStorage.getItem(CLAVE_TOKEN)
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalId, setSucursalId] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [filtros, setFiltros] = useState<FiltrosAplicados>()
  const [ingresos, setIngresos] = useState<ReporteIngresos>()
  const [ocupacion, setOcupacion] = useState<ReporteOcupacion>()
  const [vehiculos, setVehiculos] = useState<ReporteVehiculos>()
  const [permanencia, setPermanencia] = useState<ReportePermanencia>()
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string>()

  async function cargar(nuevos = { sucursalId, desde, hasta }) {
    if (!token) return
    setCargando(true)
    setError(undefined)
    try {
      const consulta = {
        sucursalId: nuevos.sucursalId || undefined,
        desde: nuevos.desde || undefined,
        hasta: nuevos.hasta || undefined,
      }
      const [resIngresos, resOcupacion, resVehiculos, resPermanencia] = await Promise.all([
        servicioReporte.ingresos(consulta, token),
        servicioReporte.ocupacion(consulta, token),
        servicioReporte.vehiculos(consulta, token),
        servicioReporte.permanencia(consulta, token),
      ])
      setIngresos(resIngresos.reporte)
      setOcupacion(resOcupacion.reporte)
      setVehiculos(resVehiculos.reporte)
      setPermanencia(resPermanencia.reporte)
      setFiltros(resIngresos.filtros)
      setDesde(resIngresos.filtros.desde)
      setHasta(resIngresos.filtros.hasta)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    servicioSucursal.listar(token)
      .then(({ sucursales: lista }) => {
        setSucursales(lista)
        return cargar({ sucursalId: '', desde: '', hasta: '' })
      })
      .catch((err) => {
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
        setCargando(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  function exportar() {
    if (!ingresos || !ocupacion || !vehiculos || !permanencia || !filtros) return
    const filas: CeldaCsv[][] = [
      [t.reporteParkflow], [t.desde, filtros.desde], [t.hasta, filtros.hasta], [],
      [t.indicador, t.valor],
      [t.ingresosTotales, ingresos.resumen.ingresos], [t.cantidadPagos, ingresos.resumen.totalPagos],
      [t.ticketPromedio, ingresos.resumen.ticketPromedio], [t.ocupacionActual, ocupacion.resumen.porcentajeOcupacion],
      [t.totalEntradas, vehiculos.resumen.totalEntradas], [t.permanenciaPromedio, permanencia.promedioMinutos], [],
      [t.ingresosPorDia, t.fecha, t.ingresosTotales, t.cantidadPagos],
      ...ingresos.serieDiaria.map((item) => ['', item.fecha, item.ingresos, item.pagos]), [],
      [t.ingresosPorMetodo, t.metodoPago, t.ingresosTotales, t.cantidad],
      ...ingresos.porMetodo.map((item) => ['', metodoPagoEtiqueta[item.metodo], item.total, item.cantidad]), [],
      [t.ocupacionPorSucursal, t.sucursal, t.ocupados, t.disponibles, t.reservados, t.fueraDeServicio],
      ...ocupacion.porSucursal.map((item) => ['', item.nombre, item.ocupados, item.disponibles, item.reservados, item.fueraServicio]), [],
      [t.vehiculosPorTipo, t.tipoVehiculo, t.cantidad],
      ...vehiculos.porTipo.map((item) => ['', tipoEtiqueta[item.tipo], item.total]), [],
      [t.permanenciaPorRango, t.rango, t.cantidad],
      ...permanencia.porRango.map((item) => ['', item.rango, item.cantidad]),
    ]
    descargarCsv(`parkflow-reportes-${filtros.desde}-${filtros.hasta}.csv`, filas)
  }

  const sinDatos = ingresos && ocupacion && vehiculos && permanencia
    && ingresos.resumen.totalPagos === 0 && ocupacion.resumen.total === 0
    && vehiculos.resumen.totalEntradas === 0 && permanencia.totalCerradas === 0
  const maxIngresos = Math.max(0, ...(ingresos?.serieDiaria.map((item) => item.ingresos) ?? []))
  const maxTipos = Math.max(0, ...(vehiculos?.porTipo.map((item) => item.total) ?? []))
  const maxRangos = Math.max(0, ...(permanencia?.porRango.map((item) => item.cantidad) ?? []))

  return <div className="flex flex-col gap-6">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="text-2xl font-bold text-texto-principal">{t.reportes}</h1><p className="mt-1 text-sm text-texto-secundario">{t.reportesSubtitulo}</p></div>
      <BotonPrimario variante="secundario" onClick={exportar} disabled={!ingresos || cargando}>{t.exportarCsv}</BotonPrimario>
    </header>

    <section className="grid items-end gap-3 rounded-xl border border-borde bg-superficie p-4 sm:grid-cols-2 xl:grid-cols-[minmax(180px,1fr)_repeat(2,minmax(150px,0.7fr))_auto]">
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium">{t.seleccionarSucursal}</span><select className="rounded border border-borde bg-superficie px-3 py-2 text-sm" value={sucursalId} onChange={(e) => setSucursalId(e.target.value)}><option value="">{t.todasSucursales}</option>{sucursales.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}</select></label>
      <CampoFormulario name="desdeReporte" etiqueta={t.desde} type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
      <CampoFormulario name="hastaReporte" etiqueta={t.hasta} type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
      <BotonPrimario onClick={() => cargar()} disabled={cargando}>{t.aplicarFiltros}</BotonPrimario>
    </section>

    {cargando && <IndicadorCarga />}
    {error && <div role="alert" className="rounded-xl border border-estado-ocupado/30 bg-estado-ocupado/5 p-4 text-sm text-estado-ocupado">{error}</div>}
    {!cargando && !error && sinDatos && <div className="rounded-xl border border-dashed border-borde p-10 text-center text-sm text-texto-secundario">{t.sinDatosReporte}</div>}

    {!cargando && !error && ingresos && ocupacion && vehiculos && permanencia && !sinDatos && <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        <TarjetaIndicador titulo={t.ingresosTotales} dato={formatearMoneda(ingresos.resumen.ingresos)} />
        <TarjetaIndicador titulo={t.cantidadPagos} dato={ingresos.resumen.totalPagos} />
        <TarjetaIndicador titulo={t.ticketPromedio} dato={formatearMoneda(ingresos.resumen.ticketPromedio)} />
        <TarjetaIndicador titulo={t.ocupacionActual} dato={`${ocupacion.resumen.porcentajeOcupacion}%`} />
        <TarjetaIndicador titulo={t.totalEntradas} dato={vehiculos.resumen.totalEntradas} />
        <TarjetaIndicador titulo={t.permanenciaPromedio} dato={`${permanencia.promedioMinutos} ${t.minutosAbreviado}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-borde bg-superficie p-5 xl:col-span-2">
          <TituloSeccion detalle={t.ingresosPorDiaDetalle}>{t.ingresosPorDia}</TituloSeccion>
          <div className="flex h-52 items-end gap-1 overflow-x-auto border-b border-borde pb-2" aria-label={t.ingresosPorDia}>
            {ingresos.serieDiaria.map((item) => <div key={item.fecha} className="group flex h-full min-w-4 flex-1 items-end" title={`${item.fecha}: ${formatearMoneda(item.ingresos)}`}><div className="w-full rounded-t bg-marca transition-opacity group-hover:opacity-75" style={{ height: `${maxIngresos ? Math.max(2, item.ingresos / maxIngresos * 100) : 0}%` }} /></div>)}
          </div>
          <div className="mt-2 flex justify-between text-xs text-texto-secundario"><span>{ingresos.serieDiaria[0]?.fecha}</span><span>{ingresos.serieDiaria.at(-1)?.fecha}</span></div>
        </section>
        <section className="rounded-xl border border-borde bg-superficie p-5"><TituloSeccion>{t.ingresosPorMetodo}</TituloSeccion><div className="space-y-4">{ingresos.porMetodo.map((item) => <div key={item.metodo}><div className="mb-1.5 flex justify-between gap-3 text-sm"><span>{metodoPagoEtiqueta[item.metodo]}</span><strong>{formatearMoneda(item.total)}</strong></div><Barra valor={item.total} maximo={ingresos.resumen.ingresos} /><p className="mt-1 text-xs text-texto-secundario">{item.cantidad} {t.pagosMinuscula}</p></div>)}</div></section>
      </div>

      <section className="rounded-xl border border-borde bg-superficie p-5"><TituloSeccion detalle={t.ocupacionLeyenda}>{t.ocupacionPorSucursal}</TituloSeccion><div className="grid gap-5 lg:grid-cols-2">{ocupacion.porSucursal.map((item) => <div key={item.sucursalId} className="rounded-lg bg-fondo p-4"><div className="mb-3 flex items-end justify-between"><strong>{item.nombre}</strong><span className="text-xl font-bold text-marca">{item.porcentajeOcupacion}%</span></div><div className="flex h-3 overflow-hidden rounded-full bg-borde"><span className="bg-estado-ocupado" style={{ width: `${item.total ? item.ocupados / item.total * 100 : 0}%` }} /><span className="bg-amber-400" style={{ width: `${item.total ? item.reservados / item.total * 100 : 0}%` }} /><span className="bg-slate-400" style={{ width: `${item.total ? item.fueraServicio / item.total * 100 : 0}%` }} /></div><div className="mt-3 grid grid-cols-2 gap-2 text-xs text-texto-secundario"><span>{t.ocupados}: {item.ocupados}</span><span>{t.disponibles}: {item.disponibles}</span><span>{t.reservados}: {item.reservados}</span><span>{t.fueraDeServicio}: {item.fueraServicio}</span></div></div>)}</div></section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-borde bg-superficie p-5"><TituloSeccion>{t.vehiculosPorTipo}</TituloSeccion><div className="space-y-4">{vehiculos.porTipo.map((item) => <div key={item.tipo}><div className="mb-1.5 flex justify-between text-sm"><span>{tipoEtiqueta[item.tipo]}</span><strong>{item.total}</strong></div><Barra valor={item.total} maximo={maxTipos} /></div>)}</div></section>
        <section className="rounded-xl border border-borde bg-superficie p-5"><TituloSeccion detalle={`${t.mediana}: ${permanencia.medianaMinutos} ${t.minutosAbreviado} · ${t.maxima}: ${permanencia.maximaMinutos} ${t.minutosAbreviado}`}>{t.permanenciaPorRango}</TituloSeccion><div className="space-y-4">{permanencia.porRango.map((item) => <div key={item.rango}><div className="mb-1.5 flex justify-between text-sm"><span>{item.rango} {t.minutosAbreviado}</span><strong>{item.cantidad}</strong></div><Barra valor={item.cantidad} maximo={maxRangos} color="bg-estado-reservado" /></div>)}</div></section>
      </div>
    </>}
  </div>
}
