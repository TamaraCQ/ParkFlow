import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { prisma } from './lib/db'
import { calcularImporte } from './tarifa/calculador'

const APP = crearApp()

const CORREO_ADMIN = 'carlos.mendoza@parkingcentral.pe'
const CORREO_OPERADOR = 'operador.demo@parkingcentral.pe'
const PLACA = 'ABC-123'
const PLACA_2 = 'XYZ-789'

let tokenAdmin = ''
let tokenOperador = ''
let empresaId = ''
let sucursalId = ''
let zonaId = ''
let espacioId = ''
let espacioId2 = ''
let estanciaId = ''
let empresaSecundariaId = ''
let operadorSecundarioId = ''

async function crearTarifaActiva() {
  const res = await request(APP)
    .post('/api/tarifas')
    .set('Authorization', `Bearer ${tokenAdmin}`)
    .send({
      sucursalId,
      nombre: `Tarifa estancia demo ${Date.now()}`,
      tipoVehiculo: 'AUTOMOVIL',
      tipoCalculo: 'POR_HORA_INICIADA',
      monto: 5,
      toleranciaMinutos: 0,
      reemplazar: true,
    })
  expect(res.status).toBe(201)
  return res.body.tarifa as {
    id: string
    tipoCalculo: string
    monto: number
    toleranciaMinutos: number
  }
}

async function cerrarConReintento(estanciaId: string, token: string) {
  const primero = await request(APP)
    .post(`/api/estancias/${estanciaId}/salida`)
    .set('Authorization', `Bearer ${token}`)
  if (primero.status === 409 && primero.body.error?.codigo === 'TARIFA_NO_DISPONIBLE') {
    await crearTarifaActiva()
    return request(APP)
      .post(`/api/estancias/${estanciaId}/salida`)
      .set('Authorization', `Bearer ${token}`)
  }
  return primero
}

async function prepararEmpresaSecundaria() {
  const empresa = await prisma.empresa.upsert({
    where: { ruc: '20999999997' },
    create: {
      ruc: '20999999997',
      nombreComercial: 'Empresa Estancias',
      razonSocial: 'Empresa Estancias S.A.C.',
    },
    update: {},
  })
  empresaSecundariaId = empresa.id

  const sucursal = await prisma.sucursal.upsert({
    where: { id: 'sucursal-estancia-secundaria' },
    create: {
      id: 'sucursal-estancia-secundaria',
      empresaId: empresa.id,
      nombre: 'Sucursal Estancia Secundaria',
    },
    update: {},
  })

  const zona = await prisma.zona.upsert({
    where: { id: 'zona-estancia-secundaria' },
    create: {
      id: 'zona-estancia-secundaria',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      nombre: 'Zona Secundaria',
    },
    update: {},
  })

  await prisma.espacio.upsert({
    where: { id: 'espacio-estancia-secundaria' },
    create: {
      id: 'espacio-estancia-secundaria',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      zonaId: zona.id,
      codigo: 'S-01',
    },
    update: {},
  })

  const hash = await bcrypt.hash('password123', 10)
  const operador = await prisma.usuario.upsert({
    where: { correo: 'estancia-secundario@test.pe' },
    create: {
      correo: 'estancia-secundario@test.pe',
      nombre: 'Estancia',
      apellido: 'Secundario',
      contrasenaHash: hash,
      rol: 'OPERADOR',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
    },
    update: {
      contrasenaHash: hash,
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      rol: 'OPERADOR',
    },
  })
  operadorSecundarioId = operador.id
}

