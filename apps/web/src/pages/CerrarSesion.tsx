import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

/** Cierra la sesión y redirige al inicio de sesión. */
export function CerrarSesion() {
  const { cerrarSesion } = useAuth()

  useEffect(() => {
    void cerrarSesion()
  }, [cerrarSesion])

  return <Navigate to="/iniciar-sesion" replace />
}
