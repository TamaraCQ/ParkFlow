import { Router } from 'express'
import { z } from 'zod'
import { autenticar } from '../auth/middleware'
import { RepositorioCajaPrisma } from '../caja/repositorio-caja'
import { crearServicioCaja, type ServicioCaja } from '../caja/servicio-caja'

const dineroNoNegativo = z.coerce.number().finite('El monto debe ser válido').nonnegative('El monto no puede ser negativo')
const dineroPositivo = z.coerce.number().finite('El monto debe ser válido').positive('El monto debe ser mayor que cero')
const metodoPago = z.enum(['EFECTIVO', 'TARJETA', 'YAPE', 'PLIN', 'OTRO'])
const fechaValida = z.string().refine((valor) => !Number.isNaN(Date.parse(valor)), 'La fecha no es válida')
const paginacion = {
  page: z.coerce.number().int('La página debe ser un entero').min(1, 'La página debe ser mayor que cero').optional(),
  limite: z.coerce.number().int('El límite debe ser un entero').min(1).max(100).optional(),
}

const esquemaAbrir = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
  cajaInicial: dineroNoNegativo,
})
const esquemaCerrar = z.object({ efectivoReal: dineroNoNegativo })
const esquemaPago = z.object({
  estanciaId: z.string().min(1, 'La estancia es obligatoria'),
  monto: dineroPositivo,
  metodo: metodoPago,
})
const esquemaTurnos = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
  operadorId: z.string().min(1).optional(),
  estado: z.enum(['ABIERTO', 'CERRADO']).optional(),
  desde: fechaValida.optional(),
  hasta: fechaValida.optional(),
  ...paginacion,
})
const esquemaPagos = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
  metodo: metodoPago.optional(),
  estado: z.enum(['PAGADO', 'ANULADO', 'REEMBOLSADO']).optional(),
  desde: fechaValida.optional(),
  hasta: fechaValida.optional(),
  ...paginacion,
})
const esquemaActual = z.object({
  sucursalId: z.string().min(1, 'La sucursal es obligatoria').optional(),
})

function responderValidacion(error: unknown, res: Parameters<Parameters<Router['get']>[1]>[1]) {
  if (!(error instanceof z.ZodError)) return false
  const detalles = error.issues.map((issue) => issue.message)
  res.status(422).json({
    error: { codigo: 'VALIDACION', mensaje: detalles[0] ?? 'Los datos no son válidos.', detalles },
  })
  return true
}

export function crearCajaRouters(
  servicio: ServicioCaja = crearServicioCaja(new RepositorioCajaPrisma()),
) {
  const turnos = Router()
  const pagos = Router()

  turnos.post('/abrir', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaAbrir.parse(req.body)
      const turno = await servicio.abrirTurno(req.usuario!, datos.sucursalId, datos.cajaInicial)
      res.status(201).json({ turno })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  turnos.get('/actual', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaActual.parse(req.query)
      const turno = await servicio.obtenerTurnoActual(req.usuario!, datos.sucursalId)
      res.json({ turno: turno ?? null })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  turnos.post('/:id/cerrar', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaCerrar.parse(req.body)
      const resumen = await servicio.cerrarTurno(req.usuario!, req.params.id, datos.efectivoReal)
      res.json({ resumen, turno: resumen.turno })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  turnos.get('/:id/resumen', autenticar, async (req, res, next) => {
    try {
      const resumen = await servicio.resumenCaja(req.usuario!, req.params.id)
      res.json({ resumen })
    } catch (error) {
      next(error)
    }
  })

  turnos.get('/', autenticar, async (req, res, next) => {
    try {
      const filtros = esquemaTurnos.parse(req.query)
      const resultado = await servicio.listarTurnos(req.usuario!, filtros)
      res.json({ turnos: resultado.items, ...resultado, items: undefined })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  pagos.post('/', autenticar, async (req, res, next) => {
    try {
      const datos = esquemaPago.parse(req.body)
      const pago = await servicio.registrarPago(
        req.usuario!,
        datos.estanciaId,
        datos.monto,
        datos.metodo,
      )
      res.status(201).json({ pago })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  pagos.get('/', autenticar, async (req, res, next) => {
    try {
      const filtros = esquemaPagos.parse(req.query)
      const resultado = await servicio.listarPagos(req.usuario!, filtros)
      res.json({ pagos: resultado.items, ...resultado, items: undefined })
    } catch (error) {
      if (!responderValidacion(error, res)) next(error)
    }
  })

  pagos.get('/:id', autenticar, async (req, res, next) => {
    try {
      const pago = await servicio.obtenerPago(req.usuario!, req.params.id)
      res.json({ pago })
    } catch (error) {
      next(error)
    }
  })

  pagos.post('/:id/anular', autenticar, async (req, res, next) => {
    try {
      const pago = await servicio.anularPago(req.usuario!, req.params.id)
      res.json({ pago })
    } catch (error) {
      next(error)
    }
  })

  return { turnos, pagos }
}

const routers = crearCajaRouters()
export const turnoRouter = routers.turnos
export const pagoRouter = routers.pagos
