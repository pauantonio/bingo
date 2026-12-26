/**
 * Els cartrons surten del codi i del número: el mateix codi i el mateix número donen sempre el
 * mateix cartró. Així es poden tornar a imprimir i comprovar sense desar-los enlloc.
 *
 * Per això, el que hi ha aquí no pot canviar: els cartrons ja impresos deixarien de quadrar.
 * Per repartir els números d'una altra manera, cal una lletra nova a `TIPUS`.
 */

/** La primera lletra del codi: bingo, quinto per desenes o quinto amb la desena a dalt. */
export const TIPUS = ['B', 'Q', 'X'] as const
export type Tipus = (typeof TIPUS)[number]

export type Filera = number[]
export type Caixa = Filera[]

export interface Cartro {
  /** El que va a dalt de cada columna, si hi va res. */
  caps: (number | 'X')[][]
  /** Una caixa al bingo i sis al quinto. Un 0 és una casella buida. */
  caixes: Caixa[]
}

/** Sense les que es confonen en llegir-les: 0 i O, 1 i I i L, 5 i S. La X marca un tipus. */
const LLETRES = 'ABCDEFGHJKMNPQRTUVWYZ2346789'
const CODI = new RegExp(`^[${TIPUS.join('')}][${LLETRES}]{3}$`)

export const esCodi = (text: unknown): text is string => typeof text === 'string' && CODI.test(text)
export const esClau = (text: unknown): text is string => esCodi(`B${text}`)
export const tipusDe = (codi: string) => codi[0] as Tipus

/** Tot el codi menys la lletra del tipus. */
export const clauNova = () =>
  Array.from({ length: 3 }, () => LLETRES[Math.floor(Math.random() * LLETRES.length)]).join('')

type Atzar = () => number

/** Sempre els mateixos nombres per al mateix text (xmur3 i mulberry32). */
function atzarDe(text: string): Atzar {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  let a = (h ^ (h >>> 16)) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function barreja<T>(llista: readonly T[], atzar: Atzar): T[] {
  const l = [...llista]
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(atzar() * (i + 1))
    ;[l[i], l[j]] = [l[j], l[i]]
  }
  return l
}

const COLUMNES = [0, 1, 2, 3, 4, 5, 6, 7, 8]
const CAIXES = [0, 1, 2, 3, 4, 5]
const FILERES = [0, 1, 2]

/** Els números de cada columna d'una tira: 1 a 9, 10 a 19… i 80 a 90. */
const DESENES = COLUMNES.map((c) =>
  Array.from({ length: c === 0 ? 9 : c === 8 ? 11 : 10 }, (_, i) => (c ? c * 10 : 1) + i),
)

/** Quants números de cada desena van a cada caixa: d'1 a 3, i 15 per caixa. */
function quantsPerCaixa(atzar: Atzar): number[][] {
  for (;;) {
    const quants = CAIXES.map(() => COLUMNES.map(() => 1))
    const falten = CAIXES.map(() => 6)
    let encallat = false
    for (const c of barreja(COLUMNES, atzar)) {
      for (let n = DESENES[c].length - CAIXES.length; n > 0 && !encallat; n--) {
        const poden = CAIXES.filter((k) => falten[k] && quants[k][c] < 3)
        if (!poden.length) {
          encallat = true
          break
        }
        // Primer les que en tenen menys; si no, al final no surten els comptes.
        const mes = Math.max(...poden.map((k) => falten[k]))
        const tria = poden.filter((k) => falten[k] >= mes - 1)
        const k = tria[Math.floor(atzar() * tria.length)]
        quants[k][c]++
        falten[k]--
      }
      if (encallat) break
    }
    if (!encallat && falten.every((f) => f === 0)) return quants
  }
}

