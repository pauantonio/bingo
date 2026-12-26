export const TOTAL = 90
export const NUMEROS = Array.from({ length: TOTAL }, (_, i) => i + 1)

export interface Joc {
  /** Els números que han sortit, per ordre. L'últim és el que es veu en gran. */
  sortits: number[]
  /** Com estava abans de cada canvi, per poder desfer. */
  abans: number[][]
}

export type Accio =
  { tipus: 'marca' | 'commuta'; numero: number } | { tipus: 'desfes' } | { tipus: 'reinicia' }

export const NOU: Joc = { sortits: [], abans: [] }

export const esValid = (n: unknown): n is number =>
  Number.isInteger(n) && (n as number) >= 1 && (n as number) <= TOTAL

const canvia = (joc: Joc, sortits: number[]): Joc => ({
  sortits,
  abans: [...joc.abans, joc.sortits].slice(-200),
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
      return joc.abans.length ? { sortits: joc.abans.at(-1)!, abans: joc.abans.slice(0, -1) } : joc
    case 'reinicia':
      return joc.sortits.length ? canvia(joc, []) : joc
  }
}

/** Un número dels que queden, tots amb la mateixa probabilitat. `null` si ja han sortit tots. */
export function treu(sortits: number[]): number | null {
  const queden = NUMEROS.filter((n) => !sortits.includes(n))
  if (!queden.length) return null
  // Es descarten els valors del final, que farien sortir més els primers números.
  const limit = 2 ** 32 - (2 ** 32 % queden.length)
  const [valor] = crypto.getRandomValues(new Uint32Array(1))
  return valor < limit ? queden[valor % queden.length] : treu(sortits)
}

/** El que hi havia desat al navegador, si té sentit. */
export function llegeix(text: string | null): Joc {
  try {
    const { sortits, abans } = JSON.parse(text ?? '') as Joc
    const net = (llista: unknown) =>
      Array.isArray(llista) && llista.every(esValid) && new Set(llista).size === llista.length
    if (net(sortits) && Array.isArray(abans) && abans.every(net)) return { sortits, abans }
  } catch {
    // No hi havia res, o no es pot llegir: es comença de nou.
  }
  return NOU
}
