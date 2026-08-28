import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { prisma } from './lib/db'
import { firmarToken } from './auth/jwt'

const APP = crearApp()

let token = ''
let empresaId = ''
let empresaSecundariaId = ''
let sucursalId = ''

describe('Integración de sucursales, zonas y espacios con base de datos', () => {
  beforeAll(async () => {
    const res = await request(APP)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'parkflow2026' })
    expect(res.status).toBe(200)
    token = res.body.token
    empresaId = res.body.usuario.empresaId

    await limpiarSucursalPrueba()
    await prepararEmpresaSecundaria()
  })

  async function limpiarSucursalPrueba() {
    const existentes = await prisma.sucursal.findMany({
      where: { nombre: 'Sucursal Norte' },
      select: { id: true },
    })
    for (const s of existentes) {
      await prisma.espacio.deleteMany({ where: { sucursalId: s.id } })
      await prisma.zona.deleteMany({ where: { sucursalId: s.id } })
    }
    await prisma.sucursal.deleteMany({ where: { nombre: 'Sucursal Norte' } })
  }

  async function prepararEmpresaSecundaria() {
    const empresa = await prisma.empresa.upsert({
      where: { ruc: '20999999999' },
      create: {
        ruc: '20999999999',
        nombreComercial: 'Empresa Secundaria',
        razonSocial: 'Empresa Secundaria S.A.C.',
      },
      update: {},
    })
    empresaSecundariaId = empresa.id
    const hash = await bcrypt.hash('password123', 10)
    await prisma.usuario.upsert({
      where: { correo: 'secundario@test.pe' },
      create: {
        correo: 'secundario@test.pe',
        nombre: 'Sec undario',
        apellido: 'Prueba',
        contrasenaHash: hash,
        rol: 'ADMINISTRADOR',
        empresaId: empresa.id,
      },
      update: { contrasenaHash: hash, empresaId: empresa.id, rol: 'ADMINISTRADOR' },
    })
  }

  afterAll(async () => {
    await limpiarSucursalPrueba()
    if (empresaSecundariaId) {
      await prisma.auditoria.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.usuario.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.sucursal.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.espacio.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.zona.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.suscripcion.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.empresa.deleteMany({ where: { id: empresaSecundariaId } })
    }
  })

  it('crea una sucursal (ADMINISTRADOR)', async () => {
    const res = await request(APP)
      .post('/api/sucursales')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nombre: 'Sucursal Norte',
        direccion: 'Av. Los Alisos 100, Lima',
        telefono: '01-999-8888',
        capacidad: 40,
      })
    expect(res.status).toBe(201)
    expect(res.body.sucursal.nombre).toBe('Sucursal Norte')
    expect(res.body.sucursal.empresaId).toBe(empresaId)
    sucursalId = res.body.sucursal.id
  })

  it('lista las sucursales de la empresa', async () => {
    const res = await request(APP)
      .get('/api/sucursales')
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    const ids = (res.body.sucursales as { id: string; empresaId: string }[]).map((s) => s.empresaId)
    expect(ids).toContain(empresaId)
    expect(ids.every((id) => id === empresaId)).toBe(true)
  })

  it('crea una zona en la sucursal', async () => {
    const res = await request(APP)
      .post(`/api/sucursales/${sucursalId}/zonas`)
      .set('Authorization', `Bearer ${token}`)
      .send({ nombre: 'Zona B' })
    expect(res.status).toBe(201)
    expect(res.body.zona.nombre).toBe('Zona B')
    expect(res.body.zona.sucursalId).toBe(sucursalId)
  })

  it('crea espacios en lote en una zona', async () => {
    const resZona = await request(APP)
      .get(`/api/sucursales/${sucursalId}`)
      .set('Authorization', `Bearer ${token}`)
    const zonaId = resZona.body.zonas[0].id

    const res = await request(APP)
      .post(`/api/zonas/${zonaId}/espacios`)
      .set('Authorization', `Bearer ${token}`)
      .send({ cantidad: 3, codigoInicio: 'B-01', tipoVehiculo: 'AUTOMOVIL' })
    expect(res.status).toBe(201)
    expect(res.body.espacios).toHaveLength(3)
    const codigos = (res.body.espacios as { codigo: string }[]).map((e) => e.codigo)
    expect(codigos).toEqual(['B-01', 'B-02', 'B-03'])
    expect(res.body.espacios[0].zonaId).toBe(zonaId)
    expect(res.body.espacios[0].estado).toBe('DISPONIBLE')
  })

  it('cambia el estado de un espacio', async () => {
    const resLista = await request(APP)
      .get(`/api/sucursales/${sucursalId}/mapa`)
      .set('Authorization', `Bearer ${token}`)
    const mapa = resLista.body.zonaEnMapa as { zona: { id: string }; espacios: { id: string; estado: string }[] }[]
    const espacio = mapa[0]?.espacios[0]
    if (!espacio) throw new Error('No se encontró un espacio para actualizar estado')
    const res = await request(APP)
      .patch(`/api/espacios/${espacio.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ estado: 'OCUPADO' })
    expect(res.status).toBe(200)
    expect(res.body.espacio.estado).toBe('OCUPADO')
  })

  it('obtiene el mapa de la sucursal con sus zonas y espacios', async () => {
    const res = await request(APP)
      .get(`/api/sucursales/${sucursalId}/mapa`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    const mapa = res.body.zonaEnMapa as { zona: { nombre: string }; espacios: unknown[] }[]
    expect(mapa.length).toBeGreaterThan(0)
    expect(mapa[0].espacios.length).toBeGreaterThan(0)
  })

  it('rechaza acceso cruzado a sucursal de otra empresa (403)', async () => {
    const tokenSecundario = firmarToken({
      sub: 'usuario-secundario',
      rol: 'ADMINISTRADOR',
      empresaId: empresaSecundariaId,
    })
    const res = await request(APP)
      .get(`/api/sucursales/${sucursalId}`)
      .set('Authorization', `Bearer ${tokenSecundario}`)
    expect(res.status).toBe(403)
    expect(res.body.error.codigo).toBe('ACCESO_DENEGADO')
  })
})
