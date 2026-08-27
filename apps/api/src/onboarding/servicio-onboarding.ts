import type { RepositorioEmpresa } from './repositorio-empresa'
import { erroresOnboarding } from './errores'
import type { Empresa, Plan, Suscripcion, DatosNuevaEmpresa } from '../domain/empresa'

const NOMBRE_PLAN_PRUEBA = 'Básico'

export interface EstadoOnboarding {
  empresa: Empresa
  planActual?: Plan
  suscripcionActual?: Suscripcion
  suscripciones: Suscripcion[]
}

export type ServicioOnboarding = ReturnType<typeof crearServicioOnboarding>

export function crearServicioOnboarding(repo: RepositorioEmpresa) {
  async function crearEmpresa(datos: DatosNuevaEmpresa): Promise<Empresa> {
    const existente = await repo.obtenerEmpresaPorRuc(datos.ruc)
    if (existente) throw erroresOnboarding.rucEnUso()

    const empresa = await repo.crearEmpresa(datos)

    const planes = await repo.listarPlanes()
    const planPrueba = planes.find((p) => p.nombre === NOMBRE_PLAN_PRUEBA)
    if (!planPrueba) throw erroresOnboarding.planNoEncontrado()

    await crearSuscripcionDePrueba(empresa.id, planPrueba.id)
    return empresa
  }

  async function crearSuscripcionDePrueba(empresaId: string, planId: string): Promise<Suscripcion> {
    const hoy = new Date()
    const fin = new Date(hoy)
    fin.setDate(fin.getDate() + 14)
    return repo.crearSuscripcion({
      empresaId,
      planId,
      estado: 'PRUEBA',
      fechaInicio: hoy,
      fechaFin: fin,
    })
  }

  async function obtenerPlanes(): Promise<Plan[]> {
    return repo.listarPlanes()
  }

  async function seleccionarPlan(empresaId: string, planId: string): Promise<Suscripcion> {
    const empresa = await repo.obtenerEmpresaPorId(empresaId)
    if (!empresa) throw erroresOnboarding.empresaNoEncontrada()

    const plan = await repo.obtenerPlan(planId)
    if (!plan) throw erroresOnboarding.planNoEncontrado()

    return repo.crearSuscripcion({
      empresaId,
      planId: plan.id,
      estado: 'ACTIVA',
      fechaInicio: new Date(),
    })
  }

  async function obtenerEstadoOnboarding(empresaId: string): Promise<EstadoOnboarding> {
    const empresa = await repo.obtenerEmpresaPorId(empresaId)
    if (!empresa) throw erroresOnboarding.empresaNoEncontrada()

    const suscripciones = await repo.listarSuscripciones(empresaId)
    const suscripcionActual = suscripciones[0]
    const planActual = suscripcionActual
      ? await repo.obtenerPlan(suscripcionActual.planId)
      : undefined

    return { empresa, planActual, suscripcionActual, suscripciones }
  }

  async function listarSuscripciones(empresaId: string): Promise<Suscripcion[]> {
    const empresa = await repo.obtenerEmpresaPorId(empresaId)
    if (!empresa) throw erroresOnboarding.empresaNoEncontrada()
    return repo.listarSuscripciones(empresaId)
  }

  return {
    crearEmpresa,
    obtenerPlanes,
    seleccionarPlan,
    obtenerEstadoOnboarding,
    listarSuscripciones,
  }
}
