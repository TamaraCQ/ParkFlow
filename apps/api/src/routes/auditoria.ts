import { Router } from 'express'
import { z } from 'zod'
import { autenticar } from '../auth/middleware'
import { RepositorioAuditoriaPrisma } from '../auditoria/repositorio-auditoria'
import { crearServicioAuditoria, type ServicioAuditoria } from '../auditoria/servicio-auditoria'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato YYYY-MM-DD').refine(
  (valor) => {
    const fechaUtc = new Date(`${valor}T00:00:00.000Z`)
    return !Number.isNaN(fechaUtc.getTime()) && fechaUtc.toISOString().slice(0, 10) === valor
  },
  'La fecha no es válida',
)
const filtros = z.object({
  empresaId: z.string().min(1).optional(),
  usuarioId: z.string().min(1).optional(),
  accion: z.string().trim().min(1).optional(),
  modulo: z.string().trim().min(1).optional(),
  entidad: z.string().trim().min(1).optional(),
  desde: fecha.optional(),
  hasta: fecha.optional(),
  page: z.coerce.number().int().min(1).optional(),
  limite: z.coerce.number().int().min(1).max(100).optional(),
})

function responderValidacion(error: unknown, res: Parameters<Parameters<Router['get']>[1]>[1]) {
  if (!(error instanceof z.ZodError)) return false
  const detalles = error.issues.map((issue) => issue.message)
  res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } })
  return true
}

export function crearAuditoriaRouter(
  servicio: ServicioAuditoria = crearServicioAuditoria(new RepositorioAuditoriaPrisma()),
) {
  const router = Router()
  router.get('/', autenticar, async (req, res, next) => {
    try {
      const resultado = await servicio.listar(req.usuario!, filtros.parse(req.query))
      res.json({ auditorias: resultado.items, total: resultado.total, page: resultado.page, limite: resultado.limite })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })
  router.get('/:id', autenticar, async (req, res, next) => {
    try {
      res.json({ auditoria: await servicio.obtener(req.usuario!, req.params.id) })
    } catch (error) {
      next(error)
    }
  })
  return router
}

export const auditoriaRouter = crearAuditoriaRouter()
