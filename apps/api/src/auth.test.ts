import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { crearApp } from './app'
import { crearContexto } from './contexto'
import { RepositorioUsuarioMemoria } from './auth/repositorio-usuario'

/** Crea una app aislada con repositorio en memoria (sin depender de la BD). */
function crearAppPrueba() {
  return crearApp({ contexto: crearContexto(new RepositorioUsuarioMemoria()) })
}

describe('Autenticación', () => {
  it('inicia sesión con credenciales válidas y devuelve token y usuario', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'parkflow2026' })
    expect(res.status).toBe(200)
    expect(res.body.token).toBeTruthy()
    expect(res.body.usuario.rol).toBe('ADMINISTRADOR')
    expect(res.body.usuario).not.toHaveProperty('contrasenaHash')
  })

  it('rechaza credenciales inválidas', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'incorrecta' })
    expect(res.status).toBe(401)
    expect(res.body.error.codigo).toBe('CREDENCIALES_INVALIDAS')
  })

  it('valida el correo en el inicio de sesión', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'correo-invalido', contrasena: 'parkflow2026' })
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('VALIDACION')
  })

  it('valida la longitud de la contraseña en el registro', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/registro')
      .send({
        nombre: 'Ana',
        apellido: 'Lopez',
        correo: 'ana@correo.pe',
        contrasena: 'corta',
        confirmarContrasena: 'corta',
      })
    expect(res.status).toBe(422)
    expect(res.body.error.codigo).toBe('VALIDACION')
  })

  it('rechaza registro con contraseñas que no coinciden', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/registro')
      .send({
        nombre: 'Ana',
        apellido: 'Lopez',
        correo: 'ana@correo.pe',
        contrasena: 'secreta123',
        confirmarContrasena: 'distinta123',
      })
    expect(res.status).toBe(422)
  })

  it('registra un nuevo usuario y devuelve token', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .post('/api/auth/registro')
      .send({
        nombre: 'Ana',
        apellido: 'Lopez',
        correo: 'ana@correo.pe',
        contrasena: 'secreta123',
        confirmarContrasena: 'secreta123',
      })
    expect(res.status).toBe(201)
    expect(res.body.token).toBeTruthy()
  })

  it('rechaza correo duplicado al registrar', async () => {
    const app = crearAppPrueba()
    const payload = {
      nombre: 'Duplicado',
      apellido: 'Test',
      correo: 'carlos.mendoza@parkingcentral.pe',
      contrasena: 'secreta123',
      confirmarContrasena: 'secreta123',
    }
    await request(app).post('/api/auth/registro').send(payload)
    const res = await request(app).post('/api/auth/registro').send(payload)
    expect(res.status).toBe(409)
    expect(res.body.error.codigo).toBe('CORREO_EN_USO')
  })
})

describe('Protección de rutas', () => {
  it('rechaza acceso sin token', async () => {
    const app = crearAppPrueba()
    const res = await request(app).get('/api/usuario/actual')
    expect(res.status).toBe(401)
  })

  it('rechaza token inválido', async () => {
    const app = crearAppPrueba()
    const res = await request(app)
      .get('/api/usuario/actual')
      .set('Authorization', 'Bearer token-invalido')
    expect(res.status).toBe(401)
    expect(res.body.error.codigo).toBe('TOKEN_INVALIDO')
  })

  it('acepta acceso con token válido', async () => {
    const app = crearAppPrueba()
    const login = await request(app)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'parkflow2026' })
    const res = await request(app)
      .get('/api/usuario/actual')
      .set('Authorization', `Bearer ${login.body.token}`)
    expect(res.status).toBe(200)
    expect(res.body.usuario.rol).toBe('ADMINISTRADOR')
  })
})