describe('Integración de estancias con base de datos', () => {
  beforeAll(async () => {
    const login = await request(APP)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: CORREO_ADMIN, contrasena: 'parkflow2026' })
    expect(login.status).toBe(200)
    tokenAdmin = login.body.token
    empresaId = login.body.usuario.empresaId

    const sucursal = await prisma.sucursal.findFirst({
      where: { empresaId, nombre: 'Sucursal Central' },
    })
    if (!sucursal) throw new Error('No se encontró la sucursal demo')
    sucursalId = sucursal.id

    await prisma.estancia.deleteMany({ where: { placa: { in: [PLACA, PLACA_2] } } })

    const zona =
      (await prisma.zona.findFirst({ where: { id: 'zona-demo', empresaId } })) ??
      (await prisma.zona.findFirst({ where: { empresaId, sucursalId } }))
    if (!zona) throw new Error('No se encontró la zona demo')
    zonaId = zona.id

    const espacio1 = await prisma.espacio.upsert({
      where: { id: 'espacio-estancia-demo-1' },
      create: {
        id: 'espacio-estancia-demo-1',
        empresaId,
        sucursalId,
        zonaId,
        codigo: 'E-01',
      },
      update: {},
    })
    const espacio2 = await prisma.espacio.upsert({
      where: { id: 'espacio-estancia-demo-2' },
      create: {
        id: 'espacio-estancia-demo-2',
        empresaId,
        sucursalId,
        zonaId,
        codigo: 'E-02',
      },
      update: {},
    })
    espacioId = espacio1.id
    espacioId2 = espacio2.id
    await prisma.espacio.updateMany({
      where: { id: { in: [espacioId, espacioId2] }, empresaId },
      data: { estado: 'DISPONIBLE' },
    })

    const hash = await bcrypt.hash('operador2026', 10)
    await prisma.usuario.upsert({
      where: { correo: CORREO_OPERADOR },
      create: {
        correo: CORREO_OPERADOR,
        nombre: 'Operador',
        apellido: 'Demo',
        contrasenaHash: hash,
        rol: 'OPERADOR',
        empresaId,
        sucursalId,
      },
      update: { contrasenaHash: hash, empresaId, sucursalId, rol: 'OPERADOR', activo: true },
    })

    const loginOperador = await request(APP)
      .post('/api/auth/iniciar-sesion')
      .send({ correo: CORREO_OPERADOR, contrasena: 'operador2026' })
    expect(loginOperador.status).toBe(200)
    tokenOperador = loginOperador.body.token
    expect(loginOperador.body.usuario.sucursalId).toBe(sucursalId)

    await prepararEmpresaSecundaria()
  })

  afterAll(async () => {
    await prisma.estancia.deleteMany({ where: { placa: { in: [PLACA, PLACA_2] } } })
    await prisma.tarifa.deleteMany({ where: { nombre: { startsWith: 'Tarifa estancia demo' } } })
    await prisma.espacio.deleteMany({
      where: { id: { in: ['espacio-estancia-demo-1', 'espacio-estancia-demo-2'] } },
    })
    const operador = await prisma.usuario.findUnique({ where: { correo: CORREO_OPERADOR }, select: { id: true } })
    if (operador) await prisma.auditoria.deleteMany({ where: { usuarioId: operador.id } })
    await prisma.usuario.deleteMany({ where: { correo: CORREO_OPERADOR } })
    if (empresaSecundariaId) {
      await prisma.estancia.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.espacio.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.zona.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.auditoria.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.usuario.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.sucursal.deleteMany({ where: { empresaId: empresaSecundariaId } })
      await prisma.empresa.deleteMany({ where: { id: empresaSecundariaId } })
    }
  })

  it('registra la entrada de un vehículo y ocupa el espacio (OPERADOR)', async () => {
    const res = await request(APP)
      .post('/api/estancias/entrada')
      .set('Authorization', `Bearer ${tokenOperador}`)
      .send({ espacioId, placa: PLACA, tipoVehiculo: 'AUTOMOVIL' })
    expect(res.status).toBe(201)
    const estancia = res.body.estancia
    expect(estancia.empresaId).toBe(empresaId)
    expect(estancia.sucursalId).toBe(sucursalId)
    expect(estancia.espacioId).toBe(espacioId)
    expect(estancia.placa).toBe(PLACA)
    expect(estancia.tipoVehiculo).toBe('AUTOMOVIL')
    expect(estancia.estado).toBe('ACTIVA')
    expect(estancia.operadorEntradaId).toBeTruthy()
    expect(estancia.salidaAt).toBeUndefined()
    estanciaId = estancia.id

    const espacioDb = await prisma.espacio.findUnique({ where: { id: espacioId } })
    expect(espacioDb?.estado).toBe('OCUPADO')
    const activaDb = await prisma.estancia.findFirst({
      where: { id: estanciaId, estado: 'ACTIVA' },
    })
    expect(activaDb).toBeTruthy()
  })

  it('rechaza registrar una entrada en un espacio ya ocupado (409)', async () => {
    const res = await request(APP)
      .post('/api/estancias/entrada')
      .set('Authorization', `Bearer ${tokenOperador}`)
      .send({ espacioId, placa: PLACA_2 })
    expect(res.status).toBe(409)
    expect(res.body.error.codigo).toBe('ESPACIO_NO_DISPONIBLE')
  })

  it('rechaza una segunda entrada activa con la misma placa (409)', async () => {
    const res = await request(APP)
      .post('/api/estancias/entrada')
      .set('Authorization', `Bearer ${tokenOperador}`)
      .send({ espacioId: espacioId2, placa: PLACA })
    expect(res.status).toBe(409)
    expect(res.body.error.codigo).toBe('PLACA_ACTIVA_EXISTENTE')
  })

  it('lista las estancias activas de la sucursal', async () => {
    const res = await request(APP)
      .get(`/api/estancias/activas?sucursalId=${sucursalId}`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(res.status).toBe(200)
    const activas = res.body.estancias as { id: string; placa: string; estado: string }[]
    expect(activas.length).toBeGreaterThanOrEqual(1)
    const propia = activas.find((a) => a.id === estanciaId)
    expect(propia?.placa).toBe(PLACA)
    expect(propia?.estado).toBe('ACTIVA')
    expect(activas.every((a) => a.estado === 'ACTIVA')).toBe(true)
  })

  it('registra la salida, libera el espacio y calcula el monto con la tarifa activa', async () => {
    const tarifa = await crearTarifaActiva()

    const resultado = await cerrarConReintento(estanciaId, tokenOperador)
    expect(resultado.status).toBe(200)
    expect(resultado.body.estancia.estado).toBe('CERRADA')
    expect(resultado.body.estancia.salidaAt).toBeTruthy()
    expect(resultado.body.estancia.operadorSalidaId).toBeTruthy()
    expect(resultado.body.duracion).toBeGreaterThan(0)

    const esperado = calcularImporte(
      tarifa.tipoCalculo as Parameters<typeof calcularImporte>[0],
      tarifa.monto,
      tarifa.toleranciaMinutos,
      resultado.body.duracion,
    )
    expect(resultado.body.montoCalculado).toBe(esperado)
    expect(resultado.body.montoCalculado).toBeGreaterThan(0)

    const espacioDb = await prisma.espacio.findUnique({ where: { id: espacioId } })
    expect(espacioDb?.estado).toBe('DISPONIBLE')
  })

  it('rechaza registrar la salida de una estancia ya cerrada (409)', async () => {
    const res = await request(APP)
      .post(`/api/estancias/${estanciaId}/salida`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(res.status).toBe(409)
    expect(res.body.error.codigo).toBe('ESTANCIA_YA_CERRADA')
  })

  it('permite al administrador registrar una entrada eligiendo la sucursal', async () => {
    const res = await request(APP)
      .post('/api/estancias/entrada')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .send({ espacioId: espacioId2, placa: PLACA_2, sucursalId })
    expect(res.status).toBe(201)
    expect(res.body.estancia.sucursalId).toBe(sucursalId)
    expect(res.body.estancia.empresaId).toBe(empresaId)

    const cierreFinal = await cerrarConReintento(res.body.estancia.id, tokenOperador)
    expect(cierreFinal.status).toBe(200)
  })

  it('consulta el historial con filtros y paginación', async () => {
    const res = await request(APP)
      .get(`/api/estancias?sucursalId=${sucursalId}&estado=CERRADA&page=1&limite=10`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(res.status).toBe(200)
    expect(res.body.total).toBeGreaterThanOrEqual(1)
    expect(res.body.page).toBe(1)
    expect(
      (res.body.estancias as { id: string }[]).some((e) => e.id === estanciaId),
    ).toBe(true)
    expect((res.body.estancias as { estado: string }[]).every((e) => e.estado === 'CERRADA')).toBe(
      true,
    )

    const filtrada = await request(APP)
      .get(`/api/estancias?sucursalId=${sucursalId}&placa=ABC&estado=CERRADA`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(filtrada.status).toBe(200)
    expect((filtrada.body.estancias as { placa: string }[]).length).toBeGreaterThan(0)
  })

  it('busca el historial por placa', async () => {
    const res = await request(APP)
      .get(`/api/estancias/placa/${PLACA}`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(res.status).toBe(200)
    expect(
      (res.body.estancias as { placa: string }[]).some((e) => e.placa === PLACA),
    ).toBe(true)
  })

  it('rechaza registrar la salida de una estancia de otra empresa (403)', async () => {
    const secundaria = await prisma.estancia.create({
      data: {
        empresaId: empresaSecundariaId,
        sucursalId: 'sucursal-estancia-secundaria',
        espacioId: 'espacio-estancia-secundaria',
        placa: 'ZZZ-999',
        tipoVehiculo: 'AUTOMOVIL',
        operadorEntradaId: operadorSecundarioId,
      },
    })
    const res = await request(APP)
      .post(`/api/estancias/${secundaria.id}/salida`)
      .set('Authorization', `Bearer ${tokenOperador}`)
    expect(res.status).toBe(403)
    expect(res.body.error.codigo).toBe('ACCESO_DENEGADO')
  })

  it('rechaza registrar una entrada en un espacio de otra empresa (403)', async () => {
    const res = await request(APP)
      .post('/api/estancias/entrada')
      .set('Authorization', `Bearer ${tokenOperador}`)
      .send({ espacioId: 'espacio-estancia-secundaria', placa: 'AAA-111' })
    expect(res.status).toBe(403)
    expect(res.body.error.codigo).toBe('ACCESO_DENEGADO')
  })
})
