import { describe, it, expect } from 'vitest'
import { estadoEspacioEtiqueta, t, tipoVehiculoEtiqueta } from './es'

describe('Localización española', () => {
  it('ofrece el slogan oficial', () => {
    expect(t.gestionaSlogan).toBe('Gestiona tu estacionamiento de forma simple y eficiente.')
  })

  it('usa terminología oficial "Panel principal"', () => {
    expect(t.panelPrincipal).toBe('Panel principal')
  })

  it('no usa términos en inglés para navegación', () => {
    expect(t.panelPrincipal).not.toBe('Dashboard')
    expect(t.configuracion).toBe('Configuración')
    expect(t.auditoria).toBe('Auditoría')
  })

  it('traduce estados de espacio al español', () => {
    expect(estadoEspacioEtiqueta.ocupado).toBe('Ocupado')
    expect(estadoEspacioEtiqueta.disponible).toBe('Disponible')
    expect(estadoEspacioEtiqueta.fuera_de_servicio).toBe('Fuera de servicio')
  })

  it('traduce tipos de vehículo al español', () => {
    expect(tipoVehiculoEtiqueta.automovil).toBe('Automóvil')
    expect(tipoVehiculoEtiqueta.moto).toBe('Moto')
  })

  it('ofrece el mensaje de placa duplicada correcto', () => {
    expect(t.placaActivaDuplicada).toBe(
      'Este vehículo ya se encuentra dentro del estacionamiento.',
    )
  })
})
