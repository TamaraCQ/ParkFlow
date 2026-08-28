import { createContext, useContext } from 'react'
import type { CredencialesSesion, DatosRegistro, UsuarioSesion } from './servicio'

export interface ContextoAuth {
  usuario: UsuarioSesion | null
  cargando: boolean
  iniciarSesion: (datos: CredencialesSesion) => Promise<void>
  registrar: (datos: DatosRegistro) => Promise<void>
  cerrarSesion: () => Promise<void>
}

export const AuthContext = createContext<ContextoAuth | null>(null)

export function useAuth(): ContextoAuth {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de ProveedorAuth')
  return ctx
}
