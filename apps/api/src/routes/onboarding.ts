import { Router } from 'express'
import { z } from 'zod'
import { RepositorioEmpresaPrisma } from '../onboarding/repositorio-empresa'
import { crearServicioOnboarding, type ServicioOnboarding } from '../onboarding/servicio-onboarding'
import { autenticar } from '../auth/middleware'
import type { Rol } from '../domain/usuario'
import { erroresOnboarding } from '../onboarding/errores'

const esquemaCrearEmpresa = z.object({
  nombreComercial: z.string().trim().min(1, 'El nombre comercial es obligatorio'),
  razonSocial: z.string().trim().min(1, 'La razón social es obligatoria'),
  ruc: z.string().trim().regex(/^\d{11}$/, 'Ingresa un RUC válido de 11 dígitos'),
  telefono: z.string().trim().optional(),
  direccionFiscal: z.string().trim().optional(),
})

const esquemaSeleccionarPlan = z.object({
  planId: z.string().min(1, 'El plan es obligatorio'),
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

/** Verifica que el usuario pueda acceder a la empresa indicada (multi-tenant). */
function puedeAcceder(rol: Rol, empresaPropia: string | undefined, empresaSolicitada: string) {
  if (rol === 'SUPERADMIN') return true
  return empresaPropia === empresaSolicitada
}

export function crearOnboardingRouter(servicio: ServicioOnboarding = crearServicioOnboarding(new RepositorioEmpresaPrisma())) {
  const router = Router()

  /** GET /api/onboarding/planes — lista planes públicos. */
  router.get('/planes', async (_req, res, next) => {
    try {
      const planes = await servicio.obtenerPlanes()
      res.json({ planes })
    } catch (err) {
      next(err)
    }
  })

  /** POST /api/onboarding/empresa — crea empresa (SUPERADMIN o ADMINISTRADOR). */
  router.post('/empresa', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCrearEmpresa.parse(req.body)
      const usuario = req.usuario
      if (!usuario) throw erroresOnboarding.accesoDenegado()
      if (usuario.rol !== 'SUPERADMIN' && usuario.rol !== 'ADMINISTRADOR') {
        throw erroresOnboarding.accesoDenegado()
      }
      const empresa = await servicio.crearEmpresa(datos)
      res.status(201).json({ empresa })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** POST /api/onboarding/:empresaId/seleccionar-plan */
  router.post('/:empresaId/seleccionar-plan', autenticar, async (req, res, next) => {
    try {
      const { planId } = esquemaSeleccionarPlan.parse(req.body)
      const usuario = req.usuario!
      if (!puedeAcceder(usuario.rol, usuario.empresaId, req.params.empresaId)) {
        throw erroresOnboarding.accesoDenegado()
      }
      const suscripcion = await servicio.seleccionarPlan(req.params.empresaId, planId)
      res.json({ suscripcion })
    } catch (err) {
      const mapeado = mapearError(err)
      if (mapeado) return res.status(mapeado.status).json(mapeado.cuerpo)
      next(err)
    }
  })

  /** GET /api/onboarding/:empresaId — estado del onboarding. */
  router.get('/:empresaId', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!puedeAcceder(usuario.rol, usuario.empresaId, req.params.empresaId)) {
        throw erroresOnboarding.accesoDenegado()
      }
      const estado = await servicio.obtenerEstadoOnboarding(req.params.empresaId)
      res.json(estado)
    } catch (err) {
      next(err)
    }
  })

  /** GET /api/onboarding/:empresaId/suscripciones */
  router.get('/:empresaId/suscripciones', autenticar, async (req, res, next) => {
    try {
      const usuario = req.usuario!
      if (!puedeAcceder(usuario.rol, usuario.empresaId, req.params.empresaId)) {
        throw erroresOnboarding.accesoDenegado()
      }
      const suscripciones = await servicio.listarSuscripciones(req.params.empresaId)
      res.json({ suscripciones })
    } catch (err) {
      next(err)
    }
  })

  return router
}

export const onboardingRouter = crearOnboardingRouter()
