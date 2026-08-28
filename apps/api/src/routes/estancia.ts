import { Router } from 'express'
import { z } from 'zod'
import { RepositorioEstanciaPrisma } from '../estancia/repositorio-estancia'
import { crearServicioEstancia, type ServicioEstancia } from '../estancia/servicio-estancia'
import { autenticar } from '../auth/middleware'
import { erroresEstancia } from '../estancia/errores'
import type { PayloadJwt } from '../auth/jwt'

const esquemaEntrada = z.object({
  espacioId: z.string().min(1, 'El espacio es obligatorio'),
  placa: z
    .string()
    .trim()
    .min(1, 'La placa es obligatoria')
    .transform((v) => v.toUpperCase()),
  tipoVehiculo: z.enum(['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']).optional(),
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
})

const esquemaHistorial = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
  placa: z.string().trim().optional(),
  estado: z.enum(['ACTIVA', 'CERRADA']).optional(),
  desde: z.string().optional(),
  hasta: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limite: z.coerce.number().int().min(1).max(100).optional(),
})

function resolverSucursal(usuario: PayloadJwt, sucursalId?: string): string {
  if (usuario.rol === 'OPERADOR') {
    if (!usuario.sucursalId) throw erroresEstancia.accesoDenegado()
    return usuario.sucursalId
  }
  if (!sucursalId) throw erroresEstancia.sucursalNoEncontrada()
  return sucursalId
}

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

export function crearEstanciaRouter(
  servicio: ServicioEstancia = crearServicioEstancia(new RepositorioEstanciaPrisma()),
) {
  const router = Router()

  /** POST /api/estancias/entrada — registra la entrada de un vehículo. */
  router.post('/entrada', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaEntrada.parse(req.body)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
      const estancia = await servicio.registrarEntrada(
        usuario,
        { espacioId: datos.espacioId, placa: datos.placa, tipoVehiculo: datos.tipoVehiculo },
        datos.sucursalId,
      )
      res.status(201).json({ estancia })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** POST /api/estancias/:id/salida — cierra la estancia, libera el espacio y calcula el monto. */
  router.post('/:id/salida', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
      const resultado = await servicio.registrarSalida(usuario, req.params.id)
      res.json(resultado)
    } catch (err) {
      next(err)
    }
  })

  /** GET /api/estancias/activas?sucursalId=... — estancias activas de una sucursal. */
  router.get('/activas', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
      const sucursalId = resolverSucursal(
        usuario,
        typeof req.query.sucursalId === 'string' ? req.query.sucursalId : undefined,
      )
      const estancias = await servicio.listarActivas(usuario.empresaId, sucursalId)
      res.json({ estancias })
    } catch (err) {
      next(err)
    }
  })

  /** GET /api/estancias/placa/:placa — historial de una placa en la sucursal. */
  router.get('/placa/:placa', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
      const sucursalId = resolverSucursal(
        usuario,
        typeof req.query.sucursalId === 'string' ? req.query.sucursalId : undefined,
      )
      const estancias = await servicio.buscarPorPlaca(
        usuario.empresaId,
        sucursalId,
        req.params.placa,
      )
      res.json({ estancias })
    } catch (err) {
      next(err)
    }
  })

  /** GET /api/estancias?sucursalId=&placa=&estado=&desde=&hasta=&page=&limite= — historial. */
  router.get('/', autenticar, async (req, res, next) => {
    try {
      const parametros = esquemaHistorial.parse(req.query)
      const usuario = req.usuario!
      if (!usuario.empresaId) throw erroresEstancia.accesoDenegado()
      const sucursalId = resolverSucursal(usuario, parametros.sucursalId)
      const resultado = await servicio.listarHistorial(usuario.empresaId, {
        sucursalId,
        placa: parametros.placa || undefined,
        estado: parametros.estado,
        desde: parametros.desde,
        hasta: parametros.hasta,
        page: parametros.page,
        limite: parametros.limite,
      })
      res.json({
        estancias: resultado.items,
        total: resultado.total,
        page: resultado.page,
        limite: resultado.limite,
      })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  return router
}

export const estanciaRouter = crearEstanciaRouter()