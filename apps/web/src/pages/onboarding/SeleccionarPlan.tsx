import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import { BotonPrimario, IndicadorCarga, EstadoVacio, useToast } from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import { formatearMoneda } from '../../lib/moneda'
import { servicioOnboarding, type Plan } from '../../onboarding/servicio'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

function descripcionPlan(plan: Plan) {
  return `${plan.limiteSucursales} ${t.limiteSucursales} · ${plan.limiteUsuarios} ${t.limiteUsuarios} · ${plan.limiteEspacios} ${t.limiteEspacios}`
}

/** Página para seleccionar el plan de suscripción durante el onboarding. */
export function SeleccionarPlan() {
  const { empresaId } = useParams<{ empresaId: string }>()
  const navegar = useNavigate()
  const { mostrarToast } = useToast()
  const [planes, setPlanes] = useState<Plan[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [seleccionando, setSeleccionando] = useState<string | null>(null)

  useEffect(() => {
    let activo = true
    servicioOnboarding
      .listarPlanes()
      .then(({ planes: lista }) => {
        if (activo) setPlanes(lista)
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
  }, [])

  async function elegir(planId: string) {
    const token = obtenerToken()
    if (!empresaId || !token) {
      setError(t.empresaObligatoria)
      return
    }
    setSeleccionando(planId)
    setError(undefined)
    try {
      await servicioOnboarding.seleccionarPlan(empresaId, planId, token)
      mostrarToast(t.planCambiado, 'éxito')
      navegar(`/admin/estado-onboarding/${empresaId}`)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setSeleccionando(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-texto-principal">{t.seleccionarPlan}</h1>
        <p className="mt-1 text-sm text-texto-secundario">{t.planSeleccionado}</p>
      </header>

      {cargando && <IndicadorCarga />}
      {!cargando && planes.length === 0 && !error && <EstadoVacio />}

      {!cargando && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {planes.map((plan) => (
            <div
              key={plan.id}
              className="flex flex-col gap-3 rounded-xl border border-borde bg-superficie p-5 shadow-tarjeta"
            >
              <h2 className="text-lg font-semibold text-texto-principal">{plan.nombre}</h2>
              <p className="text-sm text-texto-secundario">{descripcionPlan(plan)}</p>
              <p className="text-sm text-texto-principal">
                <span className="text-2xl font-bold">{formatearMoneda(plan.precioMensual)}</span>{' '}
                <span className="text-xs text-texto-secundario">{t.porMes}</span>
              </p>
              <BotonPrimario
                onClick={() => elegir(plan.id)}
                disabled={seleccionando === plan.id}
                className="mt-auto"
              >
                {seleccionando === plan.id ? t.cargando : t.seleccionarEstePlan}
              </BotonPrimario>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}
    </div>
  )
}
