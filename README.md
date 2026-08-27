# ParkFlow

Plataforma **SaaS multiempresa (multi-tenant)** para la gestión integral de estacionamientos comerciales.

> ParkFlow es una plataforma multiempresa que permite a cada empresa administrar sucursales, zonas, espacios, vehículos, entradas, salidas, tarifas, pagos, turnos, usuarios, reportes, auditoría, configuración y suscripción, con **aislamiento total de datos entre empresas**.

## Tabla de contenido

- [Objetivo](#objetivo)
- [Descripción](#descripción)
- [Arquitectura](#arquitectura)
- [Stack tecnológico](#stack-tecnológico)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Variables de entorno](#variables-de-entorno)
- [Ejecución local](#ejecución-local)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Roles](#roles)
- [Flujo funcional](#flujo-funcional)
- [Flujo de trabajo con Git](#flujo-de-trabajo-con-git)
- [Convención de commits](#convención-de-commits)
- [Documentación técnica](#documentación-técnica)

## Objetivo

Construir ParkFlow como un proyecto profesional de Ingeniería de Software, no como una colección de pantallas. Se priorizan: arquitectura mantenible, separación de responsabilidades, seguridad, multi-tenancy, roles (RBAC), validaciones, base de datos, API, pruebas, control de versiones y trazabilidad.

## Descripción

La jerarquía principal es:

```text
ParkFlow
   ↓
Empresa (tenant)
   ↓
Sucursal
   ↓
Zona
   ↓
Espacio
```

Cada empresa representa un **tenant independiente**. Los datos de una empresa nunca son accesibles por otra, tanto a nivel de backend como de capa de datos.

## Arquitectura

Véase [docs/architecture.md](docs/architecture.md).

- **Monorepo** con `npm workspaces`.
- **`apps/web`**: aplicación frontend React + TypeScript + Vite, organizada en presentación, componentes compartidos, dominio y servicios.
- **`apps/api`**: API REST Express + TypeScript (cumplirá el aislamiento multi-tenant en fases posteriores).

## Stack tecnológico

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, React Router, Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Base de datos (futuro) | PostgreSQL |
| Pruebas | Vitest, Testing Library, Supertest |
| CI | GitHub Actions |

## Requisitos

- Node.js >= 20
- npm >= 10

## Instalación

```bash
npm install
```

## Variables de entorno

Copia los archivos de ejemplo y completa los valores (nunca comitees secretos):

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

## Ejecución local

```bash
# Frontend (http://localhost:5173)
npm run dev

# API (http://localhost:4000)
npm run dev --workspace=@parkflow/api
```

Comandos de calidad:

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Estructura del proyecto

```
ParkFlow/
├── apps/
│   ├── web/                  # Frontend React
│   │   └── src/
│   │       ├── components/   # Componentes reutilizables (UI + layouts)
│   │       ├── domain/       # Tipos de dominio / entidades
│   │       ├── i18n/         # Textos en español (única fuente de verdad)
│   │       ├── lib/          # Utilidades
│   │       └── pages/        # Rutas por rol
│   └── api/                  # Backend Express
│       └── src/
│           ├── config/
│           └── routes/
├── docs/                     # Documentación técnica
├── .github/workflows/ci.yml  # Integración continua
└── package.json
```

## Roles

Véase [docs/roles-permissions.md](docs/roles-permissions.md).

| Rol | Responsabilidad |
| --- | --- |
| **Superadministrador** | Administra la plataforma: empresas, planes, suscripciones, usuarios, soporte, auditoría, configuración. |
| **Administrador** | Administra su empresa: sucursales, zonas, espacios, tarifas, usuarios, turnos, pagos, reportes, auditoría. |
| **Operador** | Opera el estacionamiento: turnos, entradas, salidas, pagos, caja. No ve administración empresarial. |

## Flujo funcional

```text
Crear cuenta → Registrar empresa → Seleccionar plan → Crear sucursal
→ Crear zonas → Crear espacios → Configurar tarifas → Crear operadores
→ Operador inicia turno → Registrar entrada → ... → Registrar salida → Pago
→ Autorizar salida → Liberar espacio → Guardar historial → Reportes
```

## Flujo de trabajo con Git

Véase [docs/git-workflow.md](docs/git-workflow.md).

- `main` es la rama estable.
- Ramas por funcionalidad: `feature/<nombre>`.
- Ramas para errores: `fix/<descripcion>`.
- Integración mediante **Pull Requests** a `main`.
- Prohibido el `force push` a `main`.

## Convención de commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```text
tipo(alcance): descripción
```

Tipos: `feat`, `fix`, `refactor`, `style`, `docs`, `test`, `chore`, `perf`, `build`, `ci`.

Ejemplos:

```text
feat(auth): implement login flow
feat(entry): validate duplicate active vehicle
fix(layout): unify administrator sidebar
test(entry): add duplicate plate tests
```

Los commits pueden estar en inglés técnico; la **interfaz visible debe estar en español**.

## Documentación técnica

| Documento | Contenido |
| --- | --- |
| [architecture.md](docs/architecture.md) | Arquitectura y separación de responsabilidades |
| [database.md](docs/database.md) | Modelo de datos |
| [api.md](docs/api.md) | Diseño de la API |
| [git-workflow.md](docs/git-workflow.md) | Estrategia de ramas y flujo Git |
| [roles-permissions.md](docs/roles-permissions.md) | Matriz de roles y permisos |
| [design-system.md](docs/design-system.md) | Sistema de diseño y tokens |

---

Repositorio oficial: https://github.com/TamaraCQ/ParkFlow.git
