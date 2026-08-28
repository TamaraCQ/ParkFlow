/** Helpers de presentación compartidos por los wizards de entrada y salida (Operación). */
export function ResumenFila({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-texto-secundario">{etiqueta}</dt>
      <dd className="font-semibold text-texto-principal">{valor}</dd>
    </div>
  )
}

export function ApuntadorPasos({ pasos, actual }: { pasos: number; actual: number }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {Array.from({ length: pasos }, (_, i) => i + 1).map((n) => (
        <span
          key={n}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
            n === actual ? 'bg-turquesa text-white' : 'bg-secundario text-texto-secundario'
          }`}
        >
          {n}
        </span>
      ))}
    </div>
  )
}
