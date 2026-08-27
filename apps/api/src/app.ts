import express from 'express'
import type { Express } from 'express'
import cors from 'cors'
import { healthRouter } from './routes/health'

/**
 * Crea la aplicación Express de ParkFlow.
 * La autenticación, el aislamiento multi-tenant y los módulos de negocio
 * se agregarán en fases posteriores. Aquí se establece la fundación.
 */
export function crearApp(): Express {
  const app = express()

  app.use(cors())
  app.use(express.json())

  app.use('/api', healthRouter)

  return app
}
