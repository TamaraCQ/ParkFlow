import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { t } from '../../i18n/es'
import {
  BotonPrimario,
  CampoFormulario,
  DialogoConfirmacion,
  IndicadorCarga,
  Modal,
  TablaDatos,
  useToast,
} from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import type { Tarifa, DatosTarifa, TipoCalculoTarifa } from '../../tarifa/servicio'
import { servicioTarifa } from '../../tarifa/servicio'
import { tipoVehiculoEtiqueta, tipoCalculoTarifaEtiqueta } from '../../tarifa/etiquetas'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

interface FormularioTarifa {
  nombre: string
  tipoVehiculo: string
  tipoCalculo: string
  monto: string
  toleranciaMinutos: string
}

const formularioVacio: FormularioTarifa = {
  nombre: '',
  tipoVehiculo: 'AUTOMOVIL',
  tipoCalculo: 'POR_HORA',
  monto: '',
  toleranciaMinutos: '0',
}

/** Página de administración de tarifas de una sucursal (Fase 5). */
export function Tarifas() {
  const { id: sucursalId } = useParams<{ id: string }>()
  const { mostrarToast } = useToast()
  const [sucursal, setSucursal] = useState<Sucursal | undefined>()
  const [tarifas, setTarifas] = useState<Tarifa[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()

  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Tarifa | undefined>()
  const [formulario, setFormulario] = useState<FormularioTarifa>(formularioVacio)
  const [conflicto, setConflicto] = useState(false)
  const [guardando, setGuardando] = useState(false)

  const [desactivando, setDesactivando] = useState<Tarifa | undefined>()

  async function cargar() {
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    try {
      const [detalle, { tarifas: lista }] = await Promise.all([
        servicioSucursal.obtener(sucursalId, token),
        servicioTarifa.listarPorSucursal(sucursalId, token),
      ])
      setSucursal(detalle.sucursal)
      setTarifas(lista)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sucursalId])

  function abrirNueva() {
    setEditando(undefined)
    setFormulario(formularioVacio)
    setConflicto(false)
    setModalAbierto(true)
  }

  function abrirEdicion(tarifa: Tarifa) {
    setEditando(tarifa)
    setFormulario({
      nombre: tarifa.nombre,
      tipoVehiculo: tarifa.tipoVehiculo,
      tipoCalculo: tarifa.tipoCalculo,
      monto: String(tarifa.monto),
      toleranciaMinutos: String(tarifa.toleranciaMinutos),
    })
    setConflicto(false)
    setModalAbierto(true)
  }

  function datosFormulario(): DatosTarifa {
    return {
      nombre: formulario.nombre.trim(),
      tipoVehiculo: formulario.tipoVehiculo as DatosTarifa['tipoVehiculo'],
      tipoCalculo: formulario.tipoCalculo as TipoCalculoTarifa,
      monto: Number(formulario.monto) || 0,
      toleranciaMinutos: Number(formulario.toleranciaMinutos) || 0,
    }
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!sucursalId) return
    const token = obtenerToken()
    if (!token) return
    setGuardando(true)
    try {
      if (editando) {
        await servicioTarifa.actualizar(editando.id, datosFormulario(), token)
        mostrarToast(t.tarifaActualizada, 'éxito')
        setModalAbierto(false)
      } else {
        await servicioTarifa.crear(sucursalId, datosFormulario(), token, conflicto)
        mostrarToast(t.tarifaCreada, 'éxito')
        setModalAbierto(false)
      }
      setError(undefined)
      setCargando(true)
      await cargar()
    } catch (err) {
      if (err instanceof ErrorApiCliente && err.codigo === 'TARIFA_ACTIVA_EXISTENTE') {
        setConflicto(true)
        setError(undefined)
      } else {
        setModalAbierto(false)
        setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
      }
    } finally {
      setGuardando(false)
    }
  }

  async function confirmarDesactivar() {
    if (!desactivando) return
    const token = obtenerToken()
    if (!token) return
    try {
      await servicioTarifa.desactivar(desactivando.id, token)
      mostrarToast(t.tarifaDesactivada, 'éxito')
      setDesactivando(undefined)
      setCargando(true)
      await cargar()
    } catch (err) {
      setDesactivando(undefined)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/admin/sucursales" className="text-sm text-turquesa hover:underline">
            ← {t.secuenciaSucursales}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-texto-principal">
            {t.listaTarifas} {sucursal ? `· ${sucursal.nombre}` : ''}
          </h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.tarifasSubtitulo}</p>
        </div>
        <BotonPrimario onClick={abrirNueva}>{t.crearTarifa}</BotonPrimario>
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <TablaDatos<Tarifa>
          datos={tarifas}
          claveFila={(tarifa) => tarifa.id}
          vacio={t.sinTarifas}
          columnas={[
            {
              titulo: t.nombreTarifa,
              render: (tr) => <span className="font-semibold">{tr.nombre}</span>,
            },
            {
              titulo: t.tipoVehiculo,
              render: (tr) => <span>{tipoVehiculoEtiqueta[tr.tipoVehiculo]}</span>,
            },
            {
              titulo: t.tipoCalculo,
              render: (tr) => <span>{tipoCalculoTarifaEtiqueta[tr.tipoCalculo]}</span>,
            },
            {
              titulo: t.montoTarifa,
              render: (tr) => (
                <span>
                  {tr.monto.toFixed(2)} · {tr.toleranciaMinutos} min
                </span>
              ),
            },
            {
              titulo: t.estadoActual,
              render: (tr) => (
                <span>{tr.activo ? t.tarifaActiva : t.tarifaInactiva}</span>
              ),
            },
            {
              titulo: t.acciones,
              render: (tr) => (
                <div className="flex gap-3">
                  <BotonPrimario variante="secundario" onClick={() => abrirEdicion(tr)}>
                    {t.editar}
                  </BotonPrimario>
                  {tr.activo && (
                    <BotonPrimario variante="peligro" onClick={() => setDesactivando(tr)}>
                      {t.desactivarTarifa}
                    </BotonPrimario>
                  )}
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal
        abierto={modalAbierto}
        titulo={editando ? t.editarTarifa : t.crearTarifa}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <CampoFormulario
            name="nombre"
            etiqueta={t.nombreTarifa}
            required
            value={formulario.nombre}
            onChange={(e) => setFormulario((f) => ({ ...f, nombre: e.target.value }))}
          />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.tipoVehiculo}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
              value={formulario.tipoVehiculo}
              onChange={(e) => setFormulario((f) => ({ ...f, tipoVehiculo: e.target.value }))}
            >
              {(Object.keys(tipoVehiculoEtiqueta) as (keyof typeof tipoVehiculoEtiqueta)[]).map(
                (tv) => (
                  <option key={tv} value={tv}>
                    {tipoVehiculoEtiqueta[tv]}
                  </option>
                ),
              )}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-texto-principal">{t.tipoCalculo}</span>
            <select
              className="rounded border border-borde bg-superficie px-3 py-2 text-sm text-texto-principal"
              value={formulario.tipoCalculo}
              onChange={(e) => setFormulario((f) => ({ ...f, tipoCalculo: e.target.value }))}
            >
              {(
                Object.keys(tipoCalculoTarifaEtiqueta) as (keyof typeof tipoCalculoTarifaEtiqueta)[]
              ).map((tc) => (
                <option key={tc} value={tc}>
                  {tipoCalculoTarifaEtiqueta[tc]}
                </option>
              ))}
            </select>
          </label>
          <CampoFormulario
            name="monto"
            etiqueta={t.montoTarifa}
            type="number"
            step="0.01"
            min={0}
            required
            value={formulario.monto}
            onChange={(e) => setFormulario((f) => ({ ...f, monto: e.target.value }))}
          />
          <CampoFormulario
            name="tolerancia"
            etiqueta={t.toleranciaMinutos}
            type="number"
            min={0}
            value={formulario.toleranciaMinutos}
            onChange={(e) => setFormulario((f) => ({ ...f, toleranciaMinutos: e.target.value }))}
          />
          {!editando && conflicto && (
            <p className="text-sm text-estado-ocupado">{t.reemplazarTarifaActiva}</p>
          )}
          <div className="flex justify-end gap-3">
            <BotonPrimario variante="secundario" type="button" onClick={() => setModalAbierto(false)}>
              {t.cancelar}
            </BotonPrimario>
            <BotonPrimario
              type="submit"
              disabled={guardando}
            >
              {editando ? t.guardar : conflicto ? t.reemplazar : t.crear}
            </BotonPrimario>
          </div>
        </form>
      </Modal>

      <DialogoConfirmacion
        abierto={Boolean(desactivando)}
        titulo={t.desactivarTarifa}
        mensaje={t.confirmarDesactivarTarifa}
        onConfirmar={confirmarDesactivar}
        onCancelar={() => setDesactivando(undefined)}
        peligroso
      />
    </div>
  )
}
