# API de ParkFlow

Referencia concisa de la API REST implementada.

## Principios

- **Autorización** con RBAC por rol (SUPERADMIN, ADMINISTRADOR, OPERADOR).
- **Aislamiento multi-tenant**: cada petición autenticada resuelve la empresa del usuario y las consultas se filtran por ella. Se rechaza cualquier intento de acceder a datos de otra empresa.
- **Validación** en cada endpoint (frontend no es confiable).
- **Manejo centralizado de errores** con respuestas consistentes.
- **Paginación y filtros** consistentes.
- No exponer datos sensibles innecesariamente.

## Formato de respuesta

```json
{
  "auditorias": [],
  "page": 1,
  "limite": 20,
  "total": 0
}
```

Cada endpoint usa una clave descriptiva (`sucursales`, `tarifas`, `estancias`, `reporte`, etc.). Los listados paginados incluyen `page`, `limite` y `total`.

## Formato de error

```json
{
  "error": {
    "codigo": "VALIDACION",
    "mensaje": "Descripción en español",
    "detalles": []
  }
}
```

## Endpoints

### Autenticación (Fase 2) — implementado
- `POST /api/auth/iniciar-sesion` — devuelve `{ token, usuario }`.
- `POST /api/auth/registro` — crea cuenta y devuelve `{ token, usuario }`.
- `POST /api/auth/recuperar-contrasena` — solicita recuperación (envío real de correo en fases posteriores).
- `POST /api/auth/cerrar-sesion` — cierra sesión (el cliente descarta el token).
- `GET /api/auth/yo` — (protegido) devuelve el usuario autenticado.
- `GET /api/usuario/actual` — (protegido, ejemplo) devuelve el payload JWT.

Validación con zod y mensajes en español; contraseñas con hash bcrypt; tokens JWT firmados.

### Onboarding
- `GET /api/onboarding/planes`
- `POST /api/onboarding/empresa` (crea empresa + suscripción de prueba)
- `POST /api/onboarding/:empresaId/seleccionar-plan`
- `GET /api/onboarding/:empresaId`
- `GET /api/onboarding/:empresaId/suscripciones`

### Sucursales, zonas y espacios
- `GET /api/sucursales`
- `POST /api/sucursales`
- `GET /api/sucursales/:id`
- `PATCH /api/sucursales/:id`
- `GET /api/sucursales/:id/mapa`
- `POST /api/sucursales/:id/zonas`
- `PATCH /api/zonas/:id`
- `POST /api/zonas/:zonaId/espacios`
- `PATCH /api/espacios/:id`

### Tarifas
- `GET /api/tarifas?sucursalId=`
- `POST /api/tarifas`
- `GET /api/tarifas/:id`
- `PATCH /api/tarifas/:id`
- `DELETE /api/tarifas/:id`

### Estancias
- `POST /api/estancias/entrada`
- `POST /api/estancias/:id/salida`
- `GET /api/estancias/activas?sucursalId=`
- `GET /api/estancias/placa/:placa?sucursalId=`
- `GET /api/estancias?sucursalId=&placa=&estado=&desde=&hasta=&page=&limite=`

### Turnos y pagos
- `POST /api/turnos/abrir`
- `GET /api/turnos/actual?sucursalId=`
- `GET /api/turnos?sucursalId=&operadorId=&estado=&desde=&hasta=&page=&limite=`
- `POST /api/turnos/:id/cerrar`
- `GET /api/turnos/:id/resumen`
- `POST /api/pagos`
- `GET /api/pagos?sucursalId=&metodo=&estado=&desde=&hasta=&page=&limite=`
- `GET /api/pagos/:id`
- `POST /api/pagos/:id/anular`

### Reportes
- `GET /api/reportes/ingresos?sucursalId=&desde=&hasta=`
- `GET /api/reportes/ocupacion?sucursalId=&desde=&hasta=`
- `GET /api/reportes/vehiculos?sucursalId=&desde=&hasta=`
- `GET /api/reportes/permanencia?sucursalId=&desde=&hasta=`

### Auditoría
- `GET /api/auditoria?empresaId=&usuarioId=&accion=&modulo=&entidad=&desde=&hasta=&page=&limite=`
- `GET /api/auditoria/:id`

La auditoría requiere autenticación. ADMINISTRADOR solo consulta su empresa, SUPERADMIN puede consultar globalmente y OPERADOR no tiene acceso.

## Reglas de negocio críticas (transaccionales)

- **Entrada**: crear estancia + ocupar espacio se ejecutan en la misma transacción.
- **Placa duplicada**: no permite crear una segunda estancia activa con la misma placa.
- **Salida**: no autoriza salida con pago pendiente.
- **Espacio ocupado/fuera de servicio**: no se asigna.
- **Tarifa**: el cálculo se ejecuta en backend, no solo en frontend.
