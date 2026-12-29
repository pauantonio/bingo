import { RETOLADORS } from '@utils/estil'
import { clauNova, tipusDe, type Tipus } from './cartrons'

/** Els retoladors i, per fotocopiar, el gris. */
export const COLORS = [...RETOLADORS, 'gris'] as const
export const NUMEROS_QUINTO = ['dalt', 'desenes', 'junts'] as const
export const MAXIM = 600
export const MAXIM_NUMERO = 9999

export interface Opcions {
  joc: 'bingo' | 'quinto'
  full: { bingo: 'b6h' | 'b6' | 'b3'; quinto: 'q1' | 'q2' }
  /** Com van els números al quinto. */
  numeros: (typeof NUMEROS_QUINTO)[number]
  quants: number
  desde: number
  peu: { bingo: string; quinto: string }
  color: (typeof COLORS)[number]
  /** El codi sense la lletra del tipus, que surt del joc i dels números. */
  clau: string
}

/** Tot el que cal per fer els fulls. El títol és el mateix que el del tauler. */
export interface Encarrec extends Opcions {
  titol: string
  /** La imatge, en una adreça `data:`. Buida si no n'hi ha. */
  logo: string
}

export const opcionsNoves = (): Opcions => ({
  joc: 'bingo',
  full: { bingo: 'b6h', quinto: 'q1' },
  numeros: 'dalt',
  quants: 60,
  desde: 1,
  peu: {
    bingo: 'Una filera, línia. Tot el cartró, bingo.',
    quinto: 'Una filera, quinto. Una caixa, plena.',
  },
  color: 'lila',
  clau: clauNova(),
})

const tipus = ({ joc, numeros }: Opcions): Tipus =>
  joc === 'bingo' ? 'B' : numeros === 'dalt' ? 'X' : 'Q'

export const codiDe = (opcions: Opcions) => tipus(opcions) + opcions.clau

const PER_FULL = { b6h: 6, b6: 6, b3: 3, q1: 1, q2: 2 }

/** Quants cartrons hi van i com es posa l'A4. */
export function paperDe({ joc, full, numeros }: Opcions) {
  const mida = full[joc]
  // Amb la desena a dalt, el quinto és ample: sol va en horitzontal, i dos, l'un sobre l'altre.
  const ample = joc === 'quinto' && numeros === 'dalt'
  const horitzontal = mida === 'b6h' || mida === (ample ? 'q1' : 'q2')
  return { mida, per: PER_FULL[mida], horitzontal }
}

/** Els números de cartró que van a cada full. */
export function fullsDe(opcions: Opcions): number[][] {
  const { per } = paperDe(opcions)
  const { quants, desde } = opcions
  return Array.from({ length: Math.ceil(quants / per) }, (_, f) =>
    Array.from({ length: Math.min(per, quants - f * per) }, (_, i) => desde + f * per + i),
  )
}

/** Per exemple, `bingo-B7P4-1-60.pdf`. */
export const nomDelPdf = (opcions: Opcions) =>
  `${opcions.joc}-${codiDe(opcions)}-${opcions.desde}-${opcions.desde + opcions.quants - 1}.pdf`

/** Les opcions amb què es van fer uns cartrons, a partir del codi. */
export function ambCodi(opcions: Opcions, codi: string): Opcions {
  const clau = codi.slice(1)
  switch (tipusDe(codi)) {
    case 'B':
      return { ...opcions, clau, joc: 'bingo' }
    case 'X':
      return { ...opcions, clau, joc: 'quinto', numeros: 'dalt' }
    case 'Q': {
      const numeros = opcions.numeros === 'junts' ? 'junts' : 'desenes'
      return { ...opcions, clau, joc: 'quinto', numeros }
    }
  }
}

const unDe = <T>(valors: readonly T[], valor: unknown, sino: T) =>
  valors.includes(valor as T) ? (valor as T) : sino
const enter = (valor: unknown, maxim: number, sino: number) =>
  Number.isInteger(valor) && (valor as number) >= 1 && (valor as number) <= maxim
    ? (valor as number)
    : sino
const text = (valor: unknown, sino: string) => (typeof valor === 'string' ? valor : sino)

/**
 * Les opcions desades al navegador. El que falta o no té sentit es queda com de bon principi.
 * La sèrie és nova cada vegada i torna a començar pel cartró 1.
 */
export function llegeixOpcions(desat: string | null): Opcions {
  const noves = opcionsNoves()
  try {
    const o = JSON.parse(desat ?? '') as Partial<Opcions>
    return {
      ...noves,
      joc: unDe(['bingo', 'quinto'], o.joc, noves.joc),
      full: {
        bingo: unDe(['b6h', 'b6', 'b3'], o.full?.bingo, noves.full.bingo),
        quinto: unDe(['q1', 'q2'], o.full?.quinto, noves.full.quinto),
      },
      numeros: unDe(NUMEROS_QUINTO, o.numeros, noves.numeros),
      quants: enter(o.quants, MAXIM, noves.quants),
      peu: {
        bingo: text(o.peu?.bingo, noves.peu.bingo),
        quinto: text(o.peu?.quinto, noves.peu.quinto),
      },
      color: unDe(COLORS, o.color, noves.color),
    }
  } catch {
    return noves
  }
}
