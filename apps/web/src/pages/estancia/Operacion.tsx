import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import { BotonPrimario, IndicadorCarga, TablaDatos } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { useSucursal } from '../../sucursal/contexto-sucursal'
import { tipoVehiculoEtiqueta } from '../../sucursal/etiquetas'
import type { Estancia } from '../../estancia/servicio'
import { servicioEstancia } from '../../estancia/servicio'
import { formatearFechaHora } from '../../estancia/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

/**
 * Módulo Operación (decisión de unificación).
 * Página principal: acciones destacadas "Registrar entrada" y "Registrar salida"
 * y lista de vehículos dentro. El wizard de entrada/salida vive en rutas propias.
 */
export function Operacion() {
  const navigate = useNavigate()
  const { sucursalId } = useSucursal()
  const esAdministrador =
    typeof window !== 'undefined' &&
    window.location.pathname.startsWith('/admin')
  const base = esAdministrador ? '/admin' : '/operador'

  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [espaciosPorEspacio, setEspaciosPorEspacio] = useState<Map<string, string>>(new Map())
  const [activas, setActivas] = useState<Estancia[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const sucursalActual = sucursales.find((s) => s.id === sucursalId)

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
        if (!sucursalId) return
        const { zonaEnMapa } = await servicioSucursal.obtenerMapa(sucursalId, token)
        const mapaCodigo = new Map<string, string>()
        zonaEnMapa.forEach((z) => z.espacios.forEach((e) => mapaCodigo.set(e.id, e.codigo)))
        setEspaciosPorEspacio(mapaCodigo)
        const { estancias } = await servicioEstancia.listarActivas(sucursalId, token)
        setActivas(estancias)
      } catch (err) {
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      } finally {
        setCargando(false)
      }
    }
    preparar()
  }, [sucursalId])

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-texto-principal">
          {t.operacion} {sucursalActual ? `· ${sucursalActual.nombre}` : ''}
        </h1>
        <p className="mt-1 text-sm text-texto-secundario">{t.operacionSubtitulo}</p>
      </header>

      {cargando && <IndicadorCarga />}
      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <>
          <section className="grid gap-4 md:grid-cols-2">
            <button
              type="button"
              onClick={() => navigate(`${base}/operacion/entrada`)}
              className="group flex flex-col items-start gap-3 rounded-xl border border-borde bg-superficie p-6 text-left shadow-tarjeta transition hover:border-turquesa hover:shadow-flotante"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-turquesa text-lg font-bold text-white">
                ↑
              </span>
              <span className="text-lg font-bold text-texto-principal">{t.registrarEntrada}</span>
              <span className="text-sm text-texto-secundario">{t.registrarEntradaVehiculo}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`${base}/operacion/salida`)}
              className="group flex flex-col items-start gap-3 rounded-xl border border-borde bg-superficie p-6 text-left shadow-tarjeta transition hover:border-turquesa hover:shadow-flotante"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-acero text-lg font-bold text-white">
                ↓
              </span>
              <span className="text-lg font-bold text-texto-principal">{t.registrarSalida}</span>
              <span className="text-sm text-texto-secundario">{t.registrarSalidaVehiculo}</span>
            </button>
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
                  render: (e) => <span>{espaciosPorEspacio.get(e.espacioId) ?? '—'}</span>,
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
                  render: () => (
                    <BotonPrimario variante="secundario" onClick={() => navigate(`${base}/operacion/salida`)}>
                      {t.registrarSalida}
                    </BotonPrimario>
                  ),
                },
              ]}
            />
          </section>
        </>
      )}
    </div>
  )
}
