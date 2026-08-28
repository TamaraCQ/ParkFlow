import { describe, it, expect } from 'vitest'
import { rutaInicioPorRol } from './rutas'

describe('Rutas por rol', () => {
  it('asigna cada rol a su panel principal', () => {
    expect(rutaInicioPorRol.ADMINISTRADOR).toBe('/admin')
    expect(rutaInicioPorRol.OPERADOR).toBe('/operador')
    expect(rutaInicioPorRol.SUPERADMIN).toBe('/superadmin')
  })

  it('no redirige roles a áreas de otros roles', () => {
    expect(rutaInicioPorRol.OPERADOR).not.toBe('/admin')
    expect(rutaInicioPorRol.ADMINISTRADOR).not.toBe('/superadmin')
  })
})
