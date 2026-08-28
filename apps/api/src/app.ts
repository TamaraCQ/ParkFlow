import express from 'express'
import type { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { healthRouter } from './routes/health'
import { crearAuthRouter } from './routes/auth'
import { onboardingRouter } from './routes/onboarding'
import { sucursalRouter, zonaRouter, espacioRouter } from './routes/sucursal'
import { tarifaRouter } from './routes/tarifa'
import { estanciaRouter } from './routes/estancia'
import { autenticar } from './auth/middleware'
import { ErrorAutenticacion } from './auth/errores'
import { ErrorOnboarding } from './onboarding/errores'
import { ErrorSucursal } from './sucursal/errores'
import { ErrorTarifa } from './tarifa/errores'
import { ErrorEstancia } from './estancia/errores'
import { turnoRouter, pagoRouter } from './routes/caja'
import { ErrorCaja } from './caja/errores'
import { reporteRouter } from './routes/reporte'
import { ErrorReporte } from './reporte/errores'
import { contexto, type Contexto } from './contexto'
import { RepositorioAuditoriaPrisma } from './auditoria/repositorio-auditoria'
import { crearMiddlewareAuditoria } from './auditoria/middleware-auditoria'
import { auditoriaRouter } from './routes/auditoria'
import { ErrorAuditoria } from './auditoria/errores'

export interface OpcionesApp {
  contexto?: Contexto
}

/** Crea la aplicación Express de ParkFlow. */
export function crearApp(opciones: OpcionesApp = {}) {
  const ctx = opciones.contexto ?? contexto
  const app = express()

  app.use(cors())
  app.use(express.json())
  app.use(crearMiddlewareAuditoria(new RepositorioAuditoriaPrisma()))

  app.use('/api', healthRouter)
  app.use('/api/auth', crearAuthRouter(ctx))
  app.use('/api/onboarding', onboardingRouter)
  app.use('/api/sucursales', sucursalRouter)
  app.use('/api/zonas', zonaRouter)
  app.use('/api/espacios', espacioRouter)
  app.use('/api/tarifas', tarifaRouter)
  app.use('/api/estancias', estanciaRouter)
  app.use('/api/turnos', turnoRouter)
  app.use('/api/pagos', pagoRouter)
  app.use('/api/reportes', reporteRouter)
  app.use('/api/auditoria', auditoriaRouter)

  // Ruta protegida de ejemplo: devuelve el usuario autenticado.
  app.get('/api/usuario/actual', autenticar, (req, res) => {
    res.json({ usuario: req.usuario })
  })

  // Manejo centralizado de errores.
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ErrorAutenticacion) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorOnboarding) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorSucursal) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorTarifa) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorEstancia) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorCaja) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorReporte) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    if (err instanceof ErrorAuditoria) {
      return res.status(err.status).json({
        error: { codigo: err.codigo, mensaje: err.message },
      })
    }
    const mensaje = 'Error interno del servidor.'
    return res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje } })
  })

  return app
}
