import { Link } from 'react-router-dom'
import { t } from '../i18n/es'

/** Página de error 404 en español. */
export function PaginaNoEncontrada() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fondo p-6">
      <div className="rounded-xl border border-borde bg-superficie p-10 text-center shadow-tarjeta">
        <h1 className="text-3xl font-bold text-texto-principal">404</h1>
        <p className="mt-2 text-sm text-texto-secundario">La página que buscas no existe.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded bg-turquesa px-4 py-2 text-sm font-semibold text-white"
        >
          {t.iniciarSesion}
        </Link>
      </div>
    </div>
  )
}
