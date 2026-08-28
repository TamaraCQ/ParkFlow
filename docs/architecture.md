# Arquitectura de ParkFlow

## Visión general

ParkFlow es una plataforma SaaS **multiempresa (multi-tenant)**. Cada empresa es un **tenant independiente** y sus datos están aislados a nivel de backend y de base de datos, nunca solo con filtros del frontend.

## Monorepo

El proyecto usa `npm workspaces` con dos aplicaciones:

```text
apps/
├── web/   # Frontend React + TypeScript + Vite
└── api/   # Backend Express + TypeScript + Prisma + PostgreSQL
```

## Separación por responsabilidades (frontend)

```
src/
├── domain/     # Entidades y tipos de dominio (independientes de UI)
├── i18n/       # Textos en español, única fuente de verdad
├── lib/        # Utilidades puras
├── components/
│   ├── ui/     # Componentes reutilizables (botones, tablas, modales...)
│   └── layout/ # Layouts por rol (Administrador, Operador, Superadministrador)
└── pages/      # Páginas/rutas agrupadas por rol
```

### Principios

- **Presentación** separada del **dominio** y de los **servicios** que consumen la API.
- **DRY**: los componentes de UI y los layouts se centralizan. Modificar la barra lateral una vez actualiza todas las páginas del rol.
- **SOLID / KISS / Separation of Concerns**, evitando sobreingeniería.

## Aislamiento multi-tenant (backend)

Toda consulta relacionada con datos empresariales debe validar el `tenantId` (empresa) del usuario autenticado. Los recursos se resuelven siempre a través de su empresa y se rechaza cualquier intento de acceder a los datos de otra empresa aunque el usuario modifique `URL`, `ID`, `params`, `body` o `query string`.

## Ruta de datos

```text
Controlador (validación) → Servicio (lógica de negocio) → Repositorio/ORM (persistencia con restricción multi-tenant)
```

Prisma implementa los repositorios sobre PostgreSQL. Las migraciones viven en `apps/api/prisma/migrations` y Docker Compose provee PostgreSQL 16 para desarrollo local.

## Seguridad transversal

- Autenticación y autorización (RBAC).
- Hash seguro de contraseñas.
- Tokens/sesiones seguros.
- Ownership de recursos.
- Auditoría de acciones sensibles.
- Manejo centralizado de errores en la API.

## Estados de UI

Toda pantalla con datos contempla los estados: **cargando**, **error**, **sin resultados**, **sin permisos** y **datos disponibles**.
