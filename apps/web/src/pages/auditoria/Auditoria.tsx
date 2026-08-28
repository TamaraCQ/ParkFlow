import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/auth-context'
import { BotonPrimario, CampoFormulario, IndicadorCarga, Modal, TablaDatos } from '../../components/ui'
import { t } from '../../i18n/es'
import { ErrorApiCliente } from '../../lib/api'
import type { EventoAuditoria } from '../../auditoria/servicio'
import { servicioAuditoria } from '../../auditoria/servicio'

const CLAVE_TOKEN = 'parkflow_token'
const MODULOS = ['ONBOARDING', 'SUCURSALES', 'ZONAS', 'ESPACIOS', 'TARIFAS', 'ESTANCIAS', 'TURNOS', 'PAGOS']
const CLAVES_SENSIBLES = new Set(['contrasena', 'contraseña', 'password', 'token', 'authorization', 'jwtsecret', 'secreto', 'confirmarcontrasena'])

function redactar(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map(redactar)
  if (!valor || typeof valor !== 'object') return valor
  return Object.fromEntries(Object.entries(valor).map(([clave, dato]) => [
    clave,
    CLAVES_SENSIBLES.has(clave.toLocaleLowerCase('es')) ? '[REDACTADO]' : redactar(dato),
  ]))
}

function jsonLegible(valor: unknown) {
  return valor === undefined ? t.valorNoDisponible : JSON.stringify(redactar(valor), null, 2)
}

