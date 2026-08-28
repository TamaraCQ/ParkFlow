/**
 * Cliente de la API de ParkFlow.
 * Maneja la cabecera de autenticación y errores de forma centralizada.
 */

export interface ErrorApi {
  codigo: string
  mensaje: string
  detalles?: string[]
}

export class ErrorApiCliente extends Error {
  readonly codigo: string
  readonly status: number
  readonly detalles?: string[]

  constructor(status: number, error: ErrorApi) {
    super(error.mensaje)
    this.codigo = error.codigo
    this.status = status
    this.detalles = error.detalles
  }
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  cuerpo?: unknown
  token?: string | null
}

export async function peticion<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  const { metodo = 'GET', cuerpo, token } = opciones

  const cabeceras: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) cabeceras.Authorization = `Bearer ${token}`

  const respuesta = await fetch(ruta, {
    method: metodo,
    headers: cabeceras,
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
  })

  const datos = (await respuesta.json().catch(() => ({}))) as { error?: ErrorApi }

  if (!respuesta.ok) {
    throw new ErrorApiCliente(
      respuesta.status,
      datos.error ?? { codigo: 'ERROR_INTERNO', mensaje: 'Error del servidor.' },
    )
  }

  return datos as T
}
