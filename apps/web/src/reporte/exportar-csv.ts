export type CeldaCsv = string | number | null | undefined

function escapar(valor: CeldaCsv) {
  const texto = valor == null ? '' : String(valor)
  return /[",\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto
}

export function generarCsv(filas: CeldaCsv[][]) {
  return `\uFEFF${filas.map((fila) => fila.map(escapar).join(',')).join('\r\n')}`
}

export function descargarCsv(nombre: string, filas: CeldaCsv[][]) {
  const url = URL.createObjectURL(new Blob([generarCsv(filas)], { type: 'text/csv;charset=utf-8' }))
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  enlace.click()
  URL.revokeObjectURL(url)
}
