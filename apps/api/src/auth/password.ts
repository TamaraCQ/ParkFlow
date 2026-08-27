import bcrypt from 'bcryptjs'

const COSTO = 10

/** Genera un hash seguro de la contraseña (bcrypt). */
export async function hashContrasena(plano: string): Promise<string> {
  return bcrypt.hash(plano, COSTO)
}

/** Compara una contraseña en plano contra un hash. */
export async function verificarContrasena(plano: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plano, hash)
}
