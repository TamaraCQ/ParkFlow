import { Router } from 'express'
import { z } from 'zod'
import { autenticar } from '../auth/middleware'
import { RepositorioReportePrisma } from '../reporte/repositorio-reporte'
import { crearServicioReporte, type ServicioReporte } from '../reporte/servicio-reporte'

const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener formato YYYY-MM-DD').refine(
  (valor) => {
    const fechaUtc = new Date(`${valor}T00:00:00.000Z`)
    return !Number.isNaN(fechaUtc.getTime()) && fechaUtc.toISOString().slice(0, 10) === valor
  },
  'La fecha no es válida',
)
const esquemaFiltros = z.object({
  sucursalId: z.string().min(1, 'La sucursal no es válida').optional(),
  desde: fecha.optional(),
  hasta: fecha.optional(),
})

export function crearReporteRouter(
  servicio: ServicioReporte = crearServicioReporte(new RepositorioReportePrisma()),
) {
  const router = Router()
  const rutas = [
    ['ingresos', servicio.obtenerIngresos],
    ['ocupacion', servicio.obtenerOcupacion],
    ['vehiculos', servicio.obtenerVehiculos],
    ['permanencia', servicio.obtenerPermanencia],
  ] as const
  for (const [ruta, obtener] of rutas) {
    router.get(`/${ruta}`, autenticar, async (req, res, next) => {
      try {
        const filtros = esquemaFiltros.parse(req.query)
        res.json(await obtener(req.usuario!, filtros))
      } catch (error) {
        if (error instanceof z.ZodError) {
          const detalles = error.issues.map((issue) => issue.message)
          res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } })
        } else next(error)
      }
    })
  }
  return router
}

export const reporteRouter = crearReporteRouter()
