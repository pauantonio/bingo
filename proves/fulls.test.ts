import { describe, expect, it } from 'vitest'
import { fesCartro, senseBuits } from '../src/cartrons'
import { dibuixaFull, encabeix, midaDelFull, midaDelLogo, type Mesura } from '../src/fulls'
import { codiDe, fullsDe, opcionsNoves, type Encarrec } from '../src/opcions'

const mesura: Mesura = (text) => text.length * 0.6
/** El començament d'un PNG de 300 × 100. */
const LOGO = `data:image/png;base64,${btoa('\x89PNG\r\n\x1a\n\0\0\0\rIHDR\0\0\x01\x2c\0\0\0\x64\0\0')}`

const base: Encarrec = { ...opcionsNoves(), quants: 6, titol: 'Festa de Nadal', logo: LOGO }
const encarrecs: Encarrec[] = [
  ...(['b6h', 'b6', 'b3'] as const).map((bingo) => ({ ...base, full: { ...base.full, bingo } })),
  ...(['q1', 'q2'] as const).flatMap((quinto) =>
    (['dalt', 'desenes', 'junts'] as const).map((numeros) => ({
      ...base,
      joc: 'quinto' as const,
      numeros,
      full: { ...base.full, quinto },
    })),
  ),
]

describe.each(encarrecs)('full de $joc $full $numeros', (encarrec) => {
  const cartrons = fullsDe(encarrec)[0]
  const traços = dibuixaFull(encarrec, cartrons, mesura)
  const textos = traços.flatMap((t) => (t.que === 'text' ? [t.text] : []))

  it('tot queda on arriben les impressores', () => {
    const { ample, alt } = midaDelFull(encarrec)
    // Moltes de tinta no arriben als últims 12,7 mm de les vores curtes, i n'hi ha de làser que
    // necessiten 5 mm a les llargues. En píxels:
    const [costats, caps] = ample > alt ? [48, 19] : [19, 48]
    for (const t of traços) {
      if (t.que === 'tall') {
        if (t.y1 === t.y2) {
          expect(t.y1).toBeGreaterThan(caps)
          expect(t.y1).toBeLessThan(alt - caps)
        }
        continue
      }
      const [dreta, baix] =
        t.que === 'text'
          ? [t.x + mesura(t.text, t.gruix) * t.mida + t.espai * t.text.length, t.y]
          : [t.x + t.ample, t.y + t.alt]
      expect(t.x).toBeGreaterThan(costats)
      expect(t.y).toBeGreaterThan(caps)
      expect(dreta).toBeLessThan(ample - costats)
      expect(baix).toBeLessThan(alt - caps)
    }
  })
  it('un cop tallats, tots els cartrons fan el mateix i ho tenen tot al mateix lloc', () => {
    const { ample, alt } = midaDelFull(encarrec)
    const talls = traços.filter((t) => t.que === 'tall')
    const xs = [0, ...talls.filter((t) => t.x1 === t.x2).map((t) => t.x1), ample]
    // Si hi ha fileres, el primer tall i l'últim separen les tires en blanc de dalt i de baix.
    const horitzontals = talls.filter((t) => t.y1 === t.y2).map((t) => t.y1)
    const ys = horitzontals.length ? horitzontals : [0, alt]
    const trossos = xs
      .slice(1)
      .flatMap((x2, c) => ys.slice(1).map((y2, f) => ({ x1: xs[c], y1: ys[f], x2, y2 })))
    expect(trossos).toHaveLength(cartrons.length)

    const [primer, ...altres] = trossos.map(({ x1, y1, x2, y2 }) => {
      const rects = traços.filter(
        (t) => t.que === 'rect' && t.x > x1 && t.x < x2 && t.y > y1 && t.y < y2,
      ) as Extract<(typeof traços)[number], { que: 'rect' }>[]
      const esquerra = Math.min(...rects.map((t) => t.x)) - x1
      const dalt = Math.min(...rects.map((t) => t.y)) - y1
      const dreta = x2 - Math.max(...rects.map((t) => t.x + t.ample))
      const baix = y2 - Math.max(...rects.map((t) => t.y + t.alt))
      return { ample: x2 - x1, alt: y2 - y1, esquerra, dalt, dreta, baix }
    })
    for (const altre of altres) {
      for (const [que, mida] of Object.entries(primer)) {
        expect(altre[que as keyof typeof primer], que).toBeCloseTo(mida, 6)
      }
    }
  })
  it('hi ha tots els números, el cartró i la sèrie', () => {
    const esperats = cartrons.flatMap((n) => {
      const { caps, caixes } = fesCartro(codiDe(encarrec), n)
      return [n, codiDe(encarrec), ...caps.flat(), ...senseBuits(caixes.flat(2))].map(String)
    })
    const escrits = textos.filter((t) => /^(\d+|X|[BQX]\w{3})$/.test(t))
    expect(escrits.toSorted()).toEqual(esperats.toSorted())
  })
})

describe('capçalera', () => {
  const amplada = (text: string) => text.length * 0.6

  it('un títol llarg s’encongeix i, si no n’hi ha prou, va en dues línies', () => {
    expect(encabeix('Bingo', 30, 200, 0.5, amplada)).toEqual({ mida: 30, linies: ['Bingo'] })
    expect(encabeix('Bingo de Nadal', 30, 200, 0.5, amplada).mida).toBeCloseTo(23.8, 1)
    const llarg = encabeix('Gran bingo solidari de la Marató', 30, 200, 0.5, amplada)
    expect(llarg.linies).toEqual(['Gran bingo solidari', 'de la Marató'])
  })
  it('sap quant fa el logotip', () => {
    expect(midaDelLogo(LOGO)).toEqual({ ample: 300, alt: 100 })
    expect(midaDelLogo('data:image/png;base64,?')).toBeNull()
  })
})
