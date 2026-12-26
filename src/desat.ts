/** localStorage que no peta si el navegador no deixa desar. */
export function llegeixDesat(clau: string) {
  try {
    return localStorage.getItem(clau)
  } catch {
    return null
  }
}

export function desa(clau: string, valor: string) {
  try {
    localStorage.setItem(clau, valor)
  } catch {
    // El joc continua, però no sobreviurà si es recarrega la pàgina.
  }
}