/** Sis caixes de 3 × 9 amb els 90 números, un cop cadascun: sis cartrons de bingo o un quinto. */
function tira(llavor: string): Caixa[] {
  const atzar = atzarDe(llavor)
  const quants = quantsPerCaixa(atzar)
  const queden = DESENES.map((desena) => barreja(desena, atzar))
  return quants.map((q) => {
    const caixa: Caixa = FILERES.map(() => COLUMNES.map(() => 0))
    const plens = FILERES.map(() => 0)
    // Primer les columnes amb més números, i cada número a la filera més buida: surten 5, 5 i 5.
    for (const c of barreja(COLUMNES, atzar).sort((a, b) => q[b] - q[a])) {
      const fileres = barreja(FILERES, atzar)
        .sort((a, b) => plens[a] - plens[b])
        .slice(0, q[c])
        .sort((a, b) => a - b)
      const numeros = queden[c].splice(0, q[c]).sort((a, b) => a - b)
      fileres.forEach((f, i) => {
        caixa[f][c] = numeros[i]
        plens[f]++
      })
    }
    return caixa
  })
}

/** Deu columnes desordenades de nou números. 0 és de l'1 al 9; 8, del 81 al 89; X, 10, 20… 90. */
function ambDesenaADalt(llavor: string): Cartro {
  const atzar = atzarDe(llavor)
  const caps = barreja([0, 1, 2, 3, 4, 5, 6, 7, 8, 'X'] as const, atzar)
  const columnes = caps.map((cap) =>
    barreja(
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (cap === 'X' ? i * 10 : cap * 10 + i)),
      atzar,
    ),
  )
  // Les caixes van d'esquerra a dreta i de dalt a baix, dues per filera.
  return {
    caps: [caps.slice(0, 5), caps.slice(5)],
    caixes: CAIXES.map((k) => {
      const meitat = columnes.slice((k % 2) * 5, (k % 2) * 5 + 5)
      return FILERES.map((f) => meitat.map((columna) => columna[Math.floor(k / 2) * 3 + f]))
    }),
  }
}

export function fesCartro(codi: string, numero: number): Cartro {
  switch (tipusDe(codi)) {
    case 'B':
      // Cada sis cartrons seguits es reparteixen els 90 números.
      return { caps: [], caixes: [tira(`${codi}/${Math.ceil(numero / 6)}`)[(numero - 1) % 6]] }
    case 'Q':
      return { caps: [], caixes: tira(`${codi}/${numero}`) }
    case 'X':
      return ambDesenaADalt(`${codi}/${numero}`)
  }
}

export const senseBuits = (filera: Filera) => filera.filter((n) => n > 0)

export type Resultat =
  | {
      premi: 'caixa' | 'filera'
      caixa: number
      filera: number
      /** El número que l'ha completada, i quants n'han sortit després. */
      numero: number
      despres: number
      /** El que falta per tenir una caixa sencera. */
      falten: number[]
    }
  | { premi: null; falten: number[] }

/** El premi més gran que té el cartró. Si en té uns quants d'iguals, l'últim que s'ha completat. */
export function comprova({ caixes }: Cartro, sortits: number[]): Resultat {
  const fileres = caixes.flatMap((c, caixa) =>
    c.map((f, filera) => ({ caixa, filera, numeros: senseBuits(f) })),
  )
  const senceres = caixes.map((c, caixa) => ({ caixa, filera: 0, numeros: senseBuits(c.flat()) }))
  const quan = (numeros: number[]) => Math.max(...numeros.map((n) => sortits.indexOf(n)))
  const faltenA = (grups: typeof fileres) =>
    grups
      .map((g) => g.numeros.filter((n) => !sortits.includes(n)))
      .reduce((a, b) => (b.length < a.length ? b : a))

  for (const [premi, grups] of [
    ['caixa', senceres],
    ['filera', fileres],
  ] as const) {
    const plens = grups.filter((g) => g.numeros.every((n) => sortits.includes(n)))
    if (!plens.length) continue
    const { caixa, filera, numeros } = plens.reduce((a, b) =>
      quan(b.numeros) > quan(a.numeros) ? b : a,
    )
    const i = quan(numeros)
    const despres = sortits.length - 1 - i
    return { premi, caixa, filera, numero: sortits[i], despres, falten: faltenA(senceres) }
  }
  return { premi: null, falten: faltenA(fileres) }
}
