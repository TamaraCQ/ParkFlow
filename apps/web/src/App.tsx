import { Routes, Route, Navigate } from 'react-router-dom'
import { LayoutAdministrador, LayoutOperador, LayoutSuperadministrador } from './components/layout'
import { PaginaPlaceholder } from './components/PaginaPlaceholder'
import { PaginaNoEncontrada } from './pages/PaginaNoEncontrada'
import { InicioSesion } from './pages/auth/InicioSesion'
import { t } from './i18n/es'

/**
 * Rutas principales de ParkFlow. La fundación registra las rutas de los tres
 * roles con layouts centralizados y páginas temporales que se implementarán
 * en fases posteriores.
 */
export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/iniciar-sesion" replace />} />
      <Route path="/iniciar-sesion" element={<InicioSesion />} />

      {/* Administrador */}
      <Route path="/admin" element={<LayoutAdministrador />}>
        <Route index element={<PaginaPlaceholder titulo={t.panelPrincipal} descripcion={t.bienvenido} />} />
        <Route path="vehiculos" element={<PaginaPlaceholder titulo={t.vehiculosDentro} descripcion={t.bienvenido} />} />
        <Route path="historial" element={<PaginaPlaceholder titulo={t.historial} descripcion={t.bienvenido} />} />
        <Route path="pagos" element={<PaginaPlaceholder titulo={t.pagos} descripcion={t.bienvenido} />} />
        <Route path="sucursales" element={<PaginaPlaceholder titulo={t.sucursales} descripcion={t.bienvenido} />} />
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
      </Route>

      {/* Operador */}
      <Route path="/operador" element={<LayoutOperador />}>
        <Route index element={<PaginaPlaceholder titulo={t.panelPrincipal} descripcion={t.bienvenido} />} />
        <Route path="entrada" element={<PaginaPlaceholder titulo={t.registrarEntrada} descripcion={t.bienvenido} />} />
        <Route path="salida" element={<PaginaPlaceholder titulo={t.registrarSalida} descripcion={t.bienvenido} />} />
        <Route path="vehiculos" element={<PaginaPlaceholder titulo={t.vehiculosDentro} descripcion={t.bienvenido} />} />
        <Route path="mapa" element={<PaginaPlaceholder titulo={t.mapaEspacios} descripcion={t.bienvenido} />} />
        <Route path="historial" element={<PaginaPlaceholder titulo={t.historialDelTurno} descripcion={t.bienvenido} />} />
        <Route path="caja" element={<PaginaPlaceholder titulo={t.caja} descripcion={t.bienvenido} />} />
        <Route path="ayuda" element={<PaginaPlaceholder titulo={t.ayuda} descripcion={t.bienvenido} />} />
        <Route path="perfil" element={<PaginaPlaceholder titulo={t.perfil} descripcion={t.bienvenido} />} />
      </Route>

      {/* Superadministrador */}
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

      <Route path="*" element={<PaginaNoEncontrada />} />
    </Routes>
  )
}
