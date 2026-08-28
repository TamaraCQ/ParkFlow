import { Router } from 'express'
import { z } from 'zod'
import { RepositorioSucursalPrisma } from '../sucursal/repositorio-sucursal'
import { crearServicioSucursal, type ServicioSucursal } from '../sucursal/servicio-sucursal'
import { autenticar } from '../auth/middleware'
import { erroresSucursal } from '../sucursal/errores'

const esquemaCrearSucursal = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  direccion: z.string().trim().optional(),
  telefono: z.string().trim().optional(),
  horario: z.string().trim().optional(),
  capacidad: z.number().int().min(0).optional(),
})

const esquemaCrearZona = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
})

const esquemaCrearEspacios = z.object({
  cantidad: z.number().int().min(1, 'La cantidad debe ser al menos 1'),
  codigoInicio: z.string().trim().min(1, 'El código inicial es obligatorio'),
  tipoVehiculo: z.enum(['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']),
})

const esquemaActualizarEspacio = z.object({
  estado: z
    .enum(['DISPONIBLE', 'OCUPADO', 'RESERVADO', 'FUERA_DE_SERVICIO'])
    .optional(),
  codigo: z.string().trim().min(1, 'El código es obligatorio').optional(),
  tipoVehiculo: z.enum(['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']).optional(),
})

function extraerDetalles(error: unknown): string[] {
  if (error && typeof error === 'object' && 'issues' in error) {
    const issues = (error as { issues: { message: string }[] }).issues
    return issues.map((i) => i.message)
  }
  return []
}

function mapearError(err: unknown) {
  const detalles = extraerDetalles(err)
  if (detalles.length) {
    return { status: 422, cuerpo: { error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } } }
  }
  return null
}

export function crearSucursalRouter(
  servicio: ServicioSucursal = crearServicioSucursal(new RepositorioSucursalPrisma()),
) {
  const router = Router()

  /** GET /api/sucursales — lista las sucursales de la empresa del usuario. */
  router.get('/', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      const sucursales = await servicio.listSucursales(usuario.empresaId)
      res.json({ sucursales })
    } catch (err) {
      next(err)
    }
  })

  /** POST /api/sucursales — crea una sucursal (ADMINISTRADOR o SUPERADMIN). */
  router.post('/', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearSucursal.parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      if (usuario.rol !== 'ADMINISTRADOR' && usuario.rol !== 'SUPERADMIN') {
        throw erroresSucursal.rolNoPermitido()
      }
      const sucursal = await servicio.createSucursal(usuario.empresaId, datos)
      res.status(201).json({ sucursal })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** GET /api/sucursales/:id — sucursal con sus zonas. */
  router.get('/:id', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      const sucursal = await servicio.getSucursal(usuario.empresaId, req.params.id)
      const zonas = await servicio.listZonas(usuario.empresaId, req.params.id)
      res.json({ sucursal, zonas })
    } catch (err) {
      next(err)
    }
  })

  /** PATCH /api/sucursales/:id — actualiza una sucursal. */
  router.patch('/:id', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearSucursal.partial().parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      if (usuario.rol !== 'ADMINISTRADOR' && usuario.rol !== 'SUPERADMIN') {
        throw erroresSucursal.rolNoPermitido()
      }
      const sucursal = await servicio.updateSucursal(usuario.empresaId, req.params.id, datos)
      res.json({ sucursal })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** POST /api/sucursales/:id/zonas — crea una zona en la sucursal. */
  router.post('/:id/zonas', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearZona.parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      if (usuario.rol !== 'ADMINISTRADOR' && usuario.rol !== 'SUPERADMIN') {
        throw erroresSucursal.rolNoPermitido()
      }
      const zona = await servicio.createZona(usuario.empresaId, req.params.id, datos)
      res.status(201).json({ zona })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** GET /api/sucursales/:id/mapa — zonas y espacios de la sucursal para el mapa. */
  router.get('/:id/mapa', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      const mapa = await servicio.getMapa(usuario.empresaId, req.params.id)
      res.json({ zonaEnMapa: mapa })
    } catch (err) {
      next(err)
    }
  })

  return router
}

export function crearZonaRouter(
  servicio: ServicioSucursal = crearServicioSucursal(new RepositorioSucursalPrisma()),
) {
  const router = Router()

  /** PATCH /api/zonas/:id — actualiza una zona. */
  router.patch('/:id', autenticar, async (req, res, next) => {
    try {
      const datos = { nombre: String(req.body.nombre ?? '') }
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      if (usuario.rol !== 'ADMINISTRADOR' && usuario.rol !== 'SUPERADMIN') {
        throw erroresSucursal.rolNoPermitido()
      }
      const zona = await servicio.updateZona(usuario.empresaId, req.params.id, datos)
      res.json({ zona })
    } catch (err) {
      next(err)
    }
  })

  /** POST /api/zonas/:zonaId/espacios — crea espacios en una zona (lote). */
  router.post('/:zonaId/espacios', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearEspacios.parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      if (usuario.rol !== 'ADMINISTRADOR' && usuario.rol !== 'SUPERADMIN') {
        throw erroresSucursal.rolNoPermitido()
      }
      const espacios = await servicio.createEspacios(usuario.empresaId, req.params.zonaId, datos)
      res.status(201).json({ espacios })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  return router
}

export function crearEspacioRouter(
  servicio: ServicioSucursal = crearServicioSucursal(new RepositorioSucursalPrisma()),
) {
  const router = Router()

  /** PATCH /api/espacios/:id — actualiza estado/código/tipo de un espacio. */
  router.patch('/:id', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaActualizarEspacio.parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresSucursal.accesoDenegado()
      const espacio = await servicio.updateEspacioEstado(usuario.empresaId, req.params.id, datos)
      res.json({ espacio })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  return router
}

export const sucursalRouter = crearSucursalRouter()
export const zonaRouter = crearZonaRouter()
export const espacioRouter = crearEspacioRouter()
