import type { ReactNode } from 'react'
import { useState, useCallback } from 'react'
import { AuthContext } from './auth-context'
import type { ContextoAuth } from './auth-context'
import { servicioAuth } from './servicio'
import { ErrorApiCliente } from '../lib/api'

const CLAVE_TOKEN = 'parkflow_token'
const CLAVE_USUARIO = 'parkflow_usuario'
const CLAVE_COBRO_PENDIENTE = 'parkflow_cobro_pendiente'

function leerUsuarioGuardado() {
  try {
    const raw = localStorage.getItem(CLAVE_USUARIO)
    return raw
      ? (JSON.parse(raw) as ContextoAuth['usuario'])
      : null
  } catch {
    return null
  }
}

/** Proveedor de autenticación: gestiona la sesión (usuario + token). */
export function ProveedorAuth({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<ContextoAuth['usuario']>(() => leerUsuarioGuardado())
  const [cargando, setCargando] = useState(false)

  const guardarSesion = useCallback(
    (token: string, u: NonNullable<ContextoAuth['usuario']>) => {
      sessionStorage.removeItem(CLAVE_COBRO_PENDIENTE)
      localStorage.setItem(CLAVE_TOKEN, token)
      localStorage.setItem(CLAVE_USUARIO, JSON.stringify(u))
      setUsuario(u)
    },
    [],
  )

  const limpiarSesion = useCallback(() => {
    localStorage.removeItem(CLAVE_TOKEN)
    localStorage.removeItem(CLAVE_USUARIO)
    sessionStorage.removeItem(CLAVE_COBRO_PENDIENTE)
    setUsuario(null)
  }, [])

  const iniciarSesion = useCallback(
    async (datos: Parameters<ContextoAuth['iniciarSesion']>[0]) => {
      setCargando(true)
      try {
        const resultado = await servicioAuth.iniciarSesion(datos)
        guardarSesion(resultado.token, resultado.usuario)
      } catch (err) {
        if (err instanceof ErrorApiCliente) throw err
        throw new ErrorApiCliente(500, {
          codigo: 'ERROR_INTERNO',
          mensaje: 'No se pudo iniciar sesión.',
        })
      } finally {
        setCargando(false)
      }
    },
    [guardarSesion],
  )

  const registrar = useCallback(
    async (datos: Parameters<ContextoAuth['registrar']>[0]) => {
      setCargando(true)
      try {
        const resultado = await servicioAuth.registrar(datos)
        guardarSesion(resultado.token, resultado.usuario)
      } catch (err) {
        if (err instanceof ErrorApiCliente) throw err
        throw new ErrorApiCliente(500, {
          codigo: 'ERROR_INTERNO',
          mensaje: 'No se pudo crear la cuenta.',
        })
      } finally {
        setCargando(false)
      }
    },
    [guardarSesion],
  )

  const cerrarSesion = useCallback(async () => {
    try {
      await servicioAuth.cerrarSesion()
    } catch {
      // Se limpia la sesión local de todas formas.
    } finally {
      limpiarSesion()
    }
  }, [limpiarSesion])

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, registrar, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}
