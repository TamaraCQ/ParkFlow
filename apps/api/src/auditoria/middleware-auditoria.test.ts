import { describe, expect, it } from 'vitest'
import { sanitizarDatos } from './middleware-auditoria'

describe('sanitizarDatos', () => {
  it('redacta secretos sin importar mayúsculas, anidamiento o arreglos', () => {
    expect(sanitizarDatos({
      correo: 'admin@parkflow.test',
      Password: 'uno',
      perfil: { contraseña: 'dos', JWTSecret: 'tres', visible: true },
      items: [{ token: 'cuatro' }, { confirmarContrasena: 'cinco', nombre: 'Ana' }],
      Authorization: 'Bearer seis',
      secreto: 'siete',
    })).toEqual({
      correo: 'admin@parkflow.test',
      Password: '[REDACTADO]',
      perfil: { contraseña: '[REDACTADO]', JWTSecret: '[REDACTADO]', visible: true },
      items: [{ token: '[REDACTADO]' }, { confirmarContrasena: '[REDACTADO]', nombre: 'Ana' }],
      Authorization: '[REDACTADO]',
      secreto: '[REDACTADO]',
    })
  })
})
