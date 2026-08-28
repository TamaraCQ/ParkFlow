import { Router } from 'express'
import { z } from 'zod'
import { RepositorioTarifaPrisma } from '../tarifa/repositorio-tarifa'
import { crearServicioTarifa, type ServicioTarifa } from '../tarifa/servicio-tarifa'
import type { RepositorioTarifa } from '../tarifa/repositorio-tarifa'
import { autenticar } from '../auth/middleware'
import { erroresTarifa } from '../tarifa/errores'
import type { PayloadJwt } from '../auth/jwt'

const esquemaCrearTarifa = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria'),
  nombre: z.string().trim().min(1, 'El nombre es obligatorio'),
  tipoVehiculo: z.enum(['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']),
  tipoCalculo: z.enum([
    'POR_MINUTO',
    'POR_HORA',
    'POR_HORA_INICIADA',
    'POR_BLOQUES',
    'TARIFA_PLANA',
  ]),
  monto: z.number().nonnegative('El monto no puede ser negativo'),
  toleranciaMinutos: z.number().int().min(0).optional(),
  reemplazar: z.boolean().optional(),
})

const esquemaActualizarTarifa = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio').optional(),
  tipoVehiculo: z.enum(['AUTOMOVIL', 'MOTO', 'CAMIONETA', 'OTRO']).optional(),
  tipoCalculo: z
    .enum(['POR_MINUTO', 'POR_HORA', 'POR_HORA_INICIADA', 'POR_BLOQUES', 'TARIFA_PLANA'])
    .optional(),
  monto: z.number().nonnegative('El monto no puede ser negativo').optional(),
  toleranciaMinutos: z.number().int().min(0).optional(),
})

type RequerirTenantResultado =
  | { ok: true; empresaId: string }
  | { ok: false; error: unknown }

async function resolverEmpresaId(
  usuario: PayloadJwt,
  sucursalId: string,
  repo: RepositorioTarifa,
): Promise<RequerirTenantResultado> {
  if (usuario.empresaId) return { ok: true, empresaId: usuario.empresaId }
  if (usuario.rol === 'SUPERADMIN') {
    const sucursal = await repo.obtenerSucursalGlobal(sucursalId)
    if (sucursal) return { ok: true, empresaId: sucursal.empresaId }
    return { ok: false, error: erroresTarifa.sucursalNoEncontrada() }
  }
  return { ok: false, error: erroresTarifa.accesoDenegado() }
}

async function resolverContextoTarifa(
  usuario: PayloadJwt,
  tarifaId: string,
  repo: RepositorioTarifa,
): Promise<{ empresaId: string; sucursalId: string }> {
  if (usuario.empresaId) {
    const tarifa = await repo.obtenerTarifaGlobal(tarifaId)
    if (!tarifa || tarifa.empresaId !== usuario.empresaId) {
      throw erroresTarifa.accesoDenegado()
    }
    return { empresaId: tarifa.empresaId, sucursalId: tarifa.sucursalId }
  }
  if (usuario.rol === 'SUPERADMIN') {
    const tarifa = await repo.obtenerTarifaGlobal(tarifaId)
    if (!tarifa) throw erroresTarifa.tarifaNoEncontrada()
    return { empresaId: tarifa.empresaId, sucursalId: tarifa.sucursalId }
  }
  throw erroresTarifa.accesoDenegado()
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

export function crearTarifaRouter(
  servicio: ServicioTarifa = crearServicioTarifa(new RepositorioTarifaPrisma()),
  repo: RepositorioTarifa = new RepositorioTarifaPrisma(),
) {
  const router = Router()

  /** GET /api/tarifas?sucursalId=... — lista las tarifas de una sucursal. */
  router.get('/', autenticar, async (req, res, next) => {
    try {
      const sucursalId = String(req.query.sucursalId ?? '')
      if (!sucursalId) throw erroresTarifa.sucursalNoEncontrada()
      const resuelto = await resolverEmpresaId(req.usuario!, sucursalId, repo)
      if (!resuelto.ok) throw resuelto.error
      const tarifas = await servicio.listTarifas(resuelto.empresaId, sucursalId)
      res.json({ tarifas })
    } catch (err) {
      next(err)
    }
  })

  /** POST /api/tarifas — crea una tarifa (ADMINISTRADOR o SUPERADMIN). */
  router.post('/', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearTarifa.parse(req.body)
      const usuario = req.usuario!
      servicio.verificarRol(usuario.rol)
      const resuelto = await resolverEmpresaId(usuario, datos.sucursalId, repo)
      if (!resuelto.ok) throw resuelto.error
      const { sucursalId, reemplazar, ...tarifa } = datos
      const creada = await servicio.createTarifa(
        resuelto.empresaId,
        sucursalId,
        tarifa,
        reemplazar ?? false,
      )
      res.status(201).json({ tarifa: creada })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** GET /api/tarifas/:id — obtiene una tarifa. */
  router.get('/:id', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      const { empresaId } = await resolverContextoTarifa(usuario, req.params.id, repo)
      const tarifa = await servicio.getTarifa(empresaId, req.params.id)
      res.json({ tarifa })
    } catch (err) {
      next(err)
    }
  })

  /** PATCH /api/tarifas/:id — actualiza una tarifa. */
  router.patch('/:id', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaActualizarTarifa.parse(req.body)
      const usuario = req.usuario!
      servicio.verificarRol(usuario.rol)
      const { empresaId, sucursalId } = await resolverContextoTarifa(usuario, req.params.id, repo)
      const tarifa = await servicio.updateTarifa(
        empresaId,
        sucursalId,
        req.params.id,
        datos,
      )
      res.json({ tarifa })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** DELETE /api/tarifas/:id — desactiva una tarifa. */
  router.delete('/:id', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      servicio.verificarRol(usuario.rol)
      const { empresaId } = await resolverContextoTarifa(usuario, req.params.id, repo)
      const tarifa = await servicio.deleteTarifa(empresaId, req.params.id)
      res.json({ tarifa })
    } catch (err) {
      next(err)
    }
  })

  return router
}

export const tarifaRouter = crearTarifaRouter()
