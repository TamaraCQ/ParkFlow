import { useState } from 'react'
import type { FormEvent } from 'react'
import { t } from '../../i18n/es'
import { CampoFormulario, BotonPrimario } from '../../components/ui'

/**
 * Página de inicio de sesión (sección 27).
 * Mostrará: ParkFlow, slogan, correo, contraseña, recordarme.
 */
export function InicioSesion() {
  const [error, setError] = useState<string | undefined>()

  function manejarEnvio(e: FormEvent) {
    e.preventDefault()
    // Validación y autenticación se implementan en la Fase 2 (autenticación).
    setError(undefined)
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
            />
            <CampoFormulario
              name="contrasena"
              type="password"
              autoComplete="current-password"
              etiqueta={t.contrasena}
              placeholder="••••••••"
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-texto-principal">
              <input type="checkbox" name="recordarme" className="rounded border-borde" />
              {t.recordarme}
            </label>
            <a href="#" className="text-sm text-turquesa hover:underline">
              {t.olvidasteContrasena}
            </a>
          </div>

          {error && <p className="mt-4 text-sm text-estado-ocupado">{error}</p>}

          <BotonPrimario type="submit" className="mt-6 w-full">
            {t.iniciarSesion}
          </BotonPrimario>

          <p className="mt-4 text-center text-sm text-texto-secundario">
            ¿No tienes cuenta?{' '}
            <a href="#" className="font-semibold text-turquesa hover:underline">
              {t.crearUnaCuenta}
            </a>
          </p>
        </form>
      </div>
    </div>
  )
}
