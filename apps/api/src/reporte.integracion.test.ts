import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import { crearApp } from './app'
import { prisma } from './lib/db'

const app = crearApp()
const P = 'fase8-test-'
const EMPRESA = `${P}empresa`
const AJENA = `${P}empresa-ajena`
const S1 = `${P}sucursal-1`
const S2 = `${P}sucursal-2`
const SA = `${P}sucursal-ajena`
const ADMIN = `${P}admin`
const OPERADOR = `${P}operador`
const SUPERADMIN = `${P}superadmin`
const OP_AJENO = `${P}operador-ajeno`
const DESDE = '2026-08-01'
const HASTA = '2026-08-05'
let tokenAdmin = ''
let tokenOperador = ''
let tokenSuperadmin = ''

async function limpiar() {
  await prisma.pago.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.estancia.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.espacio.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.zona.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.turno.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.auditoria.deleteMany({ where: { usuarioId: { startsWith: P } } })
  await prisma.usuario.deleteMany({ where: { id: { startsWith: P } } })
  await prisma.sucursal.deleteMany({ where: { empresaId: { in: [EMPRESA, AJENA] } } })
  await prisma.empresa.deleteMany({ where: { id: { in: [EMPRESA, AJENA] } } })
}

async function login(correo: string) {
  const respuesta = await request(app).post('/api/auth/iniciar-sesion').send({
    correo,
    contrasena: 'fase8-clave',
  })
  expect(respuesta.status).toBe(200)
  return respuesta.body.token as string
}

