import { describe, expect, it } from 'vitest'
import { generarCsv } from './exportar-csv'

describe('generarCsv', () => {
  it('incluye BOM y escapa comas, comillas y saltos de línea', () => {
    expect(generarCsv([
      ['Nombre', 'Detalle', 'Total'],
      ['Centro, Norte', 'Pago "especial"\nconfirmado', 12.5],
      [null, undefined, 0],
    ])).toBe('\uFEFFNombre,Detalle,Total\r\n"Centro, Norte","Pago ""especial""\nconfirmado",12.5\r\n,,0')
  })
})
