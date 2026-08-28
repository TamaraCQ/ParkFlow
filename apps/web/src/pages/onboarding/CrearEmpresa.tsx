import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import { CampoFormulario, BotonPrimario, useToast } from '../../components/ui'
import { useAuth } from '../../auth/auth-context'
import { ErrorApiCliente } from '../../lib/api'
import { servicioOnboarding } from '../../onboarding/servicio'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

/** Página de creación de empresa durante el onboarding (sección 28). */
export function CrearEmpresa() {
  const { cargando } = useAuth()
  const navegar = useNavigate()
  const { mostrarToast } = useToast()
  const [error, setError] = useState<string | undefined>()

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(undefined)
    const datos = new FormData(e.currentTarget)
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      return
    }
    try {
      const resultado = await servicioOnboarding.crearEmpresa(
        {
          nombreComercial: String(datos.get('nombreComercial') ?? ''),
          razonSocial: String(datos.get('razonSocial') ?? ''),
          ruc: String(datos.get('ruc') ?? ''),
          telefono: String(datos.get('telefono') ?? '') || undefined,
          direccionFiscal: String(datos.get('direccionFiscal') ?? '') || undefined,
        },
        token,
      )
      mostrarToast(t.crearEmpresaExito, 'éxito')
      navegar(`/admin/estado-onboarding/${resultado.empresa.id}`)
    } catch (err) {
      if (err instanceof ErrorApiCliente) {
        setError(err.message)
      } else {
        setError(t.errorCarga)
      }
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-texto-principal">{t.crearEmpresaTitulo}</h1>
        <p className="mt-1 text-sm text-texto-secundario">{t.crearEmpresaSubtitulo}</p>
      </header>

      <form onSubmit={manejarEnvio} className="flex flex-col gap-4 rounded-xl border border-borde bg-superficie p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoFormulario
            name="nombreComercial"
            etiqueta={t.nombreComercial}
            placeholder="Parking Central Perú"
            required
          />
          <CampoFormulario
            name="razonSocial"
            etiqueta={t.razonSocial}
            placeholder="Parking Central Perú S.A.C."
            required
          />
          <CampoFormulario
            name="ruc"
            etiqueta={t.ruc}
            placeholder="20123456789"
            maxLength={11}
            inputMode="numeric"
            required
          />
          <CampoFormulario name="telefono" etiqueta={t.telefono} placeholder="01-555-1234" />
          <CampoFormulario
            name="direccionFiscal"
            etiqueta={t.direccionFiscal}
            placeholder="Av. Principal 123, Lima"
            className="sm:col-span-2"
          />
        </div>

        {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

        <div className="flex justify-end">
          <BotonPrimario type="submit" disabled={cargando}>
            {t.crearEmpresa}
          </BotonPrimario>
        </div>
      </form>
    </div>
  )
}
