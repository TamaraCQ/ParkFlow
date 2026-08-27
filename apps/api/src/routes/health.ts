import { Router } from 'express'

/**
 * Ruta de salud (health check) para CI y monitoreo.
 * No expone datos sensibles.
 */
export const healthRouter = Router()

healthRouter.get('/health', (_req, res) => {
  res.json({ estado: 'ok', servicio: 'parkflow-api' })
})
