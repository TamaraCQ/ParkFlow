# Modelo de datos de ParkFlow

Diseño conceptual de entidades (la implementación en PostgreSQL llega en fases posteriores).

## Entidades

### Tenant / Empresa
Representa a cada empresa estacionamiento (**tenant**).

- `id` (PK)
- `nombre_comercial`
- `razon_social`
- `ruc` (unique)
- `telefono`
- `direccion_fiscal`
- `activo` (borrado lógico)
- `created_at`, `updated_at`

### Plan
- `id` (PK)
- `nombre` (Básico, Profesional, Premium)
- `limite_sucursales`
- `limite_usuarios`
- `limite_espacios`
- `precio_mensual`
- `activo`
- `created_at`, `updated_at`

### Suscripción
- `id` (PK)
- `empresa_id` (FK)
- `plan_id` (FK)
- `estado` (prueba, activa, pago_pendiente, suspendida, cancelada)
- `fecha_inicio`, `fecha_fin`
- `created_at`, `updated_at`

### Sucursal
- `id` (PK)
- `empresa_id` (FK, tenant)
- `nombre`
- `direccion`, `telefono`, `horario`
- `capacidad`
- `estado` (activo, inactivo)
- `created_at`, `updated_at`

### Zona
- `id` (PK)
- `empresa_id` (FK, tenant)
- `sucursal_id` (FK)
- `nombre` (Piso 1, Piso 2, Sótano, Zona de motos)
- `activo`
- `created_at`, `updated_at`

### Espacio
- `id` (PK)
- `empresa_id` (FK, tenant)
- `sucursal_id` (FK)
- `zona_id` (FK)
- `codigo` (unique dentro de sucursal, ej. `A-01`)
- `tipo_vehiculo` (automovil, moto, camioneta, otro)
- `estado` (disponible, ocupado, reservado, fuera_de_servicio)
- `created_at`, `updated_at`

### Usuario
- `id` (PK)
- `empresa_id` (FK, tenant; `null` para SUPERADMIN)
- `nombre`, `apellido`
- `correo` (unique)
- `contrasena_hash`
- `rol` (SUPERADMIN, ADMINISTRADOR, OPERADOR)
- `sucursal_id` (FK, opcional)
- `activo`
- `created_at`, `updated_at`

### Tarifa
- `id` (PK)
- `empresa_id` (FK, tenant)
- `sucursal_id` (FK)
- `nombre`
- `tipo_vehiculo`
- `tipo_calculo` (por_minuto, por_hora, por_hora_iniciada, por_bloques, tarifa_plana)
- `monto`
- `tolerancia_minutos`
- `activo`
- `created_at`, `updated_at`

### Estancia (permanencia de un vehículo)
- `id` (PK)
- `empresa_id` (FK, tenant)
- `sucursal_id` (FK)
- `espacio_id` (FK)
- `placa`
- `tipo_vehiculo`
- `entrada_at`
- `salida_at` (null mientras está dentro)
- `operador_entrada_id` (FK)
- `operador_salida_id` (FK, opcional)
- `estado` (activa, cerrada)
- `created_at`, `updated_at`

### Pago
- `id` (PK)
- `empresa_id` (FK, tenant)
- `estancia_id` (FK)
- `monto`
- `metodo` (efectivo, tarjeta, yape, plin, otro)
- `estado` (pagado, anulado, reembolsado)
- `operador_id` (FK)
- `created_at`, `updated_at`

### Turno
- `id` (PK)
- `empresa_id` (FK, tenant)
- `sucursal_id` (FK)
- `operador_id` (FK)
- `inicio_at`, `fin_at` (null mientras abierto)
- `caja_inicial`
- `efectivo`, `pagos_digitales`, `tarjetas`
- `total_recaudado`
- `efectivo_esperado`, `efectivo_real`, `diferencia`
- `estado` (abierto, cerrado)
- `created_at`, `updated_at`

### Auditoria
- `id` (PK)
- `empresa_id` (FK, tenant; `null` para acciones de la plataforma)
- `usuario_id`
- `fecha`
- `accion`
- `modulo`
- `entidad`
- `valor_anterior` (jsonb)
- `valor_nuevo` (jsonb)

### Configuración
- `id` (PK)
- `empresa_id` (FK, tenant; `null` para config global)
- `clave`
- `valor` (jsonb)
- `created_at`, `updated_at`

## Restricciones clave

- **Multi-tenant**: toda tabla de negocio incluye `empresa_id`; las consultas filtras por tenant obligatoriamente.
- **Unique**: `ruc`, `correo`, `codigo` de espacio por sucursal, placa activa en una sucursal.
- **Borrado lógico**: `activo` / `estado` en lugar de eliminación física donde corresponda.
- **Índices**: por `empresa_id`, placas, rangos de fecha (entradas/salidas), estados.

## Estados visuales de espacio

| Estado | Color |
| --- | --- |
| Disponible | `#2E9D6F` |
| Ocupado | `#D95C5C` |
| Reservado | `#D9A441` |
| Fuera de servicio | `#7A858C` |
