const formatPEN = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

/** Única utilidad de moneda de ParkFlow: soles peruanos (S/). */
export function formatearMoneda(monto: number): string {
  return formatPEN.format(monto)
}
