import { useSucursal } from '../../sucursal/contexto-sucursal'
import { t } from '../../i18n/es'

/**
 * Selector global de sucursal en la barra superior del Administrador.
 * Al cambiar la sucursal, Zonas/Espacios/Tarifas/Vehículos/Historial/
 * Turnos/Reportes actualizan su contexto (decisión de unificación).
 */
export function SelectorSucursal() {
  const { sucursales, sucursalId, sucursal, seleccionarSucursal } = useSucursal()

  if (sucursales.length === 0) return null

  return (
    <label className="flex items-center gap-2 rounded-lg border border-borde bg-fondo px-3 py-1.5">
      <span className="hidden text-sm font-medium text-texto-secundario sm:inline">
        {t.sucursal}:
      </span>
      <select
        aria-label={t.sucursal}
        className="bg-transparent text-sm font-semibold text-texto-principal focus:outline-none"
        value={sucursalId}
        onChange={(e) => seleccionarSucursal(e.target.value)}
      >
        {sucursales.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre}
          </option>
        ))}
      </select>
      {sucursal && <span className="text-xs text-texto-secundario">▼</span>}
    </label>
  )
}
