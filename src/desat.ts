import { esCodi, tipusDe } from './cartrons'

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

export type Mena = 'bingo' | 'quinto'

/** El codi dels últims cartrons impresos o comprovats de cada joc. */
export function codiDesat(mena: Mena) {
  const codi = llegeixDesat(`codi-${mena}`)
  return esCodi(codi) ? codi : ''
}

export const desaCodi = (codi: string) =>
  desa(tipusDe(codi) === 'B' ? 'codi-bingo' : 'codi-quinto', codi)
