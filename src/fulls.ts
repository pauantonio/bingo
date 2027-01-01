/**
 * Què va a cada full i on. En surten la vista prèvia (`Full.tsx`) i el PDF (`pdf.ts`): per això
 * són iguals. Les mides són píxels d'un A4 a 96 ppp: 794 × 1123.
 */
import { fesCartro, senseBuits, type Caixa } from './cartrons'
import { codiDe, paperDe, type Encarrec } from './opcions'

export type Color = 'tinta' | 'blanc' | 'retolador'
export type Gruix = 500 | 800

export type Traç =
  | { que: 'rect'; x: number; y: number; ample: number; alt: number; color: Color }
  | {
      que: 'text'
      text: string
      /** On comença, i la línia de base. */
      x: number
      y: number
      mida: number
      gruix: Gruix
      /** Entre lletres, en píxels. */
      espai: number
      color: Color
    }
  | { que: 'logo'; x: number; y: number; ample: number; alt: number }
  /** Per on es talla. */
  | { que: 'tall'; x1: number; y1: number; x2: number; y2: number }

/** L'amplada d'un text en una lletra d'un píxel. */
export type Mesura = (text: string, gruix: Gruix) => number

export const midaDelFull = (encarrec: Encarrec) =>
  paperDe(encarrec).horitzontal ? { ample: 1123, alt: 794 } : { ample: 794, alt: 1123 }

const LINIA = 2
const VORA = 3
/** L'alçada de les majúscules i de les xifres. */
const MAJUSCULA = 0.703

/**
 * El que es deixa en blanc a les vores del paper, perquè cap impressora no hi talli res. Les
 * curtes són les que en demanen més: moltes de tinta no arriben als últims 12,7 mm (48 píxels).
 * A les llargues, i a les làser, n'hi ha prou amb 5 mm (19 píxels).
 */
const VORA_CURTA = 52
const VORA_LLARGA = 24

interface Mides {
  /** Marge de dalt i de baix de cada cartró. */
  marge: number
  titol: number
  petit: number
  logo: number
  /** Entre la capçalera i les caixes, i entre caixes. */
  aire: number
  entre: [files: number, columnes: number]
  xifra: number
  desena: number
}

function midesDe({ joc, full, numeros }: Encarrec): Mides {
  const base = { desena: 0, entre: [0, 0] as [number, number] }
  if (joc === 'bingo') {
    return {
      b6h: { ...base, marge: 14, titol: 30, petit: 13, logo: 50, aire: 9, xifra: 33 },
      b6: { ...base, marge: 11, titol: 21, petit: 11, logo: 38, aire: 7, xifra: 32 },
      b3: { ...base, marge: 16, titol: 38, petit: 15, logo: 64, aire: 12, xifra: 50 },
    }[full.bingo]
  }
  const gran = full.quinto === 'q1'
  if (numeros === 'dalt') {
    return gran
      ? {
          marge: 32,
          titol: 46,
          petit: 15,
          logo: 72,
          aire: 12,
          entre: [10, 18],
          xifra: 47,
          desena: 25,
        }
      : {
          marge: 16,
          titol: 32,
          petit: 13,
          logo: 54,
          aire: 9,
          entre: [7, 18],
          xifra: 34,
          desena: 18,
        }
  }
  const mides: Mides = gran
    ? { ...base, marge: VORA_CURTA, titol: 50, petit: 16, logo: 78, aire: 16, xifra: 39 }
    : { ...base, marge: 38, titol: 32, petit: 13, logo: 54, aire: 12, xifra: 28 }
  if (numeros === 'junts') return { ...mides, entre: [14, 14], xifra: gran ? 44 : 28 }
  return { ...mides, entre: gran ? [9, 0] : [7, 0] }
}

/** L'amplada i l'alçada d'un PNG en una adreça `data:`: són al començament del fitxer. */
export function midaDelLogo(logo: string): { ample: number; alt: number } | null {
  try {
    const octets = atob(logo.slice(logo.indexOf(',') + 1).slice(0, 32))
    const numero = (i: number) =>
      [0, 1, 2, 3].reduce((n, k) => n * 256 + octets.charCodeAt(i + k), 0)
    const mida = { ample: numero(16), alt: numero(20) }
    return mida.ample > 0 && mida.alt > 0 ? mida : null
  } catch {
    return null
  }
}