async function preparar() {
  await limpiar()
  const hash = await bcrypt.hash('fase8-clave', 10)
  await prisma.empresa.createMany({ data: [
    { id: EMPRESA, ruc: '20888888881', nombreComercial: 'Fase 8', razonSocial: 'Fase 8 SAC' },
    { id: AJENA, ruc: '20888888882', nombreComercial: 'Fase 8 ajena', razonSocial: 'Fase 8 Ajena SAC' },
  ] })
  await prisma.sucursal.createMany({ data: [
    { id: S1, empresaId: EMPRESA, nombre: 'Centro', capacidad: 10 },
    { id: S2, empresaId: EMPRESA, nombre: 'Norte', capacidad: 5 },
    { id: SA, empresaId: AJENA, nombre: 'Ajena', capacidad: 20 },
  ] })
  await prisma.usuario.createMany({ data: [
    { id: ADMIN, empresaId: EMPRESA, nombre: 'Admin', apellido: 'Fase 8', correo: 'fase8-admin@parkflow.test', contrasenaHash: hash, rol: 'ADMINISTRADOR' },
    { id: OPERADOR, empresaId: EMPRESA, sucursalId: S1, nombre: 'Operador', apellido: 'Fase 8', correo: 'fase8-operador@parkflow.test', contrasenaHash: hash, rol: 'OPERADOR' },
    { id: SUPERADMIN, nombre: 'Super', apellido: 'Fase 8', correo: 'fase8-superadmin@parkflow.test', contrasenaHash: hash, rol: 'SUPERADMIN' },
    { id: OP_AJENO, empresaId: AJENA, sucursalId: SA, nombre: 'Ajeno', apellido: 'Fase 8', correo: 'fase8-ajeno@parkflow.test', contrasenaHash: hash, rol: 'OPERADOR' },
  ] })
  await prisma.zona.createMany({ data: [
    { id: `${P}zona-1`, empresaId: EMPRESA, sucursalId: S1, nombre: 'Planta baja' },
    { id: `${P}zona-2`, empresaId: EMPRESA, sucursalId: S2, nombre: 'Patio' },
    { id: `${P}zona-ajena`, empresaId: AJENA, sucursalId: SA, nombre: 'Zona ajena' },
  ] })
  await prisma.espacio.createMany({ data: [
    { id: `${P}espacio-1`, empresaId: EMPRESA, sucursalId: S1, zonaId: `${P}zona-1`, codigo: 'F8-1', estado: 'DISPONIBLE' },
    { id: `${P}espacio-2`, empresaId: EMPRESA, sucursalId: S1, zonaId: `${P}zona-1`, codigo: 'F8-2', estado: 'OCUPADO' },
    { id: `${P}espacio-3`, empresaId: EMPRESA, sucursalId: S1, zonaId: `${P}zona-1`, codigo: 'F8-3', estado: 'RESERVADO' },
    { id: `${P}espacio-4`, empresaId: EMPRESA, sucursalId: S1, zonaId: `${P}zona-1`, codigo: 'F8-4', estado: 'FUERA_DE_SERVICIO' },
    { id: `${P}espacio-5`, empresaId: EMPRESA, sucursalId: S2, zonaId: `${P}zona-2`, codigo: 'F8-5', estado: 'OCUPADO' },
    { id: `${P}espacio-6`, empresaId: EMPRESA, sucursalId: S2, zonaId: `${P}zona-2`, codigo: 'F8-6', estado: 'DISPONIBLE' },
    { id: `${P}espacio-ajeno`, empresaId: AJENA, sucursalId: SA, zonaId: `${P}zona-ajena`, codigo: 'F8-A', estado: 'OCUPADO' },
  ] })

  const estancias = [
    { id: `${P}e1`, empresaId: EMPRESA, sucursalId: S1, espacioId: `${P}espacio-1`, placa: 'F8A-001', tipoVehiculo: 'AUTOMOVIL' as const, entradaAt: new Date('2026-08-01T10:00:00Z'), salidaAt: new Date('2026-08-01T10:20:00Z'), operadorEntradaId: OPERADOR, operadorSalidaId: OPERADOR, estado: 'CERRADA' as const },
    { id: `${P}e2`, empresaId: EMPRESA, sucursalId: S1, espacioId: `${P}espacio-2`, placa: 'F8M-002', tipoVehiculo: 'MOTO' as const, entradaAt: new Date('2026-08-02T10:00:00Z'), salidaAt: new Date('2026-08-02T11:00:00Z'), operadorEntradaId: OPERADOR, operadorSalidaId: OPERADOR, estado: 'CERRADA' as const },
    { id: `${P}e3`, empresaId: EMPRESA, sucursalId: S2, espacioId: `${P}espacio-5`, placa: 'F8C-003', tipoVehiculo: 'CAMIONETA' as const, entradaAt: new Date('2026-08-02T12:00:00Z'), salidaAt: new Date('2026-08-02T15:00:00Z'), operadorEntradaId: OPERADOR, operadorSalidaId: OPERADOR, estado: 'CERRADA' as const },
    { id: `${P}e4`, empresaId: EMPRESA, sucursalId: S2, espacioId: `${P}espacio-6`, placa: 'F8A-004', tipoVehiculo: 'AUTOMOVIL' as const, entradaAt: new Date('2026-08-03T09:00:00Z'), operadorEntradaId: OPERADOR, estado: 'ACTIVA' as const },
    { id: `${P}ea`, empresaId: AJENA, sucursalId: SA, espacioId: `${P}espacio-ajeno`, placa: 'AJENA-8', tipoVehiculo: 'AUTOMOVIL' as const, entradaAt: new Date('2026-08-01T10:00:00Z'), salidaAt: new Date('2026-08-01T20:00:00Z'), operadorEntradaId: OP_AJENO, operadorSalidaId: OP_AJENO, estado: 'CERRADA' as const },
  ]
  for (const data of estancias) await prisma.estancia.create({ data })
  await prisma.pago.createMany({ data: [
    { id: `${P}p1`, empresaId: EMPRESA, estanciaId: `${P}e1`, monto: 10, metodo: 'EFECTIVO', estado: 'PAGADO', operadorId: OPERADOR, createdAt: new Date('2026-08-01T11:00:00Z') },
    { id: `${P}p2`, empresaId: EMPRESA, estanciaId: `${P}e2`, monto: 20, metodo: 'TARJETA', estado: 'PAGADO', operadorId: OPERADOR, createdAt: new Date('2026-08-02T11:00:00Z') },
    { id: `${P}p3`, empresaId: EMPRESA, estanciaId: `${P}e3`, monto: 30, metodo: 'YAPE', estado: 'ANULADO', operadorId: OPERADOR, createdAt: new Date('2026-08-02T15:00:00Z') },
    { id: `${P}p4`, empresaId: EMPRESA, estanciaId: `${P}e3`, monto: 40, metodo: 'YAPE', estado: 'PAGADO', operadorId: OPERADOR, createdAt: new Date('2026-08-03T15:00:00Z') },
    { id: `${P}pa`, empresaId: AJENA, estanciaId: `${P}ea`, monto: 999, metodo: 'EFECTIVO', estado: 'PAGADO', operadorId: OP_AJENO, createdAt: new Date('2026-08-01T20:00:00Z') },
  ] })
}

function get(ruta: string, token = tokenAdmin, query = '') {
  return request(app).get(`/api/reportes/${ruta}?desde=${DESDE}&hasta=${HASTA}${query}`).set('Authorization', `Bearer ${token}`)
}

