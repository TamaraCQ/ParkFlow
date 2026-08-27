import { describe, it, expect, beforeAll } from 'vitest'
import request from 'supertest'
import { crearApp } from './app'
import { prisma } from './lib/db'

const APP = crearApp()

let token = ''
let empresaId = ''

describe('Integración con base de datos (sesión sembrada)', () => {
  beforeAll(async () => {
    const res = await request(APP)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'parkflow2026' })
    expect(res.status).toBe(200)
    token = res.body.token
    empresaId = res.body.usuario.empresaId

    const admin = await prisma.usuario.findUnique({
      where: { correo: 'carlos.mendoza@parkingcentral.pe' },
    })
    expect(admin).toBeTruthy()
    expect(empresaId).toBe(admin?.empresaId)
  })

  it('lista los planes sembrados', async () => {
    const res = await request(APP).get('/api/onboarding/planes')
    expect(res.status).toBe(200)
    const nombres = (res.body.planes as { nombre: string }[]).map((p) => p.nombre)
    expect(nombres).toContain('Básico')
    expect(nombres).toContain('Profesional')
    expect(nombres).toContain('Premium')
  })

  it('obtiene el estado de onboarding de su propia empresa (multi-tenant ok)', async () => {
    const res = await request(APP)
      .get(`/api/onboarding/${empresaId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.empresa.id).toBe(empresaId)
    expect(res.body.empresa.nombreComercial).toBe('Parking Central Perú')
  })

  it('rechaza acceso cruzado a otra empresa (multi-tenant)', async () => {
    const res = await request(APP)
      .get('/api/onboarding/empresa-inexistente')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(403)
    expect(res.body.error.codigo).toBe('ACCESO_DENEGADO')
  })

  it('lista suscripciones de su empresa', async () => {
    const res = await request(APP)
      .get(`/api/onboarding/${empresaId}/suscripciones`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.suscripciones.length).toBeGreaterThan(0)
  })

  it('selecciona un plan (multi-tenant ok)', async () => {
    const planes = await request(APP).get('/api/onboarding/planes')
    const premium = (planes.body.planes as { id: string; nombre: string }[]).find(
      (p) => p.nombre === 'Premium',
    )
    if (!premium) throw new Error('Plan Premium no encontrado')
    const res = await request(APP)
      .post(`/api/onboarding/${empresaId}/seleccionar-plan`)
      .set('Authorization', `Bearer ${token}`)
      .send({ planId: premium.id })
    expect(res.status).toBe(200)
    expect(res.body.suscripcion.planId).toBe(premium.id)
  })
})
