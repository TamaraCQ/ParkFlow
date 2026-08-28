import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { prisma } from './lib/db'

const app = crearApp()
const PREFIJO = 'fase7-test-'
const EMPRESA_ID = `${PREFIJO}empresa`
const EMPRESA_AJENA_ID = `${PREFIJO}empresa-ajena`
const SUCURSAL_ID = `${PREFIJO}sucursal`
const SUCURSAL_2_ID = `${PREFIJO}sucursal-2`
const SUCURSAL_AJENA_ID = `${PREFIJO}sucursal-ajena`
const OPERADOR_ID = `${PREFIJO}operador`
const OPERADOR_SIN_TURNO_ID = `${PREFIJO}operador-sin-turno`
const ADMIN_ID = `${PREFIJO}admin`
const OPERADOR_AJENO_ID = `${PREFIJO}operador-ajeno`
const ESPACIO_ID = `${PREFIJO}espacio`
const ESPACIO_2_ID = `${PREFIJO}espacio-2`
const ESPACIO_AJENO_ID = `${PREFIJO}espacio-ajeno`

let tokenOperador = ''
let tokenSinTurno = ''
let tokenAdmin = ''
let turnoAjenoId = ''
let pagoAjenoId = ''

async function limpiarDatos() {
  await prisma.pago.deleteMany({ where: { empresaId: { in: [EMPRESA_ID, EMPRESA_AJENA_ID] } } })
  await prisma.turno.deleteMany({ where: { empresaId: { in: [EMPRESA_ID, EMPRESA_AJENA_ID] } } })
  await prisma.estancia.deleteMany({ where: { empresaId: { in: [EMPRESA_ID, EMPRESA_AJENA_ID] } } })
}

async function crearEstancia(id: string, estado: 'ACTIVA' | 'CERRADA' = 'CERRADA') {
  return prisma.estancia.create({
    data: {
      id,
      empresaId: EMPRESA_ID,
      sucursalId: SUCURSAL_ID,
      espacioId: ESPACIO_ID,
      placa: id.slice(-10).toUpperCase(),
      tipoVehiculo: 'AUTOMOVIL',
      operadorEntradaId: OPERADOR_ID,
      operadorSalidaId: estado === 'CERRADA' ? OPERADOR_ID : undefined,
      salidaAt: estado === 'CERRADA' ? new Date() : undefined,
      estado,
    },
  })
}

async function abrirTurno(token = tokenOperador, sucursalId = SUCURSAL_ID, cajaInicial = 100) {
  return request(app)
    .post('/api/turnos/abrir')
    .set('Authorization', `Bearer ${token}`)
    .send({ sucursalId, cajaInicial })
}

async function registrarPago(
  estanciaId: string,
  metodo = 'EFECTIVO',
  monto = 10,
  token = tokenOperador,
) {
  return request(app)
    .post('/api/pagos')
    .set('Authorization', `Bearer ${token}`)
    .send({ estanciaId, metodo, monto })
}

async function prepararEstructura() {
  const hash = await bcrypt.hash('fase7-clave', 10)
  await prisma.empresa.createMany({
    data: [
      { id: EMPRESA_ID, ruc: '20977777771', nombreComercial: 'Fase 7', razonSocial: 'Fase 7 SAC' },
      { id: EMPRESA_AJENA_ID, ruc: '20977777772', nombreComercial: 'Fase 7 ajena', razonSocial: 'Fase 7 Ajena SAC' },
    ],
    skipDuplicates: true,
  })
  await prisma.sucursal.createMany({
    data: [
      { id: SUCURSAL_ID, empresaId: EMPRESA_ID, nombre: 'Sucursal Fase 7' },
      { id: SUCURSAL_2_ID, empresaId: EMPRESA_ID, nombre: 'Sucursal Fase 7 Dos' },
      { id: SUCURSAL_AJENA_ID, empresaId: EMPRESA_AJENA_ID, nombre: 'Sucursal ajena Fase 7' },
    ],
    skipDuplicates: true,
  })
  await prisma.usuario.createMany({
    data: [
      {
        id: OPERADOR_ID,
        empresaId: EMPRESA_ID,
        sucursalId: SUCURSAL_ID,
        nombre: 'Operador',
        apellido: 'Fase Siete',
        correo: 'fase7-operador@parkflow.test',
        contrasenaHash: hash,
        rol: 'OPERADOR',
      },
      {
        id: OPERADOR_SIN_TURNO_ID,
        empresaId: EMPRESA_ID,
        sucursalId: SUCURSAL_ID,
        nombre: 'Operador',
        apellido: 'Sin Turno',
        correo: 'fase7-sin-turno@parkflow.test',
        contrasenaHash: hash,
        rol: 'OPERADOR',
      },
      {
        id: ADMIN_ID,
        empresaId: EMPRESA_ID,
        nombre: 'Admin',
        apellido: 'Fase Siete',
        correo: 'fase7-admin@parkflow.test',
        contrasenaHash: hash,
        rol: 'ADMINISTRADOR',
      },
      {
        id: OPERADOR_AJENO_ID,
        empresaId: EMPRESA_AJENA_ID,
        sucursalId: SUCURSAL_AJENA_ID,
        nombre: 'Operador',
        apellido: 'Ajeno',
        correo: 'fase7-ajeno@parkflow.test',
        contrasenaHash: hash,
        rol: 'OPERADOR',
      },
    ],
    skipDuplicates: true,
  })
  await prisma.zona.createMany({
    data: [
      { id: `${PREFIJO}zona`, empresaId: EMPRESA_ID, sucursalId: SUCURSAL_ID, nombre: 'Zona Fase 7' },
      { id: `${PREFIJO}zona-2`, empresaId: EMPRESA_ID, sucursalId: SUCURSAL_2_ID, nombre: 'Zona Fase 7 Dos' },
      { id: `${PREFIJO}zona-ajena`, empresaId: EMPRESA_AJENA_ID, sucursalId: SUCURSAL_AJENA_ID, nombre: 'Zona ajena' },
    ],
    skipDuplicates: true,
  })
  await prisma.espacio.createMany({
    data: [
      { id: ESPACIO_ID, empresaId: EMPRESA_ID, sucursalId: SUCURSAL_ID, zonaId: `${PREFIJO}zona`, codigo: 'F7-1' },
      { id: ESPACIO_2_ID, empresaId: EMPRESA_ID, sucursalId: SUCURSAL_2_ID, zonaId: `${PREFIJO}zona-2`, codigo: 'F7-2' },
      { id: ESPACIO_AJENO_ID, empresaId: EMPRESA_AJENA_ID, sucursalId: SUCURSAL_AJENA_ID, zonaId: `${PREFIJO}zona-ajena`, codigo: 'F7-A' },
    ],
    skipDuplicates: true,
  })
}