describe('Integración de reportes', () => {
  beforeAll(async () => {
    await preparar()
    tokenAdmin = await login('fase8-admin@parkflow.test')
    tokenOperador = await login('fase8-operador@parkflow.test')
    tokenSuperadmin = await login('fase8-superadmin@parkflow.test')
  })

  afterAll(limpiar)

  it('calcula ingresos pagados y agrupa por método, día y sucursal', async () => {
    const res = await get('ingresos')
    expect(res.status).toBe(200)
    expect(res.body.filtros).toEqual({ desde: DESDE, hasta: HASTA })
    expect(res.body.reporte.resumen).toEqual({ ingresos: 70, totalPagos: 3, ticketPromedio: 23.33, anulados: 1 })
    expect(res.body.reporte.porMetodo).toEqual(expect.arrayContaining([
      expect.objectContaining({ metodo: 'EFECTIVO', total: 10, cantidad: 1 }),
      expect.objectContaining({ metodo: 'TARJETA', total: 20, cantidad: 1 }),
      expect.objectContaining({ metodo: 'YAPE', total: 40, cantidad: 1 }),
    ]))
    expect(res.body.reporte.serieDiaria.find((item: { fecha: string }) => item.fecha === '2026-08-02')).toEqual({ fecha: '2026-08-02', ingresos: 20, pagos: 1 })
    expect(res.body.reporte.porSucursal).toEqual(expect.arrayContaining([
      expect.objectContaining({ sucursalId: S1, total: 30, cantidad: 2 }),
      expect.objectContaining({ sucursalId: S2, total: 40, cantidad: 1 }),
    ]))
  })

  it('calcula ocupación actual por estado, sucursal y zona', async () => {
    const res = await get('ocupacion')
    expect(res.status).toBe(200)
    expect(res.body.reporte.resumen).toEqual({ capacidad: 15, total: 6, disponibles: 2, ocupados: 2, reservados: 1, fueraServicio: 1, porcentajeOcupacion: 33.33 })
    expect(res.body.reporte.porSucursal.find((item: { sucursalId: string }) => item.sucursalId === S1)).toEqual(expect.objectContaining({ capacidad: 10, total: 4, disponibles: 1, ocupados: 1, reservados: 1, fueraServicio: 1, porcentajeOcupacion: 25 }))
    expect(res.body.reporte.porZona).toHaveLength(2)
    expect(res.body.reporte.entradasPorDia.find((item: { fecha: string }) => item.fecha === '2026-08-02').entradas).toBe(2)
  })

  it('agrupa vehículos por tipo y día', async () => {
    const res = await get('vehiculos')
    expect(res.body.reporte.resumen).toEqual({ totalEntradas: 4, activas: 1, cerradas: 3 })
    expect(res.body.reporte.porTipo).toEqual(expect.arrayContaining([
      { tipo: 'AUTOMOVIL', total: 2 }, { tipo: 'MOTO', total: 1 }, { tipo: 'CAMIONETA', total: 1 },
    ]))
    expect(res.body.reporte.serieDiaria.find((item: { fecha: string }) => item.fecha === '2026-08-02').entradas).toBe(2)
  })

  it('calcula media, mediana, máximo y rangos de permanencia', async () => {
    const res = await get('permanencia')
    expect(res.body.reporte).toEqual(expect.objectContaining({ promedioMinutos: 86.67, medianaMinutos: 60, maximaMinutos: 180, totalCerradas: 3 }))
    expect(res.body.reporte.porRango).toEqual(expect.arrayContaining([
      { rango: '0-30', cantidad: 1 }, { rango: '31-60', cantidad: 1 }, { rango: '121-240', cantidad: 1 },
    ]))
    expect(res.body.reporte.porTipo.find((item: { tipo: string }) => item.tipo === 'CAMIONETA')).toEqual({ tipo: 'CAMIONETA', promedioMinutos: 180, cantidad: 1 })
  })

  it('filtra por una sucursal del tenant', async () => {
    const res = await get('ingresos', tokenAdmin, `&sucursalId=${S1}`)
    expect(res.status).toBe(200)
    expect(res.body.reporte.resumen).toEqual({ ingresos: 30, totalPagos: 2, ticketPromedio: 15, anulados: 0 })
    expect(res.body.reporte.porSucursal).toHaveLength(1)
    expect(res.body.filtros.sucursalId).toBe(S1)
  })

  it('rechaza sucursal ajena y roles no autorizados', async () => {
    const ajena = await get('ingresos', tokenAdmin, `&sucursalId=${SA}`)
    expect(ajena.status).toBe(403)
    expect(ajena.body.error.codigo).toBe('ACCESO_DENEGADO')
    for (const token of [tokenOperador, tokenSuperadmin]) {
      const res = await get('ingresos', token)
      expect(res.status).toBe(403)
      expect(res.body.error.codigo).toBe('ROL_NO_PERMITIDO')
    }
  })

  it('rechaza rangos invertidos, extensos y fechas con formato inválido', async () => {
    const invertido = await request(app).get('/api/reportes/ingresos?desde=2026-08-05&hasta=2026-08-01').set('Authorization', `Bearer ${tokenAdmin}`)
    expect(invertido.status).toBe(400)
    expect(invertido.body.error.codigo).toBe('RANGO_INVALIDO')
    const extenso = await request(app).get('/api/reportes/ingresos?desde=2025-01-01&hasta=2026-08-01').set('Authorization', `Bearer ${tokenAdmin}`)
    expect(extenso.status).toBe(400)
    expect(extenso.body.error.codigo).toBe('RANGO_INVALIDO')
    const formato = await request(app).get('/api/reportes/ingresos?desde=01-08-2026').set('Authorization', `Bearer ${tokenAdmin}`)
    expect(formato.status).toBe(422)
    expect(formato.body.error.codigo).toBe('VALIDACION')
    const inexistente = await request(app).get('/api/reportes/ingresos?desde=2026-02-31').set('Authorization', `Bearer ${tokenAdmin}`)
    expect(inexistente.status).toBe(422)
  })
})
