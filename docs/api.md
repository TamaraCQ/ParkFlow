# API de ParkFlow

Diseño de la API REST (implementada progresivamente a partir de la fase de autenticación).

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
  "datos": { },
  "meta": { "pagina": 1, "porPagina": 20, "total": 120 }
}
```

## Formato de error

```json
{
  "error": {
    "codigo": "VALIDATION_ERROR",
    "mensaje": "Descripción en español",
    "detalles": []
  }
}
```

## Endpoints previstos (por fase)

### Autenticación (Fase 2) — implementado
- `POST /api/auth/iniciar-sesion` — devuelve `{ token, usuario }`.
- `POST /api/auth/registro` — crea cuenta y devuelve `{ token, usuario }`.
- `POST /api/auth/recuperar-contrasena` — solicita recuperación (envío real de correo en fases posteriores).
- `POST /api/auth/cerrar-sesion` — cierra sesión (el cliente descarta el token).
- `GET /api/auth/yo` — (protegido) devuelve el usuario autenticado.
- `GET /api/usuario/actual` — (protegido, ejemplo) devuelve el payload JWT.

Validación con zod y mensajes en español; contraseñas con hash bcrypt; tokens JWT firmados.

### Onboarding (Fase 3)
- `POST /api/onboarding/empresa` (crea empresa + suscripción de prueba)
- `POST /api/onboarding/seleccionar-plan`

### Sucursales (Fase 4)
- `GET /api/sucursales`
- `POST /api/sucursales`
- `GET /api/sucursales/:id`
- `PATCH /api/sucursales/:id`
- `PATCH /api/sucursales/:id/estado`

### Zonas (Fase 5)
- `GET /api/zonas?sucursalId=`
- `POST /api/zonas`
- `PATCH /api/zonas/:id`

### Espacios (Fase 6)
- `GET /api/espacios?sucursalId=&zonaId=`
- `POST /api/espacios` (individual)
- `POST /api/espacios/masivo` (prefijo + rango)
- `PATCH /api/espacios/:id/estado`

### Tarifas (Fase 7)
- `GET /api/tarifas?sucursalId=`
- `POST /api/tarifas`
- `PATCH /api/tarifas/:id`

### Usuarios (Fase 8)
- `GET /api/usuarios`
- `POST /api/usuarios`
- `PATCH /api/usuarios/:id/estado`

### Turnos (Fase 9)
- `POST /api/turnos/iniciar`
- `POST /api/turnos/:id/cerrar`

### Entrada/Salida (Fases 10-11)
- `POST /api/espacios-compatibles` (consulta)
- `POST /api/entradas` (crea estancia y ocupa espacio, transaccional)
- `POST /api/salidas/:estanciaId/liquidacion`
- `POST /api/salidas/:estanciaId/autorizar`

### Pagos (Fase 12)
- `POST /api/pagos`
- `POST /api/pagos/:id/anular`

### Reportes (Fase 15)
- `GET /api/reportes/ingresos`
- `GET /api/reportes/ocupacion`
- `GET /api/reportes/vehiculos`
- `GET /api/reportes/permanencia`

### Auditoría (Fase 16)
- `GET /api/auditoria`

## Reglas de negocio críticas (transaccionales)

- **Entrada**: crear estancia + ocupar espacio se ejecutan en la misma transacción.
- **Placa duplicada**: no permite crear una segunda estancia activa con la misma placa.
- **Salida**: no autoriza salida con pago pendiente.
- **Espacio ocupado/fuera de servicio**: no se asigna.
- **Tarifa**: el cálculo se ejecuta en backend, no solo en frontend.
