import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import { CampoFormulario, BotonPrimario } from '../../components/ui'
import { useAuth } from '../../auth/auth-context'
import { ErrorApiCliente } from '../../lib/api'
import { rutaInicioPorRol } from '../../auth/rutas'

/**
 * Página de registro (sección 27). Campos: nombre, apellido, correo,
 * contraseña, confirmar contraseña.
 */
export function Registro() {
  const { registrar, cargando, usuario } = useAuth()
  const navegar = useNavigate()
  const [error, setError] = useState<string | undefined>()

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(undefined)
    const datos = new FormData(e.currentTarget)
    try {
      await registrar({
        nombre: String(datos.get('nombre') ?? ''),
        apellido: String(datos.get('apellido') ?? ''),
        correo: String(datos.get('correo') ?? ''),
        contrasena: String(datos.get('contrasena') ?? ''),
        confirmarContrasena: String(datos.get('confirmarContrasena') ?? ''),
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
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-texto-principal">{t.appNombre}</h1>
          <p className="text-sm text-texto-secundario">{t.crearUnaCuenta}</p>
        </div>

        <form
          onSubmit={manejarEnvio}
          className="rounded-xl border border-borde bg-superficie p-6 shadow-tarjeta"
          aria-label={t.crearUnaCuenta}
        >
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <CampoFormulario name="nombre" etiqueta={t.nombre} required autoComplete="given-name" />
              <CampoFormulario name="apellido" etiqueta={t.apellido} required autoComplete="family-name" />
            </div>
            <CampoFormulario
              name="correo"
              type="email"
              etiqueta={t.correoElectronico}
              required
              autoComplete="email"
              placeholder="nombre@empresa.com"
            />
            <CampoFormulario
              name="contrasena"
              type="password"
              etiqueta={t.contrasena}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
            <CampoFormulario
              name="confirmarContrasena"
              type="password"
              etiqueta={t.confirmarContrasena}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="mt-4 text-sm text-estado-ocupado" role="alert">{error}</p>}

          <BotonPrimario type="submit" className="mt-6 w-full" disabled={cargando}>
            {t.crearUnaCuenta}
          </BotonPrimario>

          <p className="mt-4 text-center text-sm text-texto-secundario">
            ¿Ya tienes cuenta?{' '}
            <a href="/iniciar-sesion" className="font-semibold text-turquesa hover:underline">
              {t.iniciarSesion}
            </a>
          </p>
        </form>
      </div>
    </div>
  )
}
