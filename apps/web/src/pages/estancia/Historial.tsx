import { useEffect, useState } from 'react'
import { t } from '../../i18n/es'
import { BotonPrimario, CampoFormulario, IndicadorCarga, TablaDatos } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Estancia, EstadoEstancia } from '../../estancia/servicio'
import { servicioEstancia } from '../../estancia/servicio'
import { estadoEstanciaEtiqueta, formatearFechaHora } from '../../estancia/etiquetas'
import { useSucursal } from '../../sucursal/contexto-sucursal'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'
const LIMITE = 15

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

interface Filtros {
  placa: string
  estado: EstadoEstancia | ''
}

const filtrosVacios: Filtros = { placa: '', estado: '' }

/** Historial de movimientos de vehículos de la sucursal activa. */
export function Historial() {
  const { sucursalId, sucursal } = useSucursal()
  const [estancias, setEstancias] = useState<Estancia[]>([])
  const [total, setTotal] = useState(0)
  const [pagina, setPagina] = useState(1)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [filtros, setFiltros] = useState<Filtros>(filtrosVacios)

  async function cargar(pag: number) {
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) return
    setCargando(true)
    try {
      const res = await servicioEstancia.historial(
        {
          sucursalId,
          placa: filtros.placa.trim() || undefined,
          estado: filtros.estado || undefined,
          page: pag,
          limite: LIMITE,
        },
        token,
      )
      setEstancias(res.estancias)
      setTotal(res.total)
      setPagina(pag)
      setError(undefined)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    setPagina(1)
    cargar(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId])

  const totalPaginas = Math.max(1, Math.ceil(total / LIMITE))

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-texto-principal">
            {t.historial} {sucursal ? `· ${sucursal.nombre}` : ''}
          </h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.historialDeEstanciasSubtitulo}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <CampoFormulario
            name="placa"
            etiqueta={t.placa}
            value={filtros.placa}
            onChange={(e) => setFiltros((f) => ({ ...f, placa: e.target.value }))}
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.estadoActual}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
              value={filtros.estado}
              onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value as EstadoEstancia | '' }))}
            >
              <option value="">{t.todoEstado}</option>
              <option value="ACTIVA">{estadoEstanciaEtiqueta.ACTIVA}</option>
              <option value="CERRADA">{estadoEstanciaEtiqueta.CERRADA}</option>
            </select>
          </label>
          <BotonPrimario variante="secundario" onClick={() => cargar(1)}>
            {t.filtrar}
          </BotonPrimario>
        </div>
      </header>

      {cargando && <IndicadorCarga />}
      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <>
          <TablaDatos<Estancia>
            datos={estancias}
            claveFila={(e) => e.id}
            vacio={t.sinEstanciasHistorial}
            columnas={[
              { titulo: t.placa, render: (e) => <span className="font-semibold">{e.placa}</span> },
              { titulo: t.tipoVehiculo, render: (e) => <span>{tipoVehiculoEtiqueta[e.tipoVehiculo]}</span> },
              { titulo: t.entrada, render: (e) => <span>{formatearFechaHora(e.entradaAt)}</span> },
              { titulo: t.salida, render: (e) => <span>{e.salidaAt ? formatearFechaHora(e.salidaAt) : '—'}</span> },
              { titulo: t.estadoActual, render: (e) => <span>{estadoEstanciaEtiqueta[e.estado]}</span> },
            ]}
          />

          <div className="flex items-center justify-between">
            <span className="text-sm text-texto-secundario">
              {t.paginaActualDe} {pagina} / {totalPaginas}
            </span>
            <div className="flex gap-2">
              <BotonPrimario variante="secundario" onClick={() => cargar(pagina - 1)} disabled={pagina <= 1 || cargando}>
                {t.paginaAnterior}
              </BotonPrimario>
              <BotonPrimario variante="secundario" onClick={() => cargar(pagina + 1)} disabled={pagina >= totalPaginas || cargando}>
                {t.paginaSiguiente}
              </BotonPrimario>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
