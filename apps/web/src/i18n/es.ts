import type { Rol, EstadoEspacio, EstadoSuscripcion, TipoVehiculo, TipoCalculoTarifa } from '../domain/types'

/**
 * Textos oficiales en español (sección 18-19 del documento).
 *
 * Este módulo es la única fuente de verdad para los textos visibles,
 * garantizando que toda la interfaz esté en español y sea consistente.
 */
export const t = {
  // Marca
  appNombre: 'ParkFlow',
  appSubtitulo: 'Gestión de estacionamientos',
  superAdminSubtitulo: 'Administración de la plataforma',

  // Secciones del NAV
  seccionOperacion: 'Operación',
  seccionEstacionamiento: 'Estacionamiento',
  seccionAdministracion: 'Administración',
  seccionCuenta: 'Cuenta',

  // Navegación administrativa
  panelPrincipal: 'Panel principal',
  vehiculosDentro: 'Vehículos dentro',
  historial: 'Historial',
  pagos: 'Pagos',
  sucursales: 'Sucursales',
  zonas: 'Zonas',
  espacios: 'Espacios',
  mapaEspacios: 'Mapa de espacios',
  tarifas: 'Tarifas',
  usuarios: 'Usuarios',
  turnosYCaja: 'Turnos y caja',
  reportes: 'Reportes',
  auditoria: 'Auditoría',
  miSuscripcion: 'Mi suscripción',
  configuracion: 'Configuración',
  ayuda: 'Ayuda',
  perfil: 'Perfil',
  cerrarSesion: 'Cerrar sesión',

  // Navegación operador
  registrarEntrada: 'Registrar entrada',
  registrarSalida: 'Registrar salida',
  historialDelTurno: 'Historial del turno',
  caja: 'Caja',

  // Navegación superadmin
  empresas: 'Empresas',
  planes: 'Planes',
  suscripciones: 'Suscripciones',
  soporte: 'Soporte',

  // Autenticación (sección 27)
  gestionaSlogan: 'Gestiona tu estacionamiento de forma simple y eficiente.',
  correoElectronico: 'Correo electrónico',
  contrasena: 'Contraseña',
  recordarme: 'Recordarme',
  iniciarSesion: 'Iniciar sesión',
  olvidasteContrasena: '¿Olvidaste tu contraseña?',
  crearUnaCuenta: 'Crear una cuenta',
  nombre: 'Nombre',
  apellido: 'Apellido',
  confirmarContrasena: 'Confirmar contraseña',
  enviarEnlace: 'Enviar enlace de recuperación',
  bienvenido: 'Bienvenido a ParkFlow',

  // Onboarding (sección 28)
  nombreComercial: 'Nombre comercial',
  razonSocial: 'Razón social',
  ruc: 'RUC',
  telefono: 'Teléfono',
  direccionFiscal: 'Dirección fiscal',
  seleccionarPlan: 'Seleccionar plan',
  planBasico: 'Básico',
  planProfesional: 'Profesional',
  planPremium: 'Premium',
  empresaCreada: 'Empresa creada',
  planSeleccionado: 'Plan seleccionado',
  crearPrimeraSucursal: 'Crear primera sucursal',
  crearZonas: 'Crear zonas',
  crearEspacios: 'Crear espacios',
  configurarTarifas: 'Configurar tarifas',
  crearPrimerOperador: 'Crear primer operador',
  crearEmpresa: 'Crear empresa',
  crearEmpresaTitulo: 'Crea tu empresa',
  crearEmpresaSubtitulo:
    'Registra los datos de tu empresa para comenzar a gestionar tu estacionamiento.',
  suRazonSocial: 'Razón social',
  tuEmpresa: 'Tu empresa',
  estadoOnboardingTitulo: 'Estado del onboarding',
  estadoOnboardingSubtitulo: 'Sigue el avance de la configuración de tu suscripción.',
  bienvenidaEmpresa: '¡Bienvenido,',
  pasoSiguiente: 'Paso siguiente',
  planActual: 'Plan actual',
  sinPlanSeleccionado: 'Aún no has seleccionado un plan.',
  limiteSucursales: 'Sucursales',
  limiteUsuarios: 'Usuarios',
  limiteEspacios: 'Espacios',
  porMes: 'por mes',
  seleccionarEstePlan: 'Seleccionar este plan',
  misSuscripciones: 'Suscripciones',
  fechaInicio: 'Inicio',
  fechaFin: 'Fin',
  crearEmpresaExito: 'Tu empresa fue creada correctamente.',
  planCambiado: 'El plan se actualizó correctamente.',
  empresaObligatoria: 'Crea primero tu empresa para continuar.',
  estadoEmpresa: 'Estado de la empresa',

  // Estados (sección 22-24)
  disponible: 'Disponible',
  ocupado: 'Ocupado',
  reservado: 'Reservado',
  fueraDeServicio: 'Fuera de servicio',
  activo: 'Activo',
  inactivo: 'Inactivo',

  // Suscripción
  pruebaGratuita: 'Prueba gratuita',
  activa: 'Activa',
  pagoPendiente: 'Pago pendiente',
  suspendida: 'Suspendida',
  cancelada: 'Cancelada',

  // Estados de UI (sección 56)
  cargando: 'Cargando…',
  sinResultados: 'No se encontraron resultados',
  sinDatos: 'Aún no hay datos disponibles',
  errorCarga: 'No se pudo cargar la información. Inténtalo nuevamente.',
  sinPermisos: 'No tienes permisos para ver esta sección',
  guardar: 'Guardar',
  cancelar: 'Cancelar',
  crear: 'Crear',
  editar: 'Editar',
  eliminar: 'Eliminar',
  buscar: 'Buscar',
  exportarReporte: 'Exportar reporte',
  confirmar: 'Confirmar',
  nuevo: 'Nuevo',
  acciones: 'Acciones',

  // Mensajes de validación (sección 52)
  campoObligatorio: 'Este campo es obligatorio',
  correoInvalido: 'Ingresa un correo electrónico válido',
  contrasenaInsegura: 'La contraseña debe tener al menos 8 caracteres',
  rucInvalido: 'Ingresa un RUC válido de 11 dígitos',
  placaInvalida: 'Ingresa una placa válida',
  espacioDuplicado: 'Ya existe un espacio con este código',
  placaActivaDuplicada: 'Este vehículo ya se encuentra dentro del estacionamiento.',
  espacioOcupado: 'El espacio seleccionado ya está ocupado',
  espacioFueraServicio: 'El espacio está fuera de servicio',
  turnoCerrado: 'El turno se encuentra cerrado',
  pagoPendienteError: 'No se puede autorizar la salida porque existe un pago pendiente.',
  estacionamientoLleno: 'No hay espacios disponibles en este momento.',

  // Autenticación / historial
  permanencia: 'Permanencia',
  registroActividad: 'Registro de actividad',
  loginTitulo: 'Inicio de sesión',
  recuperacionTitulo: 'Recuperar contraseña',
  recuperacionEnviado:
    'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.',

  // Sucursales, zonas y espacios (Fase 4)
  crearSucursal: 'Crear sucursal',
  editarSucursal: 'Editar sucursal',
  nuevaSucursal: 'Nueva sucursal',
  listaSucursales: 'Lista de sucursales',
  sucursalSubtitulo: 'Administra las sucursales de tu empresa.',
  nombreSucursal: 'Nombre de la sucursal',
  direccion: 'Dirección',
  horario: 'Horario',
  capacidad: 'Capacidad',
  espaciosDeSucursal: 'Espacios',
  zonasDeSucursal: 'Zonas',
  detalleSucursal: 'Detalle de la sucursal',
  verZonas: 'Ver zonas',
  verMapa: 'Ver mapa',
  sinSucursales: 'Aún no tienes sucursales registradas.',
  sucursalCreada: 'Sucursal creada correctamente.',
  sucursalActualizada: 'Sucursal actualizada correctamente.',
  secuenciaSucursales: 'Ver sucursales',

  crearZona: 'Crear zona',
  editarZona: 'Editar zona',
  nombreZona: 'Nombre de la zona',
  listaZonas: 'Lista de zonas',
  zonasSubtitulo: 'Organiza los espacios en zonas dentro de la sucursal.',
  sinZonas: 'Aún no hay zonas en esta sucursal.',
  zonaCreada: 'Zona creada correctamente.',
  zonaActualizada: 'Zona actualizada correctamente.',

  agregarEspacios: 'Agregar espacios',
  cantidadEspacios: 'Cantidad de espacios',
  codigoInicio: 'Código inicial',
  tipoVehiculo: 'Tipo de vehículo',
  espaciosSubtitulo: 'Genera uno o varios espacios para esta zona.',
  sinEspacios: 'Esta zona aún no tiene espacios.',
  verEspacios: 'Ver espacios',
  espaciosCreados: 'Espacios creados correctamente.',
  enZona: 'en',
  estadoActual: 'Estado actual',
  cambiarEstado: 'Cambiar estado',

  // Tarifas (Fase 5)
  crearTarifa: 'Crear tarifa',
  editarTarifa: 'Editar tarifa',
  listaTarifas: 'Lista de tarifas',
  tarifasSubtitulo: 'Define las tarifas de cobro de esta sucursal.',
  nombreTarifa: 'Nombre de la tarifa',
  montoTarifa: 'Monto',
  toleranciaMinutos: 'Tolerancia (minutos)',
  tipoCalculo: 'Tipo de cálculo',
  tarifaCreada: 'Tarifa creada correctamente.',
  tarifaActualizada: 'Tarifa actualizada correctamente.',
  tarifaDesactivada: 'Tarifa desactivada correctamente.',
  sinTarifas: 'Aún no hay tarifas para esta sucursal.',
  tarifaActiva: 'Activa',
  tarifaInactiva: 'Inactiva',
  desactivarTarifa: 'Desactivar',
  confirmarDesactivarTarifa: '¿Deseas desactivar esta tarifa?',
  tarifaDuplicada:
    'Ya existe una tarifa activa para este tipo de vehículo y forma de cálculo. Puedes desactivarla o reemplazarla.',
  reemplazarTarifaActiva: 'Ya existe una tarifa activa equivalente. ¿Deseas reemplazarla?',
  reemplazar: 'Reemplazar',
  verTarifas: 'Ver tarifas',

  // Estancias y operación (Fase 6)
  operacion: 'Operación',
  operacionSubtitulo: 'Registra la entrada y salida de vehículos en tiempo real.',
  placa: 'Placa',
  entrada: 'Entrada',
  salida: 'Salida',
  seleccionarSucursal: 'Seleccionar sucursal',
  registrarEntradaVehiculo: 'Registrar entrada de vehículo',
  registrarSalidaVehiculo: 'Registrar salida de vehículo',
  seleccionarEspacio: 'Selecciona un espacio disponible',
  sinEspaciosDisponibles: 'No hay espacios disponibles en esta sucursal.',
  espacioSelTipoVehiculo: 'Tipo de vehículo',
  entradaRegistrada: 'Entrada registrada correctamente.',
  salidaRegistrada: 'Salida registrada correctamente.',
  vehiculosActivos: 'Estancias activas',
  vehiculosActivosSubtitulo: 'Vehículos que se encuentran dentro del estacionamiento.',
  historialDeEstancias: 'Historial de estancias',
  historialDeEstanciasSubtitulo: 'Consulta el movimiento de vehículos de la sucursal.',
  confirmarSalidaMensaje: 'Se confirmará la salida del vehículo',
  montoCalculado: 'Monto calculado',
  duracionDeEstancia: 'Duración de la estancia',
  vehiculo: 'Vehículo',
  desde: 'Desde',
  hasta: 'Hasta',
  filtrar: 'Filtrar',
  buscarPlaca: 'Buscar placa',
  todoEstado: 'Todos los estados',
  sinEstanciasActivas: 'No hay vehículos dentro del estacionamiento.',
  sinEstanciasHistorial: 'No se encontraron estancias con los filtros indicados.',
  sinEstanciaActivaParaPlaca: 'No hay una estancia activa para esta placa.',
  paginaAnterior: 'Anterior',
  paginaSiguiente: 'Siguiente',
  paginaActualDe: 'Página',
  espacioCodigo: 'Espacio',
} as const

