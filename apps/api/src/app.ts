import express from 'express'
import type { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { healthRouter } from './routes/health'
import { authRouter } from './routes/auth'
import { autenticar } from './auth/middleware'
import { ErrorAutenticacion } from './auth/errores'

/**
 * Crea la aplicación Express de ParkFlow.
 * Incluye autenticación (Fase 2) sobre la fundación del proyecto.
 */
export function crearApp(): Express {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.use('/api', healthRouter)
  app.use('/api/auth', authRouter)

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
    const mensaje = 'Error interno del servidor.'
    return res.status(500).json({ error: { codigo: 'ERROR_INTERNO', mensaje } })
  })

  return app
}
