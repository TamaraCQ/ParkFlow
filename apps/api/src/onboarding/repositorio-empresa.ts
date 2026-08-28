import { prisma } from '../lib/db'
import type {
  Empresa,
  Plan,
  Suscripcion,
  DatosNuevaEmpresa,
  EstadoSuscripcion,
} from '../domain/empresa'

export interface RepositorioEmpresa {
  crearEmpresa(datos: DatosNuevaEmpresa): Promise<Empresa>
  obtenerEmpresaPorRuc(ruc: string): Promise<Empresa | undefined>
  obtenerEmpresaPorId(id: string): Promise<Empresa | undefined>
  actualizarEmpresa(id: string, datos: Partial<DatosNuevaEmpresa>): Promise<Empresa | undefined>
  listarPlanes(): Promise<Plan[]>
  obtenerPlan(id: string): Promise<Plan | undefined>
  crearSuscripcion(datos: {
    empresaId: string
    planId: string
    estado: EstadoSuscripcion
    fechaInicio: Date
    fechaFin?: Date
  }): Promise<Suscripcion>
  listarSuscripciones(empresaId: string): Promise<Suscripcion[]>
}

export class RepositorioEmpresaPrisma implements RepositorioEmpresa {
  async crearEmpresa(datos: DatosNuevaEmpresa): Promise<Empresa> {
    const creada = await prisma.empresa.create({
      data: {
        nombreComercial: datos.nombreComercial,
        razonSocial: datos.razonSocial,
        ruc: datos.ruc,
        telefono: datos.telefono,
        direccionFiscal: datos.direccionFiscal,
      },
    })
    return mapearEmpresa(creada)
  }

  async obtenerEmpresaPorRuc(ruc: string): Promise<Empresa | undefined> {
    const encontrada = await prisma.empresa.findUnique({ where: { ruc } })
    return encontrada ? mapearEmpresa(encontrada) : undefined
  }

  async obtenerEmpresaPorId(id: string): Promise<Empresa | undefined> {
    const encontrada = await prisma.empresa.findUnique({ where: { id } })
    return encontrada ? mapearEmpresa(encontrada) : undefined
  }

  async actualizarEmpresa(id: string, datos: Partial<DatosNuevaEmpresa>): Promise<Empresa | undefined> {
    const actualizada = await prisma.empresa.update({
      where: { id },
      data: {
        nombreComercial: datos.nombreComercial,
        razonSocial: datos.razonSocial,
        telefono: datos.telefono,
        direccionFiscal: datos.direccionFiscal,
      },
    })
    return mapearEmpresa(actualizada)
  }

  async listarPlanes(): Promise<Plan[]> {
    const planes = await prisma.plan.findMany({
      where: { activo: true },
      orderBy: { precioMensual: 'asc' },
    })
    return planes.map(mapearPlan)
  }

  async obtenerPlan(id: string): Promise<Plan | undefined> {
    const plan = await prisma.plan.findUnique({ where: { id } })
    return plan ? mapearPlan(plan) : undefined
  }

  async crearSuscripcion(datos: {
    empresaId: string
    planId: string
    estado: EstadoSuscripcion
    fechaInicio: Date
    fechaFin?: Date
  }): Promise<Suscripcion> {
    const creada = await prisma.suscripcion.create({
      data: {
        empresaId: datos.empresaId,
        planId: datos.planId,
        estado: datos.estado,
        fechaInicio: datos.fechaInicio,
        fechaFin: datos.fechaFin,
      },
    })
    return mapearSuscripcion(creada)
  }

  async listarSuscripciones(empresaId: string): Promise<Suscripcion[]> {
    const suscripciones = await prisma.suscripcion.findMany({
      where: { empresaId },
      orderBy: { createdAt: 'desc' },
    })
    return suscripciones.map(mapearSuscripcion)
  }
}

function mapearEmpresa(e: {
  id: string
  nombreComercial: string
  razonSocial: string
  ruc: string
  telefono: string | null
  direccionFiscal: string | null
  activo: boolean
  createdAt: Date
  updatedAt: Date
}): Empresa {
  return {
    id: e.id,
    nombreComercial: e.nombreComercial,
    razonSocial: e.razonSocial,
    ruc: e.ruc,
    telefono: e.telefono ?? undefined,
    direccionFiscal: e.direccionFiscal ?? undefined,
    activo: e.activo,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }
}

function mapearPlan(p: {
  id: string
  nombre: string
  limiteSucursales: number
  limiteUsuarios: number
  limiteEspacios: number
  precioMensual: { toString: () => string }
  activo: boolean
  createdAt: Date
  updatedAt: Date
}): Plan {
  return {
    id: p.id,
    nombre: p.nombre,
    limiteSucursales: p.limiteSucursales,
    limiteUsuarios: p.limiteUsuarios,
    limiteEspacios: p.limiteEspacios,
    precioMensual: Number(p.precioMensual.toString()),
    activo: p.activo,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }
}

function mapearSuscripcion(s: {
  id: string
  empresaId: string
  planId: string
  estado: string
  fechaInicio: Date
  fechaFin: Date | null
  createdAt: Date
  updatedAt: Date
}): Suscripcion {
  return {
    id: s.id,
    empresaId: s.empresaId,
    planId: s.planId,
    estado: s.estado as EstadoSuscripcion,
    fechaInicio: s.fechaInicio.toISOString(),
    fechaFin: s.fechaFin ? s.fechaFin.toISOString() : undefined,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }
}
