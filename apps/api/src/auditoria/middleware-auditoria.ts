import type { NextFunction, Request, Response } from 'express'
import type { NuevaAuditoria } from '../domain/auditoria'
import type { RepositorioAuditoria } from './repositorio-auditoria'

const CLAVES_SENSIBLES = new Set([
  'contrasena',
  'contraseña',
  'password',
  'token',
  'authorization',
  'jwtsecret',
  'secreto',
  'confirmarcontrasena',
])

export function sanitizarDatos(valor: unknown): unknown {
  if (Array.isArray(valor)) return valor.map((item) => item === undefined ? null : sanitizarDatos(item))
  if (!valor || typeof valor !== 'object') return valor
  return Object.fromEntries(Object.entries(valor).flatMap(([clave, dato]) => dato === undefined ? [] : [[
    clave,
    CLAVES_SENSIBLES.has(clave.toLocaleLowerCase('es')) ? '[REDACTADO]' : sanitizarDatos(dato),
  ]]))
}

interface Clasificacion { accion: string; modulo: string; entidad: string }

function clasificar(req: Request, ruta: string): Clasificacion {
  const segmentos = ruta.split('/').filter(Boolean)
  const moduloBase = segmentos[1]?.toUpperCase() ?? 'PLATAFORMA'
  const idRuta = segmentos.find((segmento, indice) => indice > 1 && ![
    'entrada', 'salida', 'abrir', 'cerrar', 'anular', 'seleccionar-plan', 'zonas', 'espacios',
  ].includes(segmento))
  const id = req.params.id ?? req.params.empresaId ?? req.params.zonaId ?? idRuta
    ?? req.body?.estanciaId ?? req.body?.sucursalId ?? req.body?.espacioId ?? 'general'

  if (ruta === '/api/onboarding/empresa') return { accion: 'CREAR_EMPRESA', modulo: 'ONBOARDING', entidad: id }
  if (ruta.includes('/seleccionar-plan')) return { accion: 'SELECCIONAR_PLAN', modulo: 'ONBOARDING', entidad: id }
  if (ruta.startsWith('/api/zonas') || ruta.includes('/zonas')) return { accion: ruta.includes('/espacios') ? 'CREAR_ESPACIOS' : req.method === 'POST' ? 'CREAR_ZONA' : 'ACTUALIZAR_ZONA', modulo: 'ZONAS', entidad: id }
  if (ruta.startsWith('/api/sucursales')) return { accion: req.method === 'POST' ? 'CREAR_SUCURSAL' : 'ACTUALIZAR_SUCURSAL', modulo: 'SUCURSALES', entidad: id }
  if (ruta.startsWith('/api/espacios')) return { accion: 'ACTUALIZAR_ESPACIO', modulo: 'ESPACIOS', entidad: id }
  if (ruta.startsWith('/api/tarifas')) return { accion: req.method === 'POST' ? 'CREAR_TARIFA' : req.method === 'DELETE' ? 'DESACTIVAR_TARIFA' : 'ACTUALIZAR_TARIFA', modulo: 'TARIFAS', entidad: id }
  if (ruta.includes('/entrada')) return { accion: 'REGISTRAR_ENTRADA', modulo: 'ESTANCIAS', entidad: id }
  if (ruta.includes('/salida')) return { accion: 'REGISTRAR_SALIDA', modulo: 'ESTANCIAS', entidad: id }
  if (ruta.includes('/turnos/abrir')) return { accion: 'ABRIR_TURNO', modulo: 'TURNOS', entidad: id }
  if (ruta.includes('/turnos/') && ruta.endsWith('/cerrar')) return { accion: 'CERRAR_TURNO', modulo: 'TURNOS', entidad: id }
  if (ruta.startsWith('/api/pagos') && ruta.endsWith('/anular')) return { accion: 'ANULAR_PAGO', modulo: 'PAGOS', entidad: id }
  if (ruta.startsWith('/api/pagos')) return { accion: 'REGISTRAR_PAGO', modulo: 'PAGOS', entidad: id }
  const accion = req.method === 'POST' ? 'CREAR' : req.method === 'DELETE' ? 'ELIMINAR' : 'ACTUALIZAR'
  return { accion, modulo: moduloBase, entidad: String(id) }
}

function rutaExcluida(ruta: string) {
  return ruta === '/api/health'
    || ruta.startsWith('/api/auth')
    || ruta.startsWith('/api/auditoria')
}

export function crearMiddlewareAuditoria(repo: RepositorioAuditoria) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ruta = req.originalUrl.split('?')[0]
    if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method) || rutaExcluida(ruta)) return next()
    res.on('finish', () => {
      if (res.statusCode < 200 || res.statusCode >= 300 || !req.usuario) return
      const clasificacion = clasificar(req, ruta)
      const evento: NuevaAuditoria = {
        empresaId: req.usuario.empresaId ?? req.params.empresaId,
        usuarioId: req.usuario.sub,
        ...clasificacion,
        entidad: String(clasificacion.entidad),
        valorNuevo: sanitizarDatos({ ruta, params: req.params ?? {}, cuerpo: req.body }),
      }
      void repo.registrar(evento).catch(() => undefined)
    })
    next()
  }
}
