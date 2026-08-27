import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import type { Rol } from '../domain/usuario'

export interface PayloadJwt {
  sub: string
  rol: Rol
  empresaId?: string
  sucursalId?: string
}

/** Firma un token JWT con los datos de sesión del usuario. */
export function firmarToken(payload: PayloadJwt): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiraEn as jwt.SignOptions['expiresIn'],
    issuer: 'parkflow',
  })
}

/** Verifica y decodifica un token JWT. Lanza si es inválido o expirado. */
export function verificarToken(token: string): PayloadJwt {
  return jwt.verify(token, env.jwtSecret, { issuer: 'parkflow' }) as PayloadJwt
}
