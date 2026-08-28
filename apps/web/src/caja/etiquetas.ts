import { t } from '../i18n/es'
import type { EstadoPago, EstadoTurno, MetodoPago } from './servicio'

export const metodoPagoEtiqueta: Record<MetodoPago, string> = {
  EFECTIVO: t.efectivo,
  TARJETA: t.tarjeta,
  YAPE: t.yape,
  PLIN: t.plin,
  OTRO: t.otroMetodo,
}

export const estadoPagoEtiqueta: Record<EstadoPago, string> = {
  PAGADO: t.pagado,
  ANULADO: t.anulado,
  REEMBOLSADO: t.reembolsado,
}

export const estadoTurnoEtiqueta: Record<EstadoTurno, string> = {
  ABIERTO: t.abierto,
  CERRADO: t.cerrado,
}

export function formatearMoneda(valor: number): string {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor)
}

export function formatearFechaHora(valor: string): string {
  return new Intl.DateTimeFormat('es-PE', { dateStyle: 'short', timeStyle: 'short' }).format(
    new Date(valor),
  )
}
