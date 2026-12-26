export const TOTAL = 90
export const NUMEROS = Array.from({ length: TOTAL }, (_, i) => i + 1)

export interface Joc {
  /** Els números que han sortit, per ordre. L'últim és el que es veu en gran. */
  sortits: number[]
  /** Com estava abans de cada canvi, per poder desfer. */
  abans: number[][]
  /** El que s'ha desfet, per poder refer-ho. Es perd en fer un canvi nou. */
  despres: number[][]
}

export type Accio =
  { tipus: 'marca' | 'commuta'; numero: number } | { tipus: 'desfes' | 'refes' | 'reinicia' }

export const NOU: Joc = { sortits: [], abans: [], despres: [] }

export const esValid = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 1 && (n as number) <= TOTAL

const canvia = (joc: Joc, sortits: number[]): Joc => ({
  sortits,
  abans: [...joc.abans, joc.sortits].slice(-200),
  despres: [],
})

export function redueix(joc: Joc, accio: Accio): Joc {
  switch (accio.tipus) {
    case 'marca':
    case 'commuta': {
      const { numero } = accio
      if (!esValid(numero)) return joc
      if (!joc.sortits.includes(numero)) return canvia(joc, [...joc.sortits, numero])
      if (accio.tipus === 'marca') return joc
      return canvia(
        joc,
        joc.sortits.filter((n) => n !== numero),
      )
    }
    case 'desfes':
      if (!joc.abans.length) return joc
      return {
        sortits: joc.abans.at(-1)!,
        abans: joc.abans.slice(0, -1),
        despres: [...joc.despres, joc.sortits],
      }
    case 'refes':
      if (!joc.despres.length) return joc
      return {
        sortits: joc.despres.at(-1)!,
        abans: [...joc.abans, joc.sortits],
        despres: joc.despres.slice(0, -1),
      }
    case 'reinicia':
      return joc.sortits.length ? canvia(joc, []) : joc
  }
}

/** El que hi havia desat al navegador, si té sentit. */
export function llegeix(text: string | null): Joc {
  try {
    // Les partides desades abans que es pogués refer no porten `despres`.
    const { sortits, abans, despres = [] } = JSON.parse(text ?? '') as Joc
    const net = (llista: unknown) =>
      Array.isArray(llista) && llista.every(esValid) && new Set(llista).size === llista.length
    const passos = (llista: unknown) => Array.isArray(llista) && llista.every(net)
    if (net(sortits) && passos(abans) && passos(despres)) return { sortits, abans, despres }
  } catch {
    // No hi havia res, o no es pot llegir: es comença de nou.
  }
  return NOU
}
