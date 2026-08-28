import { describe, it, expect } from 'vitest'
import { calcularImporte } from './calculador'

const MINUTO = 60000
const HORA = 3600000

describe('calcularImporte', () => {
  it('calcula POR_MINUTO proporcional', () => {
    expect(calcularImporte('POR_MINUTO', 0.5, 0, 10 * MINUTO)).toBe(5)
  })

  it('aplica la tolerancia en POR_MINUTO', () => {
    expect(calcularImporte('POR_MINUTO', 0.5, 15, 10 * MINUTO)).toBe(0)
  })

  it('calcula POR_HORA proporcional', () => {
    expect(calcularImporte('POR_HORA', 10, 0, 90 * MINUTO)).toBe(15)
  })

  it('calcula POR_HORA_INICIADA redondeando hacia arriba', () => {
    expect(calcularImporte('POR_HORA_INICIADA', 10, 0, 61 * MINUTO)).toBe(20)
  })

  it('considera la tolerancia en POR_HORA_INICIADA', () => {
    expect(calcularImporte('POR_HORA_INICIADA', 10, 5, 61 * MINUTO)).toBe(10)
  })

  it('calcula POR_BLOQUES de 30 minutos', () => {
    expect(calcularImporte('POR_BLOQUES', 5, 0, 31 * MINUTO)).toBe(10)
    expect(calcularImporte('POR_BLOQUES', 5, 0, 60 * MINUTO)).toBe(10)
    expect(calcularImporte('POR_BLOQUES', 5, 0, 61 * MINUTO)).toBe(15)
  })

  it('aplica la tolerancia en POR_BLOQUES', () => {
    expect(calcularImporte('POR_BLOQUES', 5, 35, 60 * MINUTO)).toBe(5)
  })

  it('devuelve el monto fijo en TARIFA_PLANA', () => {
    expect(calcularImporte('TARIFA_PLANA', 25, 0, 3 * HORA)).toBe(25)
  })

  it('devuelve CERO cuando la estancia está dentro de la tolerancia', () => {
    expect(calcularImporte('POR_HORA_INICIADA', 10, 20, 15 * MINUTO)).toBe(0)
  })
})
