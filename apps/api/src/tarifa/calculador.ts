import type { TipoCalculoTarifa } from '../domain/tarifa'

export const MINUTOS_POR_BLOQUE = 30

function redondear(valor: number): number {
  return Number(valor.toFixed(2))
}

/**
 * Calcula el importe a cobrar según la tarifa y la duración de la estancia.
 *
 * La `toleranciaMinutos` es un periodo de gracia que se resta de la
 * duración total antes de calcular las unidades facturables.
 *
 * - POR_MINUTO: proporcional al minuto: monto * minutos.
 * - POR_HORA: proporcional a la hora: monto * (minutos / 60).
 * - POR_HORA_INICIADA: cada hora o fracción se cobra completa: monto * ceil(minutos/60).
 * - POR_BLOQUES: cada bloque de 30 min o fracción se cobra completo: monto * ceil(minutos/30).
 * - TARIFA_PLANA: el monto fijo, sin importar la duración.
 */
export function calcularImporte(
  tipoCalculo: TipoCalculoTarifa,
  monto: number,
  toleranciaMinutos: number,
  msEstancia: number,
): number {
  if (tipoCalculo === 'TARIFA_PLANA') return monto

  const minutosTotales = Math.ceil(msEstancia / 60000)
  const minutosEfectivos = Math.max(0, minutosTotales - (toleranciaMinutos ?? 0))

  let importe: number
  switch (tipoCalculo) {
    case 'POR_MINUTO':
      importe = monto * minutosEfectivos
      break
    case 'POR_HORA':
      importe = monto * (minutosEfectivos / 60)
      break
    case 'POR_HORA_INICIADA':
      importe = monto * Math.ceil(minutosEfectivos / 60)
      break
    case 'POR_BLOQUES':
      importe = monto * Math.ceil(minutosEfectivos / MINUTOS_POR_BLOQUE)
      break
    default:
      importe = monto
      break
  }

  return redondear(importe)
}
