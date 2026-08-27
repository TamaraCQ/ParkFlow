import { prisma } from '../lib/db'
import type {
  Sucursal,
  Zona,
  Espacio,
  DatosNuevaSucursal,
  DatosNuevaZona,
  ZonaEnMapa,
} from '../domain/sucursal'

export interface RepositorioSucursal {
  crearSucursal(empresaId: string, datos: DatosNuevaSucursal): Promise<Sucursal>
  listarSucursales(empresaId: string): Promise<Sucursal[]>
  obtenerSucursal(empresaId: string, sucursalId: string): Promise<Sucursal | undefined>
  actualizarSucursal(
    empresaId: string,
    sucursalId: string,
    datos: Partial<DatosNuevaSucursal>,
  ): Promise<Sucursal | undefined>
  contarSucursales(empresaId: string): Promise<number>
  obtenerLimitesPlan(
    empresaId: string,
  ): Promise<{ limiteSucursales: number; limiteEspacios: number } | undefined>
  obtenerSucursalGlobal(sucursalId: string): Promise<{ id: string; empresaId: string } | undefined>
  crearZona(empresaId: string, sucursalId: string, datos: DatosNuevaZona): Promise<Zona>
  listarZonas(empresaId: string, sucursalId: string): Promise<Zona[]>
  obtenerZona(empresaId: string, zonaId: string): Promise<Zona | undefined>
  actualizarZona(
    empresaId: string,
    sucursalId: string,
    zonaId: string,
    datos: Partial<DatosNuevaZona>,
  ): Promise<Zona | undefined>
  crearEspacio(espacio: {
    empresaId: string
    sucursalId: string
    zonaId: string
    codigo: string
    tipoVehiculo: Espacio['tipoVehiculo']
  }): Promise<Espacio>
  actualizarEspacio(
    empresaId: string,
    espacioId: string,
    datos: { estado?: Espacio['estado']; codigo?: string; tipoVehiculo?: Espacio['tipoVehiculo'] },
  ): Promise<Espacio | undefined>
  obtenerEspacio(empresaId: string, espacioId: string): Promise<Espacio | undefined>
  listarEspaciosDeZona(empresaId: string, zonaId: string): Promise<Espacio[]>
  contarEspaciosDeSucursal(empresaId: string, sucursalId: string): Promise<number>
  obtenerMapa(empresaId: string, sucursalId: string): Promise<ZonaEnMapa[]>
  encontrarCodigoEnSucursal(
    empresaId: string,
    sucursalId: string,
    codigo: string,
    excluirEspacioId?: string,
  ): Promise<boolean>
}

export class RepositorioSucursalPrisma implements RepositorioSucursal {
  async crearSucursal(empresaId: string, datos: DatosNuevaSucursal): Promise<Sucursal> {
    const creada = await prisma.sucursal.create({
      data: {
        empresaId,
        nombre: datos.nombre,
        direccion: datos.direccion ?? null,
        telefono: datos.telefono ?? null,
        horario: datos.horario ?? null,
        capacidad: datos.capacidad ?? 0,
      },
    })
    return mapearSucursal(creada)
  }

  async listarSucursales(empresaId: string): Promise<Sucursal[]> {
    const sucursales = await prisma.sucursal.findMany({
      where: { empresaId },
      orderBy: { createdAt: 'asc' },
    })
    return sucursales.map(mapearSucursal)
  }

  async obtenerSucursal(empresaId: string, sucursalId: string): Promise<Sucursal | undefined> {
    const encontrada = await prisma.sucursal.findFirst({
      where: { id: sucursalId, empresaId },
    })
    return encontrada ? mapearSucursal(encontrada) : undefined
  }

  async actualizarSucursal(
    empresaId: string,
    sucursalId: string,
    datos: Partial<DatosNuevaSucursal>,
  ): Promise<Sucursal | undefined> {
    const actualizada = await prisma.sucursal.updateMany({
      where: { id: sucursalId, empresaId },
      data: {
        nombre: datos.nombre,
        direccion: datos.direccion,
        telefono: datos.telefono,
        horario: datos.horario,
        capacidad: datos.capacidad,
      },
    })
    if (actualizada.count === 0) return undefined
    return this.obtenerSucursal(empresaId, sucursalId)
  }

  async contarSucursales(empresaId: string): Promise<number> {
    return prisma.sucursal.count({ where: { empresaId } })
  }

  async obtenerLimitesPlan(
    empresaId: string,
  ): Promise<{ limiteSucursales: number; limiteEspacios: number } | undefined> {
    const suscripcionActual = await prisma.suscripcion.findFirst({
      where: { empresaId },
      orderBy: { createdAt: 'desc' },
      include: { plan: true },
    })
    if (!suscripcionActual) return undefined
    return {
      limiteSucursales: suscripcionActual.plan.limiteSucursales,
      limiteEspacios: suscripcionActual.plan.limiteEspacios,
    }
  }

  async crearZona(empresaId: string, sucursalId: string, datos: DatosNuevaZona): Promise<Zona> {
    const creada = await prisma.zona.create({
      data: { empresaId, sucursalId, nombre: datos.nombre },
    })
    return mapearZona(creada)
  }

  async obtenerSucursalGlobal(
    sucursalId: string,
  ): Promise<{ id: string; empresaId: string } | undefined> {
    const encontrada = await prisma.sucursal.findUnique({
      where: { id: sucursalId },
      select: { id: true, empresaId: true },
    })
    return encontrada ?? undefined
  }

  async listarZonas(empresaId: string, sucursalId: string): Promise<Zona[]> {
    const zonas = await prisma.zona.findMany({
      where: { empresaId, sucursalId },
      orderBy: { createdAt: 'asc' },
    })
    return zonas.map(mapearZona)
  }

