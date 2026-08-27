# Sistema de diseño ParkFlow

Se basa en la referencia de Stitch unificada con la paleta oficial del proyecto.

## Paleta oficial

| Token | Hex | Uso |
| --- | --- | --- |
| Azul petróleo | `#123047` | Navegación estructural, sidebar |
| Azul acero | `#2F5D73` | Sub-navegación, bordes de botón secundario |
| Turquesa acento | `#2BA6A0` | Botones principales, estados activos |
| Fondo principal | `#F8FAFB` | Fondo de la aplicación |
| Tarjetas/superficies | `#FFFFFF` | Tarjetas y superficies |
| Fondo secundario | `#EEF3F6` | Cabeceras de tabla, backdrops |
| Texto principal | `#172A35` | Texto |
| Texto secundario | `#647783` | Texto de apoyo |
| Bordes | `#DCE5EA` | Bordes |

## Estados visuales

| Estado | Color |
| --- | --- |
| Disponible | `#2E9D6F` |
| Ocupado | `#D95C5C` |
| Reservado | `#D9A441` |
| Fuera de servicio | `#7A858C` |
| Información | `#3D7EA6` |

Los colores son consistentes en toda la aplicación. Los estados incluyen indicador de forma (ícono/punto) además del color para accesibilidad.

## Tipografía

**Hanken Grotesk** (cargada vía Google Fonts).

- títulos: `titular-xl` 36px/700, `titular-lg` 28px/600, `titular-md` 22px/600.
- cuerpo: `cuerpo-lg` 18px, `cuerpo-md` 16px, `cuerpo-sm` 14px.
- etiquetas: `etiqueta-bold` 12px/700.
- datos numéricos (KPIs): `dato-numerico` 24px/600.

## Formas y espaciado

- Redondeo: `sm` 2px, base 4px, `md` 6px, `lg` 8px (tarjetas), `xl` 12px (modales).
- Base de espaciado de 8px.
- Margen de contenedor: 24px; separación entre tarjetas: 20px.
- Elevación con sombras sutiles: tarjeta `0 2px 4px rgba(23,42,53,.04)`, flotante `0 10px 20px rgba(18,48,71,.08)`.

## Componentes reutilizables

En `apps/web/src/components/ui/`:

- `Boton` (primario, secundario, terciario, peligro)
- `InsigniaEstado`
- `TarjetaIndicador` (KPI)
- `TablaDatos`
- `Modal`, `DialogoConfirmacion`
- `CampoFormulario`
- `EstadoVacio`, `IndicadorCarga`
- `Toast`

En `apps/web/src/components/layout/`:

- `BarraLateral`, `BarraSuperior`, `LayoutBase`
- `LayoutAdministrador`, `LayoutOperador`, `LayoutSuperadministrador`

## Navegación oficial

Cada rol tiene un layout centralizado único (ver documento principal y `roles-permissions.md`). No se replican barras laterales distintas por página, y quedan eliminados textos como "SaaS de Gestión", "Gestión Premium", "Gestión Inteligente", "Nueva Reserva", "Dashboard", "Settings", etc.

## Responsive

- Escritorio: sidebar fija 256px.
- Tablet: sidebar colapsable.
- Móvil: menú/colapso, acciones frecuentes accesibles, tablas adaptadas, sin desbordamientos.

## Idioma

Todos los textos visibles están en español, centralizados en `apps/web/src/i18n/es.ts` (única fuente de verdad).
