import type { EstadoEstancia } from './servicio'

export const estadoEstanciaEtiqueta: Record<EstadoEstancia, string> = {
  ACTIVA: 'Activa',
  CERRADA: 'Cerrada',
}

export function formatearMoneda(monto: number): string {
  return `S/ ${monto.toFixed(2)}`
}

export function formatearFechaHora(iso: string): string {
  return new Date(iso).toLocaleString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatearDuracion(ms: number): string {
  const minutos = Math.floor(ms / 60000)
  const horas = Math.floor(minutos / 60)
  if (horas > 0) return `${horas} h ${minutos % 60} min`
  if (minutos > 0) return `${minutos} min`
  const segundos = Math.max(1, Math.round(ms / 1000))
  return `${segundos} s`
}