  async obtenerZona(empresaId: string, zonaId: string): Promise<Zona | undefined> {
    const encontrada = await prisma.zona.findFirst({
      where: { id: zonaId, empresaId },
    })
    return encontrada ? mapearZona(encontrada) : undefined
  }

  async actualizarZona(
    empresaId: string,
    sucursalId: string,
    zonaId: string,
    datos: Partial<DatosNuevaZona>,
  ): Promise<Zona | undefined> {
    const actualizada = await prisma.zona.updateMany({
      where: { id: zonaId, sucursalId, empresaId },
      data: { nombre: datos.nombre },
    })
    if (actualizada.count === 0) return undefined
    return this.obtenerZona(empresaId, zonaId)
  }

  async crearEspacio(espacio: {
    empresaId: string
    sucursalId: string
    zonaId: string
    codigo: string
    tipoVehiculo: Espacio['tipoVehiculo']
  }): Promise<Espacio> {
    const creado = await prisma.espacio.create({
      data: {
        empresaId: espacio.empresaId,
        sucursalId: espacio.sucursalId,
        zonaId: espacio.zonaId,
        codigo: espacio.codigo,
        tipoVehiculo: espacio.tipoVehiculo,
      },
    })
    return mapearEspacio(creado)
  }

  async actualizarEspacio(
    empresaId: string,
    espacioId: string,
    datos: { estado?: Espacio['estado']; codigo?: string; tipoVehiculo?: Espacio['tipoVehiculo'] },
  ): Promise<Espacio | undefined> {
    const actualizado = await prisma.espacio.updateMany({
      where: { id: espacioId, empresaId },
      data: {
        estado: datos.estado,
        codigo: datos.codigo,
        tipoVehiculo: datos.tipoVehiculo,
      },
    })
    if (actualizado.count === 0) return undefined
    return this.obtenerEspacio(empresaId, espacioId)
  }

  async obtenerEspacio(empresaId: string, espacioId: string): Promise<Espacio | undefined> {
    const encontrado = await prisma.espacio.findFirst({
      where: { id: espacioId, empresaId },
    })
    return encontrado ? mapearEspacio(encontrado) : undefined
  }

  async listarEspaciosDeZona(empresaId: string, zonaId: string): Promise<Espacio[]> {
    const espacios = await prisma.espacio.findMany({
      where: { empresaId, zonaId },
      orderBy: { codigo: 'asc' },
    })
    return espacios.map(mapearEspacio)
  }

  async contarEspaciosDeSucursal(empresaId: string, sucursalId: string): Promise<number> {
    return prisma.espacio.count({ where: { empresaId, sucursalId } })
  }

  async obtenerMapa(empresaId: string, sucursalId: string): Promise<ZonaEnMapa[]> {
    const zonas = await prisma.zona.findMany({
      where: { empresaId, sucursalId },
      orderBy: { createdAt: 'asc' },
      include: { espacios: { where: { empresaId }, orderBy: { codigo: 'asc' } } },
    })
    return zonas.map((z) => ({
      zona: mapearZona(z),
      espacios: z.espacios.map(mapearEspacio),
    }))
  }

  async encontrarCodigoEnSucursal(
    empresaId: string,
    sucursalId: string,
    codigo: string,
    excluirEspacioId?: string,
  ): Promise<boolean> {
    const existente = await prisma.espacio.findFirst({
      where: {
        empresaId,
        sucursalId,
        codigo,
        NOT: excluirEspacioId ? { id: excluirEspacioId } : undefined,
      },
    })
    return Boolean(existente)
  }
}

function generarCodigos(codigoInicio: string, cantidad: number): string[] {
  const coincidencia = codigoInicio.match(/(.+?)(\d+)$/)
  const prefijo = coincidencia ? coincidencia[1] : codigoInicio
  const inicio = coincidencia ? Number(coincidencia[2]) : 1
  const ancho = coincidencia ? coincidencia[2].length : 0
  const codigos: string[] = []
  for (let i = 0; i < cantidad; i += 1) {
    const numero = String(inicio + i).padStart(ancho, '0')
    codigos.push(`${prefijo}${numero}`)
  }
  return codigos
}

export { generarCodigos }

function mapearSucursal(s: {
  id: string
  empresaId: string
  nombre: string
  direccion: string | null
  telefono: string | null
  horario: string | null
  capacidad: number
  activo: boolean
  createdAt: Date
  updatedAt: Date
}): Sucursal {
  return {
    id: s.id,
    empresaId: s.empresaId,
    nombre: s.nombre,
    direccion: s.direccion ?? undefined,
    telefono: s.telefono ?? undefined,
    horario: s.horario ?? undefined,
    capacidad: s.capacidad,
    activo: s.activo,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  }
}

function mapearZona(z: {
  id: string
  empresaId: string
  sucursalId: string
  nombre: string
  activo: boolean
  createdAt: Date
  updatedAt: Date
}): Zona {
  return {
    id: z.id,
    empresaId: z.empresaId,
    sucursalId: z.sucursalId,
    nombre: z.nombre,
    activo: z.activo,
    createdAt: z.createdAt.toISOString(),
    updatedAt: z.updatedAt.toISOString(),
  }
}

function mapearEspacio(e: {
  id: string
  empresaId: string
  sucursalId: string
  zonaId: string
  codigo: string
  tipoVehiculo: string
  estado: string
  createdAt: Date
  updatedAt: Date
}): Espacio {
  return {
    id: e.id,
    empresaId: e.empresaId,
    sucursalId: e.sucursalId,
    zonaId: e.zonaId,
    codigo: e.codigo,
    tipoVehiculo: e.tipoVehiculo as Espacio['tipoVehiculo'],
    estado: e.estado as Espacio['estado'],
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  }
}
