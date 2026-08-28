import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { t } from '../../i18n/es'
import {
  BotonPrimario,
  CampoFormulario,
  IndicadorCarga,
  Modal,
  TablaDatos,
  useToast,
} from '../../components/ui'
import { ErrorApiCliente } from '../../lib/api'
import type { Sucursal } from '../../sucursal/servicio'
import { servicioSucursal } from '../../sucursal/servicio'
import { useSucursal } from '../../sucursal/contexto-sucursal'

const CLAVE_TOKEN = 'parkflow_token'

function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

interface FormularioSucursal {
  nombre: string
  direccion: string
  telefono: string
  horario: string
  capacidad: string
}

const formularioVacio: FormularioSucursal = {
  nombre: '',
  direccion: '',
  telefono: '',
  horario: '',
  capacidad: '0',
}

/** Página de administración de sucursales (Fase 4). */
export function Sucursales() {
  const { mostrarToast } = useToast()
  const navigate = useNavigate()
  const { seleccionarSucursal } = useSucursal()
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [modalAbierto, setModalAbierto] = useState(false)
  const [editando, setEditando] = useState<Sucursal | undefined>()
  const [formulario, setFormulario] = useState<FormularioSucursal>(formularioVacio)
  const [guardando, setGuardando] = useState(false)

  async function cargar() {
    const token = obtenerToken()
    if (!token) {
      setError(t.errorCarga)
      setCargando(false)
      return
    }
    try {
      const { sucursales: lista } = await servicioSucursal.listar(token)
      setSucursales(lista)
    } catch (err) {
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  function abrirNueva() {
    setEditando(undefined)
    setFormulario(formularioVacio)
    setModalAbierto(true)
  }

  function abrirEdicion(sucursal: Sucursal) {
    setEditando(sucursal)
    setFormulario({
      nombre: sucursal.nombre,
      direccion: sucursal.direccion ?? '',
      telefono: sucursal.telefono ?? '',
      horario: sucursal.horario ?? '',
      capacidad: String(sucursal.capacidad),
    })
    setModalAbierto(true)
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const token = obtenerToken()
    if (!token) return
    setGuardando(true)
    const datos = {
      nombre: formulario.nombre,
      direccion: formulario.direccion || undefined,
      telefono: formulario.telefono || undefined,
      horario: formulario.horario || undefined,
      capacidad: Number(formulario.capacidad) || 0,
    }
    try {
      if (editando) {
        await servicioSucursal.actualizar(editando.id, datos, token)
        mostrarToast(t.sucursalActualizada, 'éxito')
      } else {
        await servicioSucursal.crear(datos, token)
        mostrarToast(t.sucursalCreada, 'éxito')
      }
      setModalAbierto(false)
      setError(undefined)
      setCargando(true)
      setSucursales([])
      await cargar()
    } catch (err) {
      setModalAbierto(false)
      setError(err instanceof ErrorApiCliente ? err.message : t.errorCarga)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-texto-principal">{t.listaSucursales}</h1>
          <p className="mt-1 text-sm text-texto-secundario">{t.sucursalSubtitulo}</p>
        </div>
        <BotonPrimario onClick={abrirNueva}>{t.crearSucursal}</BotonPrimario>
      </header>

      {cargando && <IndicadorCarga />}

      {error && <p className="text-sm text-estado-ocupado" role="alert">{error}</p>}

      {!cargando && !error && (
        <TablaDatos<Sucursal>
          datos={sucursales}
          claveFila={(s) => s.id}
          vacio={t.sinSucursales}
          columnas={[
            {
              titulo: t.nombreSucursal,
              render: (s) => <span className="font-semibold">{s.nombre}</span>,
            },
            {
              titulo: t.direccion,
              render: (s) => <span>{s.direccion ?? '—'}</span>,
            },
            {
              titulo: t.telefono,
              render: (s) => <span>{s.telefono ?? '—'}</span>,
            },
            {
              titulo: t.capacidad,
              render: (s) => <span>{s.capacidad}</span>,
            },
            {
              titulo: t.zonasDeSucursal,
              render: (s) => (
                <button
                  type="button"
                  className="text-turquesa hover:underline"
                  onClick={() => {
                    seleccionarSucursal(s.id)
                    navigate('/admin/zonas')
                  }}
                >
                  {t.verZonas}
                </button>
              ),
            },
            {
              titulo: t.acciones,
              render: (s) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="text-turquesa hover:underline"
                    onClick={() => {
                      seleccionarSucursal(s.id)
                      navigate('/admin/espacios')
                    }}
                  >
                    {t.verMapa}
                  </button>
                  <button
                    type="button"
                    className="text-turquesa hover:underline"
                    onClick={() => {
                      seleccionarSucursal(s.id)
                      navigate('/admin/tarifas')
                    }}
                  >
                    {t.tarifas}
                  </button>
                  <BotonPrimario variante="secundario" onClick={() => abrirEdicion(s)}>
                    {t.editar}
                  </BotonPrimario>
                </div>
              ),
            },
          ]}
        />
      )}

      <Modal
        abierto={modalAbierto}
        titulo={editando ? t.editarSucursal : t.crearSucursal}
        onCerrar={() => setModalAbierto(false)}
      >
        <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
          <CampoFormulario
            name="nombre"
            etiqueta={t.nombreSucursal}
            required
            value={formulario.nombre}
            onChange={(e) => setFormulario((f) => ({ ...f, nombre: e.target.value }))}
          />
          <CampoFormulario
            name="direccion"
            etiqueta={t.direccion}
            value={formulario.direccion}
            onChange={(e) => setFormulario((f) => ({ ...f, direccion: e.target.value }))}
          />
          <CampoFormulario
            name="telefono"
            etiqueta={t.telefono}
            value={formulario.telefono}
            onChange={(e) => setFormulario((f) => ({ ...f, telefono: e.target.value }))}
          />
          <CampoFormulario
            name="horario"
            etiqueta={t.horario}
            value={formulario.horario}
            onChange={(e) => setFormulario((f) => ({ ...f, horario: e.target.value }))}
          />
          <CampoFormulario
            name="capacidad"
            etiqueta={t.capacidad}
            type="number"
            min={0}
            value={formulario.capacidad}
            onChange={(e) => setFormulario((f) => ({ ...f, capacidad: e.target.value }))}
          />
          <div className="flex justify-end gap-3">
            <BotonPrimario variante="secundario" type="button" onClick={() => setModalAbierto(false)}>
              {t.cancelar}
            </BotonPrimario>
            <BotonPrimario type="submit" disabled={guardando}>
              {t.guardar}
            </BotonPrimario>
          </div>
        </form>
      </Modal>
    </div>
  )
}
