import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { t } from '../../i18n/es'
import { CampoFormulario, BotonPrimario } from '../../components/ui'
import { useAuth } from '../../auth/auth-context'
import { ErrorApiCliente } from '../../lib/api'
import { rutaInicioPorRol } from '../../auth/rutas'

/**
 * Página de inicio de sesión (sección 27).
 */
export function InicioSesion() {
  const { iniciarSesion, cargando, usuario } = useAuth()
  const navegar = useNavigate()
  const [error, setError] = useState<string | undefined>()

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(undefined)
    const datos = new FormData(e.currentTarget)
    try {
      await iniciarSesion({
        correo: String(datos.get('correo') ?? ''),
        contrasena: String(datos.get('contrasena') ?? ''),
      })
      const inicio = usuario ? rutaInicioPorRol[usuario.rol] : '/admin'
      navegar(inicio, { replace: true })
    } catch (err) {
      if (err instanceof ErrorApiCliente) {
        setError(err.message)
      } else {
        setError(t.errorCarga)
      }
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fondo p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-petrolio text-xl font-bold text-white">
            P
          </div>
          <h1 className="text-2xl font-bold text-texto-principal">{t.appNombre}</h1>
          <p className="text-sm text-texto-secundario">{t.gestionaSlogan}</p>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="rounded-xl border border-borde bg-superficie p-6 shadow-tarjeta"
          aria-label={t.iniciarSesion}
        >
          <h2 className="mb-4 text-lg font-semibold text-texto-principal">{t.loginTitulo}</h2>

          <div className="flex flex-col gap-4">
            <CampoFormulario
              name="correo"
              type="email"
              autoComplete="email"
              etiqueta={t.correoElectronico}
              placeholder="nombre@empresa.com"
              required
            />
            <CampoFormulario
              name="contrasena"
              type="password"
              autoComplete="current-password"
              etiqueta={t.contrasena}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-texto-principal">
              <input type="checkbox" name="recordarme" className="rounded border-borde" />
              {t.recordarme}
            </label>
            <Link to="/recuperar-contrasena" className="text-sm text-turquesa hover:underline">
              {t.olvidasteContrasena}
            </Link>
          </div>

          {error && <p className="mt-4 text-sm text-estado-ocupado" role="alert">{error}</p>}

          <BotonPrimario type="submit" className="mt-6 w-full" disabled={cargando}>
            {t.iniciarSesion}
          </BotonPrimario>

          <p className="mt-4 text-center text-sm text-texto-secundario">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="font-semibold text-turquesa hover:underline">
              {t.crearUnaCuenta}
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}
