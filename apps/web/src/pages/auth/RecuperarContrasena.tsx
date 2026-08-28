import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { t } from '../../i18n/es'
import { CampoFormulario, BotonPrimario } from '../../components/ui'
import { servicioAuth } from '../../auth/servicio'
import { ErrorApiCliente } from '../../lib/api'

/**
 * Página de recuperación de contraseña (sección 27).
 */
export function RecuperarContrasena() {
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const [cargando, setCargando] = useState(false)

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(undefined)
    setCargando(true)
    const datos = new FormData(e.currentTarget)
    try {
      await servicioAuth.recuperarContrasena(String(datos.get('correo') ?? ''))
      setEnviado(true)
    } catch (err) {
      if (err instanceof ErrorApiCliente) setError(err.message)
      else setError(t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fondo p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-texto-principal">{t.appNombre}</h1>
          <p className="text-sm text-texto-secundario">{t.olvidasteContrasena}</p>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="rounded-xl border border-borde bg-superficie p-6 shadow-tarjeta"
          aria-label={t.recuperacionTitulo}
        >
          <CampoFormulario
            name="correo"
            type="email"
            etiqueta={t.correoElectronico}
            required
            autoComplete="email"
            placeholder="nombre@empresa.com"
          />

          {enviado && (
            <p className="mt-4 rounded border border-estado-disponible/30 bg-estado-disponible/10 p-3 text-sm text-estado-disponible">
              {t.recuperacionEnviado}
            </p>
          )}
          {error && <p className="mt-4 text-sm text-estado-ocupado" role="alert">{error}</p>}

          <BotonPrimario type="submit" className="mt-6 w-full" disabled={cargando}>
            {t.enviarEnlace}
          </BotonPrimario>

          <p className="mt-4 text-center text-sm text-texto-secundario">
            <Link to="/iniciar-sesion" className="font-semibold text-turquesa hover:underline">
              {t.iniciarSesion}
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
