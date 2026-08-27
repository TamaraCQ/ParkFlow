import { describe, it, expect } from 'vitest'
import request from 'supertest'
import { crearApp } from './app'

describe('API ParkFlow', () => {
  it('responde a la ruta de salud', async () => {
    const app = crearApp()
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body.estado).toBe('ok')
    expect(res.body.servicio).toBe('parkflow-api')
  })
})
