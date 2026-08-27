# Flujo de trabajo con Git

Repositorio oficial: `https://github.com/TamaraCQ/ParkFlow.git`

## Estrategia de ramas

```text
main            # rama estable, protegida
├── feature/<nombre>     # funcionalidades
├── fix/<descripcion>    # correcciones
├── refactor/<descripcion>
├── docs/<descripcion>
└── chore/<descripcion>
```

`main` siempre debe compilar, pasar pruebas, lint y no introducir vulnerabilidades.

## Ramas previstas para ParkFlow

```text
feature/project-foundation      # Fase 1 (actual)
feature/authentication          # Fase 2
feature/company-onboarding      # Fase 3
feature/branches                # Fase 4
feature/zones                   # Fase 5
feature/parking-spaces          # Fase 6
feature/rates                   # Fase 7
feature/users                   # Fase 8
feature/shifts                  # Fase 9
feature/vehicle-entry           # Fase 10
feature/vehicle-exit            # Fase 11
feature/payments                # Fase 12
feature/history                 # Fase 13
feature/admin-dashboard         # Fase 14
feature/reports                 # Fase 15
feature/audit                   # Fase 16
feature/subscriptions           # Fase 17
feature/superadmin              # Fase 18
```

## Flujo por funcionalidad

```bash
git checkout main
git pull origin main
git checkout -b feature/nombre-funcionalidad

# ... desarrollo con commits atómicos ...

git push -u origin feature/nombre-funcionalidad
# Crear Pull Request → revisión → merge a main
```

## Rebase y conflictos

Antes de integrar una rama:

```bash
git fetch origin
git rebase origin/main
```

Resolver conflictos manualmente, ejecutar pruebas de nuevo y mantener el diseño oficial.

## Reglas

- **No** `git push --force origin main`.
- **No** reescribir el historial de `main`.
- **No** commits gigantes: cada commit debe ser una unidad lógica.
- Commits en inglés técnico; la interfaz visible en español.

## Protección de main (recomendación)

Configurar en GitHub **Settings → Branches → main**:

- Requerir Pull Request antes de mergear.
- Requerir checks obligatorios (CI).
- Bloquear `force push`.
- Evitar eliminación de `main`.
