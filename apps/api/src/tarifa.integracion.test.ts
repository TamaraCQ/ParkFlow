import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { prisma } from './lib/db'
import { firmarToken } from './auth/jwt'

const APP = crearApp()

let token = ''
let empresaId = ''
let sucursalId = ''
let empresaSecundariaId = ''
let sucursalSecundariaId = ''
let tarifaId = ''

async function limpiarTarifasPrueba() {
  await prisma.tarifa.deleteMany({
    where: {
      nombre: { in: ['Tarifa por hora Auto', 'Tarifa reemplazo', 'Otra tarifa hora'] },
    },
  })
}

describe('Integración de tarifas con base de datos', () => {
  beforeAll(async () => {
    const res = await request(APP)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: 'carlos.mendoza@parkingcentral.pe', contrasena: 'parkflow2026' })
    expect(res.status).toBe(200)
    token = res.body.token
    empresaId = res.body.usuario.empresaId

    const sucursal = await prisma.sucursal.findFirst({
      where: { empresaId, nombre: 'Sucursal Central' },
    })
    if (!sucursal) throw new Error('No se encontró la sucursal demo')
    sucursalId = sucursal.id

    await limpiarTarifasPrueba()
    await prepararEmpresaSecundaria()
  })

  async function prepararEmpresaSecundaria() {
    const empresa = await prisma.empresa.upsert({
      where: { ruc: '20999999998' },
      create: {
        ruc: '20999999998',
        nombreComercial: 'Empresa Tarifas',
        razonSocial: 'Empresa Tarifas S.A.C.',
      },
      update: {},
    })
    empresaSecundariaId = empresa.id

    const sucursal = await prisma.sucursal.upsert({
      where: { id: 'sucursal-tarifa-secundaria' },
      create: {
        id: 'sucursal-tarifa-secundaria',
        empresaId: empresa.id,
        nombre: 'Sucursal Tarifa Secundaria',
      },
      update: {},
    })
    sucursalSecundariaId = sucursal.id

    const hash = await bcrypt.hash('password123', 10)
    await prisma.usuario.upsert({
      where: { correo: 'tarifa-secundario@test.pe' },
      create: {
        correo: 'tarifa-secundario@test.pe',
        nombre: 'Tarifa',
        apellido: 'Secundario',
        contrasenaHash: hash,
        rol: 'ADMINISTRADOR',
        empresaId: empresa.id,
      },
      update: { contrasenaHash: hash, empresaId: empresa.id, rol: 'ADMINISTRADOR' },
    })
  }

  afterAll(async () => {
    await prisma.tarifa.deleteMany({ where: { empresaId } })
    if (empresaSecundariaId) {
      await prisma.tarifa.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.auditoria.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.usuario.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.sucursal.deleteMany({ where: { id: sucursalSecundariaId } })
      await prisma.empresa.deleteMany({ where: { id: empresaSecundariaId } })
    }
  })

  it('crea una tarifa (ADMINISTRADOR)', async () => {
    const res = await request(APP)
      .post('/api/tarifas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sucursalId,
        nombre: 'Tarifa por hora Auto',
        tipoVehiculo: 'AUTOMOVIL',
        tipoCalculo: 'POR_HORA',
        monto: 5,
        toleranciaMinutos: 10,
      })
    expect(res.status).toBe(201)
    expect(res.body.tarifa.sucursalId).toBe(sucursalId)
    expect(res.body.tarifa.tipoCalculo).toBe('POR_HORA')
    expect(res.body.tarifa.monto).toBe(5)
    expect(res.body.tarifa.activo).toBe(true)
    tarifaId = res.body.tarifa.id
  })

  it('lista las tarifas de la sucursal', async () => {
    const res = await request(APP)
      .get(`/api/tarifas?sucursalId=${sucursalId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    const tarifas = res.body.tarifas as { empresaId: string }[]
    expect(tarifas.length).toBeGreaterThan(0)
    expect(tarifas.every((t) => t.empresaId === empresaId)).toBe(true)
  })

  it('rechaza crear un duplicado activo con el mismo tipo de vehículo y cálculo (409)', async () => {
    const res = await request(APP)
      .post('/api/tarifas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sucursalId,
        nombre: 'Otra tarifa hora',
        tipoVehiculo: 'AUTOMOVIL',
        tipoCalculo: 'POR_HORA',
        monto: 6,
      })
    expect(res.status).toBe(409)
    expect(res.body.error.codigo).toBe('TARIFA_ACTIVA_EXISTENTE')
  })

  it('reemplaza la tarifa activa cuando se envía reemplazar=true', async () => {
    const res = await request(APP)
      .post('/api/tarifas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        sucursalId,
        nombre: 'Tarifa reemplazo',
        tipoVehiculo: 'AUTOMOVIL',
        tipoCalculo: 'POR_HORA',
        monto: 7,
        reemplazar: true,
      })
    expect(res.status).toBe(201)

    const antiguas = await prisma.tarifa.findMany({
      where: { id: tarifaId, activo: true },
    })
    expect(antiguas).toHaveLength(0)

    tarifaId = res.body.tarifa.id
  })

  it('edita la tarifa', async () => {
    const res = await request(APP)
      .patch(`/api/tarifas/${tarifaId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ monto: 8, toleranciaMinutos: 15 })
    expect(res.status).toBe(200)
    expect(res.body.tarifa.monto).toBe(8)
    expect(res.body.tarifa.toleranciaMinutos).toBe(15)
  })

  it('desactiva la tarifa', async () => {
    const res = await request(APP)
      .delete(`/api/tarifas/${tarifaId}`)
      .set('Authorization', `Bearer ${token}`)
    expect(res.status).toBe(200)
    expect(res.body.tarifa.activo).toBe(false)

    const resLista = await request(APP)
      .get(`/api/tarifas?sucursalId=${sucursalId}`)
      .set('Authorization', `Bearer ${token}`)
    const tarifas = resLista.body.tarifas as { id: string; activo: boolean }[]
    expect(tarifas.find((t) => t.id === tarifaId)?.activo).toBe(false)
  })

  it('rechaza acceso cruzado a tarifa de otra empresa (403)', async () => {
    const tokenSecundario = firmarToken({
      sub: 'usuario-tarifa-secundario',
      rol: 'ADMINISTRADOR',
      empresaId: empresaSecundariaId,
    })
    const res = await request(APP)
      .get(`/api/tarifas/${tarifaId}`)
      .set('Authorization', `Bearer ${tokenSecundario}`)
    expect(res.status).toBe(403)
    expect(res.body.error.codigo).toBe('ACCESO_DENEGADO')
  })
})
