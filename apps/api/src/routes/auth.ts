import { Router } from 'express'
import type { Contexto } from '../contexto'
import { contexto as contextoReal } from '../contexto'
import { erroresAuth } from '../auth/errores'
import { autenticar } from '../auth/middleware'
import { esquemaIniciarSesion, esquemaRegistro, esquemaRecuperarContrasena } from '../auth/esquemas'

/** Errores de validación de zod en formato de lista. */
function extraerDetalles(error: unknown): string[] {
  if (error && typeof error === 'object' && 'issues' in error) {
    const issues = (error as { issues: { message: string }[] }).issues
    return issues.map((i) => i.message)
  }
  return []
}

export function crearAuthRouter(ctx: Contexto = contextoReal) {
  const { servicioAuth } = ctx
  const router = Router()

  /** POST /api/auth/iniciar-sesion */
  router.post('/iniciar-sesion', async (req, res, next) => {
    try {
      const datos = esquemaIniciarSesion.parse(req.body)
      const sesion = await servicioAuth.iniciarSesion(datos.correo, datos.contrasena)
      res.json(sesion)
    } catch (err) {
      const detalles = extraerDetalles(err)
      if (detalles.length) {
        return res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } })
      }
      next(err)
    }
  })

  /** POST /api/auth/registro */
  router.post('/registro', async (req, res, next) => {
    try {
      const datos = esquemaRegistro.parse(req.body)
      const resultado = await servicioAuth.registrar({
        nombre: datos.nombre,
        apellido: datos.apellido,
        correo: datos.correo,
        contrasena: datos.contrasena,
      })
      res.status(201).json(resultado)
    } catch (err) {
      const detalles = extraerDetalles(err)
      if (detalles.length) {
        return res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } })
      }
      next(err)
    }
  })

  /** POST /api/auth/recuperar-contrasena */
  router.post('/recuperar-contrasena', async (req, res, next) => {
    try {
      const datos = esquemaRecuperarContrasena.parse(req.body)
      const resultado = await servicioAuth.solicitarRecuperacion(datos.correo)
      res.json(resultado)
    } catch (err) {
      const detalles = extraerDetalles(err)
      if (detalles.length) {
        return res.status(422).json({ error: { codigo: 'VALIDACION', mensaje: detalles[0], detalles } })
      }
      next(err)
    }
  })

  /** POST /api/auth/cerrar-sesion (sin estado en el servidor, el cliente descarta el token) */
  router.post('/cerrar-sesion', (_req, res) => {
    res.json({ ok: true, mensaje: 'Sesión cerrada.' })
  })

  /** GET /api/auth/yo — devuelve el usuario actual (protegido). */
  router.get('/yo', autenticar, async (req, res, next) => {
    try {
      if (!req.usuario) throw erroresAuth.sesionObligatoria()
      const usuario = await ctx.repositorioUsuario.buscarPorId(req.usuario.sub)
      if (!usuario) throw erroresAuth.tokenInvalido()
      res.json({ usuario: ctx.repositorioUsuario.toPublico(usuario) })
    } catch (err) {
      next(err)
    }
  })

  return router
}

export const authRouter = crearAuthRouter()