async function iniciarSesion(correo: string) {
  const respuesta = await request(app)
    .post('/api/auth/iniciar-sesion')
    .send({ correo, contrasena: 'fase7-clave' })
  expect(respuesta.status).toBe(200)
  return respuesta.body.token as string
}

describe('Integración de caja, turnos y pagos', () => {
  beforeAll(async () => {
    await prepararEstructura()
    tokenOperador = await iniciarSesion('fase7-operador@parkflow.test')
    tokenSinTurno = await iniciarSesion('fase7-sin-turno@parkflow.test')
    tokenAdmin = await iniciarSesion('fase7-admin@parkflow.test')
  })

  beforeEach(async () => {
    await limpiarDatos()
    await crearEstancia(`${PREFIJO}estancia-1`)
    await crearEstancia(`${PREFIJO}estancia-2`)
    await crearEstancia(`${PREFIJO}estancia-3`)
    await crearEstancia(`${PREFIJO}estancia-4`)
    await crearEstancia(`${PREFIJO}estancia-activa`, 'ACTIVA')

    const estanciaAjena = await prisma.estancia.create({
      data: {
        id: `${PREFIJO}estancia-ajena`,
        empresaId: EMPRESA_AJENA_ID,
        sucursalId: SUCURSAL_AJENA_ID,
        espacioId: ESPACIO_AJENO_ID,
        placa: 'AJENA-7',
        tipoVehiculo: 'AUTOMOVIL',
        operadorEntradaId: OPERADOR_AJENO_ID,
        operadorSalidaId: OPERADOR_AJENO_ID,
        salidaAt: new Date(),
        estado: 'CERRADA',
      },
    })
    const turnoAjeno = await prisma.turno.create({
      data: {
        empresaId: EMPRESA_AJENA_ID,
        sucursalId: SUCURSAL_AJENA_ID,
        operadorId: OPERADOR_AJENO_ID,
        cajaInicial: 0,
      },
    })
    const pagoAjeno = await prisma.pago.create({
      data: {
        empresaId: EMPRESA_AJENA_ID,
        estanciaId: estanciaAjena.id,
        operadorId: OPERADOR_AJENO_ID,
        monto: 8,
        metodo: 'EFECTIVO',
      },
    })
    turnoAjenoId = turnoAjeno.id
    pagoAjenoId = pagoAjeno.id
  })

  afterAll(async () => {
    await limpiarDatos()
    await prisma.espacio.deleteMany({ where: { id: { startsWith: PREFIJO } } })
    await prisma.zona.deleteMany({ where: { id: { startsWith: PREFIJO } } })
    await prisma.auditoria.deleteMany({ where: { usuarioId: { startsWith: PREFIJO } } })
    await prisma.usuario.deleteMany({ where: { id: { startsWith: PREFIJO } } })
    await prisma.sucursal.deleteMany({ where: { id: { startsWith: PREFIJO } } })
    await prisma.empresa.deleteMany({ where: { id: { in: [EMPRESA_ID, EMPRESA_AJENA_ID] } } })
  })

  it('abre un turno y rechaza un segundo turno del mismo operador', async () => {
    const apertura = await abrirTurno()
    expect(apertura.status).toBe(201)
    expect(apertura.body.turno.estado).toBe('ABIERTO')
    expect(apertura.body.turno.cajaInicial).toBe(100)

    const duplicado = await abrirTurno()
    expect(duplicado.status).toBe(409)
    expect(duplicado.body.error.codigo).toBe('TURNO_ABIERTO_EXISTENTE')

    const actual = await request(app)
      .get(`/api/turnos/actual?sucursalId=${SUCURSAL_ID}`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(actual.status).toBe(200)
    expect(actual.body.turno.id).toBe(apertura.body.turno.id)
  })

  it('registra el pago de una estancia cerrada, lo lista dentro del tenant y rechaza duplicados', async () => {
    await abrirTurno()
    const pago = await registrarPago(`${PREFIJO}estancia-1`, 'TARJETA', 25.5)
    expect(pago.status).toBe(201)
    expect(pago.body.pago.monto).toBe(25.5)
    expect(pago.body.pago.sucursalId).toBe(SUCURSAL_ID)

    const duplicado = await registrarPago(`${PREFIJO}estancia-1`, 'EFECTIVO', 25.5)
    expect(duplicado.status).toBe(409)
    expect(duplicado.body.error.codigo).toBe('PAGO_DUPLICADO')

    const listado = await request(app)
      .get(`/api/pagos?sucursalId=${SUCURSAL_ID}`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(listado.status).toBe(200)
    expect(listado.body.pagos.some((item: { id: string }) => item.id === pago.body.pago.id)).toBe(true)
    expect(listado.body.pagos.every((item: { empresaId: string }) => item.empresaId === EMPRESA_ID)).toBe(true)
  })

  it('exige turno abierto y una estancia cerrada para cobrar', async () => {
    const sinTurno = await registrarPago(`${PREFIJO}estancia-1`, 'EFECTIVO', 10, tokenSinTurno)
    expect(sinTurno.status).toBe(409)
    expect(sinTurno.body.error.codigo).toBe('TURNO_REQUERIDO')

    await abrirTurno()
    const activa = await registrarPago(`${PREFIJO}estancia-activa`)
    expect(activa.status).toBe(409)
    expect(activa.body.error.codigo).toBe('ESTANCIA_NO_CERRADA')
  })

  it('permite anular únicamente al administrador sin eliminar el pago', async () => {
    await abrirTurno()
    const creado = await registrarPago(`${PREFIJO}estancia-1`)
    const pagoId = creado.body.pago.id as string

    const operador = await request(app)
      .post(`/api/pagos/${pagoId}/anular`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(operador.status).toBe(403)
    expect(operador.body.error.codigo).toBe('ROL_NO_PERMITIDO')

    const admin = await request(app)
      .post(`/api/pagos/${pagoId}/anular`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
    expect(admin.status).toBe(200)
    expect(admin.body.pago.estado).toBe('ANULADO')
    expect(await prisma.pago.findUnique({ where: { id: pagoId } })).toBeTruthy()
  })

  it('cierra el turno atómicamente con agregados y diferencia e impide cobrar después', async () => {
    const apertura = await abrirTurno(tokenOperador, SUCURSAL_ID, 100)
    await registrarPago(`${PREFIJO}estancia-1`, 'EFECTIVO', 10)
    await registrarPago(`${PREFIJO}estancia-2`, 'TARJETA', 20)
    await registrarPago(`${PREFIJO}estancia-3`, 'YAPE', 30)

    const cierre = await request(app)
      .post(`/api/turnos/${apertura.body.turno.id}/cerrar`)
      .set('Authorization', `Bearer ${tokenOperador}`)
      .send({ efectivoReal: 115 })
    expect(cierre.status).toBe(200)
    expect(cierre.body.resumen).toMatchObject({
      efectivo: 10,
      tarjetas: 20,
      pagosDigitales: 30,
      totalRecaudado: 60,
      efectivoEsperado: 110,
      efectivoReal: 115,
      diferencia: 5,
      cantidadPagos: 3,
    })
    expect(cierre.body.turno.estado).toBe('CERRADO')

    const posterior = await registrarPago(`${PREFIJO}estancia-4`)
    expect(posterior.status).toBe(409)
    expect(posterior.body.error.codigo).toBe('TURNO_REQUERIDO')
  })

  it('responde 403 al consultar recursos de otro tenant', async () => {
    const pago = await request(app)
      .get(`/api/pagos/${pagoAjenoId}`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
    expect(pago.status).toBe(403)
    expect(pago.body.error.codigo).toBe('ACCESO_DENEGADO')

    const turno = await request(app)
      .get(`/api/turnos/${turnoAjenoId}/resumen`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
    expect(turno.status).toBe(403)
    expect(turno.body.error.codigo).toBe('ACCESO_DENEGADO')

    const cobro = await registrarPago(`${PREFIJO}estancia-ajena`)
    expect(cobro.status).toBe(403)
    expect(cobro.body.error.codigo).toBe('ACCESO_DENEGADO')
  })
})
