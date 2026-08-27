# Roles y permisos

Identificadores internos (código): `SUPERADMIN`, `ADMINISTRADOR`, `OPERADOR`.

Textos visibles: **Superadministrador**, **Administrador**, **Operador**.

## Matriz de permisos

| Capacidad | Superadministrador | Administrador | Operador |
| --- | :---: | :---: | :---: |
| Gestionar empresas (tenant) | ✅ | — | — |
| Gestionar planes | ✅ | — | — |
| Gestionar suscripciones globales | ✅ | — | — |
| Ver su suscripción | — | ✅ | — |
| Gestionar sucursales | — | ✅ | — |
| Gestionar zonas | — | ✅ | — |
| Gestionar espacios | — | ✅ | — |
| Gestionar tarifas | — | ✅ | — |
| Gestionar usuarios de su empresa | — | ✅ | — |
| Ver/cerrar turnos | — | ✅ | — |
| Iniciar/cerrar su turno | — | — | ✅ |
| Registrar entrada/salida | — | — | ✅ |
| Registrar pagos | — | ✅ | ✅ (su caja) |
| Ver vehículos dentro | — | ✅ | ✅ |
| Ver historial | — | ✅ | ✅ (su turno) |
| Reportes | — | ✅ | — |
| Auditoría | ✅ (plataforma) | ✅ (su empresa) | — |
| Configuración | ✅ (plataforma) | ✅ (su empresa) | — |
| Soporte | ✅ | — | — |

## Enforzamiento

El backend debe bloquear accesos no autorizados (no basta con ocultar opciones en el frontend). Cada ruta valida el rol mediante middleware RBAC y el tenant del usuario autenticado.

### Protección de rutas por layout

- `/admin/*` → requiere `ADMINISTRADOR`.
- `/operador/*` → requiere `OPERADOR`.
- `/superadmin/*` → requiere `SUPERADMIN`.
