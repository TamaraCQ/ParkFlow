import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { t } from '../../i18n/es'
import { IndicadorCarga, EstadoVacio, BotonPrimario, TablaDatos } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import { formatearMoneda } from '../../lib/moneda'
import { servicioOnboarding, type Plan, type Suscripcion } from '../../onboarding/servicio'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

const estadoEtiqueta: Record<string, string> = {
  PRUEBA: t.pruebaGratuita,
  ACTIVA: t.activa,
  PAGO_PENDIENTE: t.pagoPendiente,
  SUSPENDIDA: t.suspendida,
  CANCELADA: t.cancelada,
}

/** Página que muestra el estado del onboarding y la suscripción vigente. */
export function EstadoOnboarding() {
  const { empresaId } = useParams<{ empresaId: string }>()
  const [plan, setPlan] = useState<Plan | undefined>()
  const [suscripciones, setSuscripciones] = useState<Suscripcion[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()

  useEffect(() => {
    let activo = true
    const token = obtenerToken()
    if (!empresaId || !token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    Promise.all([
      servicioOnboarding.obtenerEstado(empresaId, token),
      servicioOnboarding.listarSuscripciones(empresaId, token),
    ])
      .then(([estado, lista]) => {
        if (!activo) return
        setPlan(estado.planActual)
        setSuscripciones(lista.suscripciones)
      })
      .catch((err: unknown) => {
        if (activo) setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })
    return () => {
      activo = false
    }
  }, [empresaId])

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-texto-principal">{t.estadoOnboardingTitulo}</h1>
        <p className="mt-1 text-sm text-texto-secundario">{t.estadoOnboardingSubtitulo}</p>
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <>
          <section className="flex flex-col gap-2 rounded-xl border border-borde bg-superficie p-5">
            <h2 className="text-sm font-bold uppercase tracking-wide text-texto-principal">
              {t.planActual}
            </h2>
            {plan ? (
              <div className="flex flex-col gap-1">
                <p className="text-lg font-semibold text-texto-principal">{plan.nombre}</p>
                <p className="text-sm text-texto-secundario">
                  {formatearMoneda(plan.precioMensual)} {t.porMes} · {plan.limiteSucursales}{' '}
                  {t.limiteSucursales} · {plan.limiteUsuarios} {t.limiteUsuarios} ·{' '}
                  {plan.limiteEspacios} {t.limiteEspacios}
                </p>
              </div>
            ) : (
              <EstadoVacio mensaje={t.sinPlanSeleccionado} />
            )}
            <div className="mt-2">
              {empresaId && (
                <Link to={`/admin/seleccionar-plan/${empresaId}`}>
                  <BotonPrimario variante="secundario">{t.seleccionarPlan}</BotonPrimario>
                </Link>
              )}
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-texto-principal">
              {t.misSuscripciones}
            </h2>
            <TablaDatos<Suscripcion>
              datos={suscripciones}
              claveFila={(s) => s.id}
              columnas={[
                {
                  titulo: t.planSeleccionado,
                  render: (s) => <span>{s.planId}</span>,
                },
                {
                  titulo: t.estadoEmpresa,
                  render: (s) => <span>{estadoEtiqueta[s.estado] ?? s.estado}</span>,
                },
                {
                  titulo: t.fechaInicio,
                  render: (s) => <span>{new Date(s.fechaInicio).toLocaleDateString('es-PE')}</span>,
                },
                {
                  titulo: t.fechaFin,
                  render: (s) =>
                    s.fechaFin ? (
                      <span>{new Date(s.fechaFin).toLocaleDateString('es-PE')}</span>
                    ) : (
                      <span className="text-texto-secundario">—</span>
                    ),
                },
              ]}
              vacio={t.sinDatos}
            />
          </section>
        </>
      )}
    </div>
  )
}