export function Auditoria() {
  const { usuario } = useAuth()
  const token = localStorage.getItem(CLAVE_TOKEN)
  const [auditorias, setAuditorias] = useState<EventoAuditoria[]>([])
  const [detalle, setDetalle] = useState<EventoAuditoria>()
  const [modulo, setModulo] = useState('')
  const [accion, setAccion] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [error, setError] = useState<string>()
  const limite = 20

  async function cargar(pagina = page) {
    if (!token) return
    setCargando(true)
    setError(undefined)
    try {
      const resultado = await servicioAuditoria.listar({
        modulo: modulo || undefined,
        accion: accion || undefined,
        desde: desde || undefined,
        hasta: hasta || undefined,
        page: pagina,
        limite,
      }, token)
      setAuditorias(resultado.auditorias)
      setTotal(resultado.total)
      setPage(resultado.page)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    void cargar(1)
    // Los filtros se aplican explícitamente para no consultar por cada pulsación.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function verDetalle(id: string) {
    if (!token) return
    setCargandoDetalle(true)
    try {
      const resultado = await servicioAuditoria.obtener(id, token)
      setDetalle(resultado.auditoria)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargandoDetalle(false)
    }
  }

  const columnas = [
    { titulo: t.fecha, render: (evento: EventoAuditoria) => new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(evento.fecha)) },
    { titulo: t.usuarioAuditoria, render: (evento: EventoAuditoria) => <div><strong className="block font-medium">{evento.usuario.nombre}</strong><span className="text-xs text-texto-secundario">{evento.usuario.correo}</span></div> },
    { titulo: t.accionAuditoria, render: (evento: EventoAuditoria) => evento.accion },
    { titulo: t.moduloAuditoria, render: (evento: EventoAuditoria) => evento.modulo },
    { titulo: t.entidadAuditoria, render: (evento: EventoAuditoria) => <code className="text-xs">{evento.entidad}</code> },
    ...(usuario?.rol === 'SUPERADMIN' ? [{ titulo: t.empresa, render: (evento: EventoAuditoria) => evento.empresa?.nombre ?? t.plataforma }] : []),
    { titulo: t.acciones, render: (evento: EventoAuditoria) => <BotonPrimario variante="terciario" onClick={() => verDetalle(evento.id)} disabled={cargandoDetalle}>{t.verDetalle}</BotonPrimario> },
  ]
  const paginas = Math.max(1, Math.ceil(total / limite))

  return <div className="flex flex-col gap-6">
    <header><h1 className="text-2xl font-bold text-texto-principal">{t.auditoria}</h1><p className="mt-1 text-sm text-texto-secundario">{t.auditoriaSubtitulo}</p></header>
    <section className="grid items-end gap-3 rounded-xl border border-borde bg-superficie p-4 sm:grid-cols-2 xl:grid-cols-[minmax(160px,0.8fr)_minmax(180px,1fr)_repeat(2,minmax(150px,0.7fr))_auto]">
      <label className="flex flex-col gap-1.5"><span className="text-sm font-medium">{t.moduloAuditoria}</span><select className="rounded border border-borde bg-superficie px-3 py-2 text-sm" value={modulo} onChange={(e) => setModulo(e.target.value)}><option value="">{t.todosModulos}</option>{MODULOS.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
      <CampoFormulario name="accionAuditoria" etiqueta={t.accionAuditoria} value={accion} onChange={(e) => setAccion(e.target.value)} />
      <CampoFormulario name="desdeAuditoria" etiqueta={t.desde} type="date" value={desde} onChange={(e) => setDesde(e.target.value)} />
      <CampoFormulario name="hastaAuditoria" etiqueta={t.hasta} type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} />
      <BotonPrimario onClick={() => cargar(1)} disabled={cargando}>{t.aplicarFiltros}</BotonPrimario>
    </section>
    {cargando && <IndicadorCarga />}
    {error && <div role="alert" className="rounded-xl border border-estado-ocupado/30 bg-estado-ocupado/5 p-4 text-sm text-estado-ocupado">{error}</div>}
    {!cargando && !error && <TablaDatos columnas={columnas} datos={auditorias} claveFila={(evento) => evento.id} vacio={t.sinEventosAuditoria} />}
    {!cargando && !error && total > 0 && <div className="flex items-center justify-between gap-3 text-sm"><span className="text-texto-secundario">{t.paginaActualDe} {page} / {paginas}</span><div className="flex gap-2"><BotonPrimario variante="secundario" disabled={page <= 1} onClick={() => cargar(page - 1)}>{t.paginaAnterior}</BotonPrimario><BotonPrimario variante="secundario" disabled={page >= paginas} onClick={() => cargar(page + 1)}>{t.paginaSiguiente}</BotonPrimario></div></div>}
    <Modal abierto={Boolean(detalle)} titulo={t.detalleAuditoria} onCerrar={() => setDetalle(undefined)} className="max-w-3xl">
      {detalle && <div className="max-h-[70vh] space-y-5 overflow-y-auto"><dl className="grid gap-3 text-sm sm:grid-cols-2"><div><dt className="font-semibold">{t.fecha}</dt><dd>{new Date(detalle.fecha).toLocaleString('es-PE')}</dd></div><div><dt className="font-semibold">{t.usuarioAuditoria}</dt><dd>{detalle.usuario.nombre} ({detalle.usuario.correo})</dd></div><div><dt className="font-semibold">{t.accionAuditoria}</dt><dd>{detalle.accion}</dd></div><div><dt className="font-semibold">{t.moduloAuditoria}</dt><dd>{detalle.modulo}</dd></div><div><dt className="font-semibold">{t.entidadAuditoria}</dt><dd><code>{detalle.entidad}</code></dd></div>{usuario?.rol === 'SUPERADMIN' && <div><dt className="font-semibold">{t.empresa}</dt><dd>{detalle.empresa?.nombre ?? t.plataforma}</dd></div>}</dl><div><h3 className="mb-2 text-sm font-semibold">{t.valorAnterior}</h3><pre className="overflow-x-auto rounded-lg bg-petrolio p-4 text-xs text-white">{jsonLegible(detalle.valorAnterior)}</pre></div><div><h3 className="mb-2 text-sm font-semibold">{t.valorNuevo}</h3><pre className="overflow-x-auto rounded-lg bg-petrolio p-4 text-xs text-white">{jsonLegible(detalle.valorNuevo)}</pre></div></div>}
    </Modal>
  </div>
}
