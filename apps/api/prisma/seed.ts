import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'

const DATABASE_URL = process.env.DATABASE_URL ?? 'postgresql://parkflow:parkflow_dev_password@localhost:5433/parkflow'

const adapter = new PrismaPg({ connectionString: DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const PLANES = [
  { nombre: 'Básico', limiteSucursales: 1, limiteUsuarios: 5, limiteEspacios: 100, precioMensual: 39.0 },
  { nombre: 'Profesional', limiteSucursales: 5, limiteUsuarios: 25, limiteEspacios: 500, precioMensual: 99.0 },
  { nombre: 'Premium', limiteSucursales: 20, limiteUsuarios: 100, limiteEspacios: 5000, precioMensual: 249.0 },
]

async function main() {
  const planes = []
  for (const plan of PLANES) {
    const p = await prisma.plan.upsert({
      where: { id: plan.nombre },
      create: { ...plan, id: plan.nombre },
      update: { ...plan },
    })
    planes.push(p)
  }

  const planBasico = planes.find((p) => p.nombre === 'Básico')
  if (!planBasico) throw new Error('No se pudo sembrar el plan Básico')

  const empresa = await prisma.empresa.upsert({
    where: { ruc: '20123456789' },
    create: {
      ruc: '20123456789',
      nombreComercial: 'Parking Central Perú',
      razonSocial: 'Parking Central Perú S.A.C.',
      telefono: '01-555-1234',
      direccionFiscal: 'Av. Javier Prado Este 456, Lima',
    },
    update: {},
  })

  await prisma.suscripcion.upsert({
    where: { id: 'suscripcion-demo' },
    create: {
      id: 'suscripcion-demo',
      empresaId: empresa.id,
      planId: planBasico.id,
      estado: 'PRUEBA',
      fechaInicio: new Date(),
    },
    update: {},
  })

  const sucursal = await prisma.sucursal.upsert({
    where: { id: 'sucursal-demo' },
    create: {
      id: 'sucursal-demo',
      empresaId: empresa.id,
      nombre: 'Sucursal Central',
      direccion: 'Av. Javier Prado Este 456, Lima',
      telefono: '01-555-1234',
      capacidad: 100,
    },
    update: {},
  })

  const zona = await prisma.zona.upsert({
    where: { id: 'zona-demo' },
    create: {
      id: 'zona-demo',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      nombre: 'Zona A',
    },
    update: {},
  })

  await prisma.espacio.upsert({
    where: { id: 'espacio-demo' },
    create: {
      id: 'espacio-demo',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      zonaId: zona.id,
      codigo: 'A-01',
    },
    update: {},
  })

  const contrasenaHash = await bcrypt.hash('parkflow2026', 10)
  await prisma.usuario.upsert({
    where: { correo: 'carlos.mendoza@parkingcentral.pe' },
    create: {
      correo: 'carlos.mendoza@parkingcentral.pe',
      nombre: 'Carlos',
      apellido: 'Mendoza',
      contrasenaHash,
      rol: 'ADMINISTRADOR',
      empresaId: empresa.id,
      sucursalId: sucursal.id,
      activo: true,
    },
    update: { contrasenaHash, empresaId: empresa.id, sucursalId: sucursal.id },
  })

  // eslint-disable-next-line no-console
  console.log('Seed completado: planes, empresa demo y usuario admin listos.')
}

main()
  .catch((e) => {
    // eslint-disable-next-line no-console
    console.error(e)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
