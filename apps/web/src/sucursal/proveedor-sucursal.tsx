import type { ReactNode } from 'react'
import { useState, useCallback, useEffect } from 'react'
import { ContextoSucursalGlobal } from './contexto-sucursal'
import type { Sucursal } from './servicio'
import { servicioSucursal } from './servicio'
import { useAuth } from '../auth/auth-context'

const CLAVE_TOKEN = 'parkflow_token'
const CLAVE_SUCURSAL = 'parkflow_sucursal_seleccionada'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

/**
 * Proveedor global de sucursal.
 * - El operador queda fijado a su sucursal asignada.
 * - El administrador puede seleccionar la sucursal activa (persistida).
 * Este contexto alimenta a Zonas, Espacios, Tarifas, Vehículos, Historial,
 * Turnos y Reportes para que compartan la sucursal activa sin rutas anidadas.
 */
export function ProveedorSucursal({ children }: { children: ReactNode }) {
  const { usuario } = useAuth()
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [sucursalId, setSucursalId] = useState('')
  const [cargando, setCargando] = useState(true)

  const recargar = useCallback(async () => {
    const token = obtenerToken()
    if (!token) {
      setCargando(false)
      return
    }
    try {
      const { sucursales: lista } = await servicioSucursal.listar(token)
      setSucursales(lista)

      if (usuario?.rol === 'OPERADOR') {
        setSucursalId(usuario.sucursalId ?? '')
      } else {
        const guardada = localStorage.getItem(CLAVE_SUCURSAL)
        const inicial = lista.some((s) => s.id === guardada)
          ? (guardada as string)
          : (lista[0]?.id ?? '')
        setSucursalId(inicial)
      }
    } catch {
      setSucursalId('')
    } finally {
      setCargando(false)
    }
  }, [usuario])

  useEffect(() => {
    recargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario?.rol, usuario?.sucursalId])

  const seleccionarSucursal = useCallback(
    (id: string) => {
      setSucursalId(id)
      if (usuario?.rol !== 'OPERADOR') {
        localStorage.setItem(CLAVE_SUCURSAL, id)
      }
    },
    [usuario],
  )

  const sucursal = sucursales.find((s) => s.id === sucursalId)

  return (
    <ContextoSucursalGlobal.Provider
      value={{ sucursales, sucursalId, sucursal, cargando, seleccionarSucursal, recargar }}
    >
      {children}
    </ContextoSucursalGlobal.Provider>
  )
}