export type Etiqueta = keyof typeof t

/** Etiquetas legibles para roles. */
export const rolEtiqueta: Record<Rol, string> = {
  SUPERADMIN: 'Superadministrador',
  ADMINISTRADOR: 'Administrador',
  OPERADOR: 'Operador',
}

/** Etiquetas legibles para estados de espacios. */
export const estadoEspacioEtiqueta: Record<EstadoEspacio, string> = {
  disponible: t.disponible,
  ocupado: t.ocupado,
  reservado: t.reservado,
  fuera_de_servicio: t.fueraDeServicio,
}

/** Etiquetas legibles para estados de suscripción. */
export const estadoSuscripcionEtiqueta: Record<EstadoSuscripcion, string> = {
  prueba: t.pruebaGratuita,
  activa: t.activa,
  pago_pendiente: t.pagoPendiente,
  suspendida: t.suspendida,
  cancelada: t.cancelada,
}

/** Etiquetas legibles para tipos de vehículo. */
export const tipoVehiculoEtiqueta: Record<TipoVehiculo, string> = {
  automovil: 'Automóvil',
  moto: 'Moto',
  camioneta: 'Camioneta',
  otro: 'Otro',
}

/** Etiquetas legibles para tipos de cálculo de tarifa. */
export const tipoCalculoTarifaEtiqueta: Record<TipoCalculoTarifa, string> = {
  por_minuto: 'Por minuto',
  por_hora: 'Por hora',
  por_hora_iniciada: 'Por hora iniciada',
  por_bloques: 'Por bloques',
  tarifa_plana: 'Tarifa plana',
}