/**
 * Fa cabre un text en una amplada: primer s'encongeix fins a `minim` i, si no n'hi ha prou, es
 * parteix en dues línies.
 */
export function encabeix(
  text: string,
  mida: number,
  ample: number,
  minim: number,
  amplada: (text: string) => number,
): { mida: number; linies: string[] } {
  const cap = (linies: string[]) => ample / Math.max(...linies.map(amplada), 0.001)
  if (cap([text]) >= mida * minim) return { mida: Math.min(mida, cap([text])), linies: [text] }
  const paraules = text.split(/\s+/)
  const parts = paraules
    .slice(1)
    .map((_, i) => [paraules.slice(0, i + 1).join(' '), paraules.slice(i + 1).join(' ')])
  const linies = [[text], ...parts].reduce((a, b) => (cap(b) > cap(a) ? b : a))
  return { mida: Math.min(mida * minim, cap(linies)), linies }
}

export function dibuixaFull(encarrec: Encarrec, cartrons: number[], mesura: Mesura): Traç[] {
  const { joc, numeros, logo } = encarrec
  const full = midaDelFull(encarrec)
  const { per } = paperDe(encarrec)
  const m = midesDe(encarrec)
  const codi = codiDe(encarrec)
  const titol = encarrec.titol.trim() || (joc === 'bingo' ? 'Bingo' : 'Quinto')
  const peu = encarrec.peu[joc].trim()
  const junts = joc === 'quinto' && numeros === 'junts'
  const marca = logo ? midaDelLogo(logo) : null

  const horitzontal = full.ample > full.alt
  const columnes = horitzontal && per > 1 ? 2 : 1
  const files = per / columnes
  const ampleCartro = full.ample / columnes
  // Si hi ha fileres, a dalt i a baix del full hi queda una tira que es talla i es llença. Així tots
  // els cartrons fan el mateix, encara que la impressora encongeixi el full.
  const tira = files === 1 ? 0 : horitzontal ? VORA_LLARGA : VORA_CURTA
  const costat = horitzontal ? VORA_CURTA : 40
  const altCartro = (full.alt - 2 * tira) / files
  const traços: Traç[] = []

  const ESPAI = -0.045
  const ampladaDe = (text: string, gruix: Gruix, espai: number) =>
    mesura(text, gruix) + espai * (text.length - 1)
  const rect = (x: number, y: number, ample: number, alt: number, color: Color) =>
    traços.push({ que: 'rect', x, y, ample, alt, color })
  const escriu = (
    text: string,
    x: number,
    y: number,
    mida: number,
    {
      gruix = 500,
      espai = -0.01,
      color = 'tinta',
    }: Partial<Record<'espai', number>> & {
      gruix?: Gruix
      color?: Color
    } = {},
  ) => traços.push({ que: 'text', text, x, y, mida, gruix, espai: espai * mida, color })

  /** Caselles separades per línies, amb una vora més gruixuda. */
  function graella(
    [x, y, ample, alt]: [number, number, number, number],
    caselles: { text: string; color: Color }[][],
    mida: number,
    voraDeBaix = VORA,
  ) {
    const quantes = caselles[0].length
    const w = (ample - 2 * VORA - (quantes - 1) * LINIA) / quantes
    const h = (alt - VORA - voraDeBaix - (caselles.length - 1) * LINIA) / caselles.length
    rect(x, y, ample, alt, 'tinta')
    caselles.forEach((filera, f) =>
      filera.forEach(({ text, color }, c) => {
        const cx = x + VORA + c * (w + LINIA)
        const cy = y + VORA + f * (h + LINIA)
        rect(cx, cy, w, h, color)
        if (!text) return
        const opcions = { gruix: 800, espai: -0.04 } as const
        const inici = cx + (w - ampladaDe(text, 800, opcions.espai) * mida) / 2
        escriu(text, inici, cy + (h + MAJUSCULA * mida) / 2, mida, opcions)
      }),
    )
  }

  const casellesDe = (caixa: Caixa, tenyida: boolean) =>
    caixa.map((filera) =>
      (junts ? senseBuits(filera) : filera).map((n) => ({
        text: n ? String(n) : '',
        color: (n ? tenyida : true) ? ('retolador' as const) : ('blanc' as const),
      })),
    )

  cartrons.forEach((numero, i) => {
    // De dalt a baix i, si hi ha dues columnes, primer l'esquerra.
    const columna = Math.floor(i / files)
    const fila = i % files
    const x = columna * ampleCartro + costat
    const ample = ampleCartro - 2 * costat
    const dreta = x + ample
    const dalt = tira + fila * altCartro + m.marge
    const baix = tira + (fila + 1) * altCartro - m.marge

    // Cartró i sèrie, en petit i en dues línies
    const midaDades = m.petit * 0.92
    const dades = [
      ['Cartró ', String(numero)],
      ['Sèrie ', codi],
    ].map(([nom, valor]) => {
      const ampleNom = ampladaDe(nom, 500, 0) * midaDades
      return { nom, valor, ampleNom, ample: ampleNom + ampladaDe(valor, 800, 0) * midaDades }
    })
    const ampleDades = Math.max(...dades.map((d) => d.ample)) + 16

    // Logotip, títol i text petit
    const escala = marca ? Math.min(m.logo / marca.alt, (m.logo * 2.5) / marca.ample) : 0
    const ampleLogo = marca ? marca.ample * escala + 16 : 0
    const lliure = ample - ampleLogo - ampleDades
    const t = encabeix(titol, m.titol, lliure, 0.52, (s) => ampladaDe(s, 800, ESPAI))
    const p = encabeix(peu, m.petit, lliure, 0.8, (s) => ampladaDe(s, 500, -0.01))
    const altTitol = 1.05 * t.mida * t.linies.length
    const altPeu = peu ? 4 + 1.15 * p.mida * p.linies.length : 0
    const altCap = Math.max(marca ? marca.alt * escala : 0, altTitol + altPeu, 2.2 * midaDades)
    const base = dalt + altCap
    if (marca) {
      const alt = marca.alt * escala
      traços.push({ que: 'logo', x, y: base - alt, ample: marca.ample * escala, alt })
    }
    t.linies.forEach((linia, k) => {
      const y = base - altPeu - 1.05 * t.mida * (t.linies.length - 1 - k) - 0.166 * t.mida
      escriu(linia, x + ampleLogo, y, t.mida, { gruix: 800, espai: ESPAI })
    })
    p.linies.forEach((linia, k) => {
      const y = base - 1.15 * p.mida * (p.linies.length - 1 - k) - 0.216 * p.mida
      if (linia) escriu(linia, x + ampleLogo, y, p.mida)
    })
    dades.forEach((d, k) => {
      const y = base - 0.216 * m.petit - 1.3 * midaDades * (dades.length - 1 - k)
      escriu(d.nom, dreta - d.ample, y, midaDades, { espai: 0 })
      escriu(d.valor, dreta - d.ample + d.ampleNom, y, midaDades, { gruix: 800, espai: 0 })
    })

    // Les caixes
    const { caps, caixes } = fesCartro(codi, numero)
    const deCostat = caps.length > 0 || junts ? 2 : 1
    const altures = caixes.length / deCostat
    const [entreFiles, entreColumnes] = m.entre
    const altDesenes = caps.length ? m.desena * 1.34 + VORA : 0
    const inici = base + m.aire + altDesenes
    const w = (ample - (deCostat - 1) * entreColumnes) / deCostat
    const h = (baix - inici - (altures - 1) * entreFiles) / altures
    caps.forEach((meitat, c) => {
      const caselles = [meitat.map((cap) => ({ text: String(cap), color: 'retolador' as const }))]
      graella(
        [x + c * (w + entreColumnes), inici - altDesenes, w, altDesenes],
        caselles,
        m.desena,
        0,
      )
    })
    caixes.forEach((caixa, k) => {
      const c = k % deCostat
      const f = Math.floor(k / deCostat)
      graella(
        [x + c * (w + entreColumnes), inici + f * (h + entreFiles), w, h],
        casellesDe(caixa, junts && (c + f) % 2 === 1),
        m.xifra,
      )
    })
  })

  // Les línies de tall, encara que el darrer full no sigui ple
  for (let f = 0; files > 1 && f <= files; f++) {
    const y = tira + f * altCartro
    traços.push({ que: 'tall', x1: 0, y1: y, x2: full.ample, y2: y })
  }
  if (columnes === 2) {
    const x = full.ample / 2
    traços.push({ que: 'tall', x1: x, y1: 0, x2: x, y2: full.alt })
  }
  return traços
}
