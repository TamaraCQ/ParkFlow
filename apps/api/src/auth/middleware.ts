import type { Request, Response, NextFunction } from 'express'
import { verificarToken } from './jwt'
import type { PayloadJwt } from './jwt'
import { erroresAuth } from './errores'
import type { Rol } from '../domain/usuario'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      usuario?: PayloadJwt
    }
  }
}

/** Middleware de autenticación: valida el token JWT del header Authorization. */
export function autenticar(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return next(erroresAuth.sesionObligatoria())
  }
  const token = header.slice('Bearer '.length).trim()
  try {
    req.usuario = verificarToken(token)
    return next()
  } catch {
    return next(erroresAuth.tokenInvalido())
  }
}

/** Middleware de autorización (RBAC): restringe la ruta a ciertos roles. */
export function autorizar(...roles: Rol[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.usuario) return next(erroresAuth.sesionObligatoria())
    if (!roles.includes(req.usuario.rol)) return next(erroresAuth.sinPermisos())
    return next()
  }
}

/**
 * Middleware de aislamiento multi-tenant.
 * Verifica que el usuario solo acceda a los datos de su propia empresa.
 * Se usa en rutas que reciben un tenantId como parámetro o cuerpo.
 */
export function verificarTenant(ruta: (req: Request) => unknown) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.usuario) return next(erroresAuth.sesionObligatoria())
    const solicitado = ruta(req)
    const propio = req.usuario.empresaId
    // El SUPERADMIN pertenece a la plataforma (sin empresa) y puede administrar todas.
    if (req.usuario.rol === 'SUPERADMIN' && !propio) return next()
    if (!propio || solicitado !== propio) {
      return next(erroresAuth.sinPermisos())
    }
    return next()
  }
}
