import { Routes, Route, Navigate } from 'react-router-dom'
import { LayoutAdministrador, LayoutOperador, LayoutSuperadministrador } from './components/layout'
import { PaginaPlaceholder } from './components/PaginaPlaceholder'
import { PaginaNoEncontrada } from './pages/PaginaNoEncontrada'
import { InicioSesion } from './pages/auth/InicioSesion'
import { Registro } from './pages/auth/Registro'
import { RecuperarContrasena } from './pages/auth/RecuperarContrasena'
import { CerrarSesion } from './pages/CerrarSesion'
import { CrearEmpresa } from './pages/onboarding/CrearEmpresa'
import { SeleccionarPlan } from './pages/onboarding/SeleccionarPlan'
import { EstadoOnboarding } from './pages/onboarding/EstadoOnboarding'
import { Sucursales } from './pages/sucursal/Sucursales'
import { Zonas } from './pages/sucursal/Zonas'
import { MapaEspacios } from './pages/sucursal/MapaEspacios'
import { Tarifas } from './pages/tarifa/Tarifas'
import { Operacion } from './pages/estancia/Operacion'
import { RequerirRol } from './components/route/RequerirRol'
import { t } from './i18n/es'

/**
 * Rutas principales de ParkFlow.
 * Las áreas por rol están protegidas con RequerirRol (RBAC en frontend);
 * el backend valida permisos y tenant de forma independiente.
 */
export function App() {
  return (
    <Routes>
        <Route path="/" element={<Navigate to="/iniciar-sesion" replace />} />
        <Route path="/iniciar-sesion" element={<InicioSesion />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar-contrasena" element={<RecuperarContrasena />} />
        <Route path="/salir" element={<CerrarSesion />} />

        {/* Administrador */}
        <Route element={<RequerirRol rol="ADMINISTRADOR" />}>
          <Route path="/admin" element={<LayoutAdministrador />}>
            <Route index element={<PaginaPlaceholder titulo={t.panelPrincipal} descripcion={t.bienvenido} />} />
            <Route path="vehiculos" element={<PaginaPlaceholder titulo={t.vehiculosDentro} descripcion={t.bienvenido} />} />
            <Route path="historial" element={<PaginaPlaceholder titulo={t.historial} descripcion={t.bienvenido} />} />
            <Route path="pagos" element={<PaginaPlaceholder titulo={t.pagos} descripcion={t.bienvenido} />} />
            <Route path="operacion" element={<Operacion />} />
            <Route path="sucursales" element={<Sucursales />} />
            <Route path="sucursales/:id/zonas" element={<Zonas />} />
            <Route path="sucursales/:id/mapa" element={<MapaEspacios />} />
            <Route path="sucursales/:id/tarifas" element={<Tarifas />} />
            <Route path="zonas" element={<PaginaPlaceholder titulo={t.zonas} descripcion={t.bienvenido} />} />
            <Route path="espacios" element={<PaginaPlaceholder titulo={t.espacios} descripcion={t.bienvenido} />} />
            <Route path="tarifas" element={<PaginaPlaceholder titulo={t.tarifas} descripcion={t.bienvenido} />} />
            <Route path="usuarios" element={<PaginaPlaceholder titulo={t.usuarios} descripcion={t.bienvenido} />} />
            <Route path="turnos" element={<PaginaPlaceholder titulo={t.turnosYCaja} descripcion={t.bienvenido} />} />
            <Route path="reportes" element={<PaginaPlaceholder titulo={t.reportes} descripcion={t.bienvenido} />} />
            <Route path="auditoria" element={<PaginaPlaceholder titulo={t.auditoria} descripcion={t.registroActividad} />} />
            <Route path="suscripcion" element={<PaginaPlaceholder titulo={t.miSuscripcion} descripcion={t.bienvenido} />} />
            <Route path="configuracion" element={<PaginaPlaceholder titulo={t.configuracion} descripcion={t.bienvenido} />} />
            <Route path="ayuda" element={<PaginaPlaceholder titulo={t.ayuda} descripcion={t.bienvenido} />} />
            <Route path="perfil" element={<PaginaPlaceholder titulo={t.perfil} descripcion={t.bienvenido} />} />
            <Route path="crear-empresa" element={<CrearEmpresa />} />
            <Route path="seleccionar-plan/:empresaId" element={<SeleccionarPlan />} />
            <Route path="estado-onboarding/:empresaId" element={<EstadoOnboarding />} />
          </Route>
        </Route>

        {/* Operador */}
        <Route element={<RequerirRol rol="OPERADOR" />}>
          <Route path="/operador" element={<LayoutOperador />}>
            <Route index element={<PaginaPlaceholder titulo={t.panelPrincipal} descripcion={t.bienvenido} />} />
            <Route path="entrada" element={<PaginaPlaceholder titulo={t.registrarEntrada} descripcion={t.bienvenido} />} />
            <Route path="salida" element={<PaginaPlaceholder titulo={t.registrarSalida} descripcion={t.bienvenido} />} />
            <Route path="operacion" element={<Operacion />} />
            <Route path="vehiculos" element={<PaginaPlaceholder titulo={t.vehiculosDentro} descripcion={t.bienvenido} />} />
            <Route path="mapa" element={<PaginaPlaceholder titulo={t.mapaEspacios} descripcion={t.bienvenido} />} />
            <Route path="historial" element={<PaginaPlaceholder titulo={t.historialDelTurno} descripcion={t.bienvenido} />} />
            <Route path="caja" element={<PaginaPlaceholder titulo={t.caja} descripcion={t.bienvenido} />} />
            <Route path="ayuda" element={<PaginaPlaceholder titulo={t.ayuda} descripcion={t.bienvenido} />} />
            <Route path="perfil" element={<PaginaPlaceholder titulo={t.perfil} descripcion={t.bienvenido} />} />
          </Route>
        </Route>

        {/* Superadministrador */}
        <Route element={<RequerirRol rol="SUPERADMIN" />}>
          <Route path="/superadmin" element={<LayoutSuperadministrador />}>
            <Route index element={<PaginaPlaceholder titulo={t.panelPrincipal} descripcion={t.superAdminSubtitulo} />} />
            <Route path="empresas" element={<PaginaPlaceholder titulo={t.empresas} descripcion={t.bienvenido} />} />
            <Route path="planes" element={<PaginaPlaceholder titulo={t.planes} descripcion={t.bienvenido} />} />
            <Route path="suscripciones" element={<PaginaPlaceholder titulo={t.suscripciones} descripcion={t.bienvenido} />} />
            <Route path="usuarios" element={<PaginaPlaceholder titulo={t.usuarios} descripcion={t.bienvenido} />} />
            <Route path="soporte" element={<PaginaPlaceholder titulo={t.soporte} descripcion={t.bienvenido} />} />
            <Route path="auditoria" element={<PaginaPlaceholder titulo={t.auditoria} descripcion={t.registroActividad} />} />
            <Route path="configuracion" element={<PaginaPlaceholder titulo={t.configuracion} descripcion={t.bienvenido} />} />
            <Route path="perfil" element={<PaginaPlaceholder titulo={t.perfil} descripcion={t.bienvenido} />} />
          </Route>
        </Route>

        <Route path="*" element={<PaginaNoEncontrada />} />
      </Routes>
  )
}
