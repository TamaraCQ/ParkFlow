import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { firmarToken } from './auth/jwt'
import { prisma } from './lib/db'

const app = crearApp()
const P = 'fase9-test-'
const EMPRESA = `${P}empresa`
const AJENA = `${P}empresa-ajena`
const ADMIN = `${P}admin`
const OPERADOR = `${P}operador`
const SUPERADMIN = `${P}superadmin`
const SUCURSAL = `${P}sucursal`
const SUCURSAL_AJENA = `${P}sucursal-ajena`
const ZONA = `${P}zona`
const ZONA_AJENA = `${P}zona-ajena`
const ESPACIO = `${P}espacio`
const ESPACIO_AJENO = `${P}espacio-ajeno`
const tokenAdmin = firmarToken({ sub: ADMIN, rol: 'ADMINISTRADOR', empresaId: EMPRESA })
const tokenOperador = firmarToken({ sub: OPERADOR, rol: 'OPERADOR', empresaId: EMPRESA, sucursalId: SUCURSAL })
const tokenSuperadmin = firmarToken({ sub: SUPERADMIN, rol: 'SUPERADMIN' })

async function limpiar() {
  await prisma.auditoria.deleteMany({ where: { usuarioId: { startsWith: P } } })
  await prisma.espacio.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.zona.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.usuario.deleteMany({ where: { id: { startsWith: P } } })
  await prisma.sucursal.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.empresa.deleteMany({ where: { id: { in: [EMPRESA, AJENA] } } })
}

async function esperarEvento() {
  for (let intento = 0; intento < 20; intento++) {
    const evento = await prisma.auditoria.findFirst({ where: { usuarioId: ADMIN, accion: 'ACTUALIZAR_ESPACIO' } })
    if (evento) return evento
    await new Promise((resolve) => setTimeout(resolve, 25))
  }
  return undefined
}

describe('Integración de auditoría', () => {
  beforeAll(async () => {
    await limpiar()
    const hash = await bcrypt.hash('fase9-clave', 10)
    await prisma.empresa.createMany({ data: [
      { id: EMPRESA, ruc: '20999999991', nombreComercial: 'Fase 9', razonSocial: 'Fase 9 SAC' },
      { id: AJENA, ruc: '20999999992', nombreComercial: 'Fase 9 ajena', razonSocial: 'Fase 9 Ajena SAC' },
    ] })
    await prisma.sucursal.createMany({ data: [
      { id: SUCURSAL, empresaId: EMPRESA, nombre: 'Fase 9' },
      { id: SUCURSAL_AJENA, empresaId: AJENA, nombre: 'Fase 9 ajena' },
    ] })
    await prisma.usuario.createMany({ data: [
      { id: ADMIN, empresaId: EMPRESA, nombre: 'Admin', apellido: 'Nueve', correo: 'fase9-admin@parkflow.test', contrasenaHash: hash, rol: 'ADMINISTRADOR' },
      { id: OPERADOR, empresaId: EMPRESA, sucursalId: SUCURSAL, nombre: 'Operador', apellido: 'Nueve', correo: 'fase9-operador@parkflow.test', contrasenaHash: hash, rol: 'OPERADOR' },
      { id: SUPERADMIN, nombre: 'Super', apellido: 'Nueve', correo: 'fase9-super@parkflow.test', contrasenaHash: hash, rol: 'SUPERADMIN' },
    ] })
    await prisma.zona.createMany({ data: [
      { id: ZONA, empresaId: EMPRESA, sucursalId: SUCURSAL, nombre: 'Zona 9' },
      { id: ZONA_AJENA, empresaId: AJENA, sucursalId: SUCURSAL_AJENA, nombre: 'Zona ajena 9' },
    ] })
    await prisma.espacio.createMany({ data: [
      { id: ESPACIO, empresaId: EMPRESA, sucursalId: SUCURSAL, zonaId: ZONA, codigo: 'F9-1' },
      { id: ESPACIO_AJENO, empresaId: AJENA, sucursalId: SUCURSAL_AJENA, zonaId: ZONA_AJENA, codigo: 'F9-A' },
    ] })
    await prisma.auditoria.create({ data: {
      empresaId: AJENA, usuarioId: SUPERADMIN, accion: 'EVENTO_AJENO', modulo: 'PRUEBAS', entidad: ESPACIO_AJENO,
    } })
  })

  afterAll(limpiar)

  it('registra solo mutaciones autenticadas exitosas', async () => {
    const get = await request(app).get(`/api/espacios/${ESPACIO}`).set('Authorization', `Bearer ${tokenAdmin}`)
    expect(get.status).toBe(404)
    const fallida = await request(app).patch('/api/espacios/no-existe').set('Authorization', `Bearer ${tokenAdmin}`).send({ estado: 'OCUPADO' })
    expect(fallida.status).toBe(404)
    const exitosa = await request(app).patch(`/api/espacios/${ESPACIO}`).set('Authorization', `Bearer ${tokenAdmin}`).send({ estado: 'RESERVADO' })
    expect(exitosa.status).toBe(200)

    const evento = await esperarEvento()
    expect(evento).toBeTruthy()
    expect(evento).toMatchObject({ empresaId: EMPRESA, usuarioId: ADMIN, accion: 'ACTUALIZAR_ESPACIO', modulo: 'ESPACIOS', entidad: ESPACIO })
    expect(await prisma.auditoria.count({ where: { usuarioId: ADMIN } })).toBe(1)
  })

  it('limita al administrador a su tenant y rechaza al operador', async () => {
    const propio = await request(app).get('/api/auditoria').set('Authorization', `Bearer ${tokenAdmin}`)
    expect(propio.status).toBe(200)
    expect(propio.body.auditorias.every((item: { empresaId: string }) => item.empresaId === EMPRESA)).toBe(true)
    const cruzado = await request(app).get(`/api/auditoria?empresaId=${AJENA}`).set('Authorization', `Bearer ${tokenAdmin}`)
    expect(cruzado.status).toBe(403)
    const operador = await request(app).get('/api/auditoria').set('Authorization', `Bearer ${tokenOperador}`)
    expect(operador.status).toBe(403)
  })

  it('permite al superadministrador listar globalmente y obtener detalle', async () => {
    const listado = await request(app).get('/api/auditoria').set('Authorization', `Bearer ${tokenSuperadmin}`)
    expect(listado.status).toBe(200)
    const ajeno = listado.body.auditorias.find((item: { accion: string }) => item.accion === 'EVENTO_AJENO')
    expect(ajeno.empresa.nombre).toBe('Fase 9 ajena')
    const detalle = await request(app).get(`/api/auditoria/${ajeno.id}`).set('Authorization', `Bearer ${tokenSuperadmin}`)
    expect(detalle.status).toBe(200)
    expect(detalle.body.auditoria.usuario.correo).toBe('fase9-super@parkflow.test')
    const detalleCruzado = await request(app).get(`/api/auditoria/${ajeno.id}`).set('Authorization', `Bearer ${tokenAdmin}`)
    expect(detalleCruzado.status).toBe(403)
  })
})
