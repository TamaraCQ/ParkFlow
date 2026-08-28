import { createContext, useContext } from 'react'
import type { Sucursal } from './servicio'

export interface ContextoSucursal {
  sucursales: Sucursal[]
  sucursalId: string
  sucursal: Sucursal | undefined
  cargando: boolean
  seleccionarSucursal: (id: string) => void
  recargar: () => Promise<void>
}

export const ContextoSucursalGlobal = createContext<ContextoSucursal | null>(null)

export function useSucursal(): ContextoSucursal {
  const ctx = useContext(ContextoSucursalGlobal)
  if (!ctx) throw new Error('useSucursal debe usarse dentro de ProveedorSucursal')
  return ctx
}
