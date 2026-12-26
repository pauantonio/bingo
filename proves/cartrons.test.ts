import { describe, expect, it } from 'vitest'
import {
  clauNova,
  comprova,
  esClau,
  esCodi,
  fesCartro,
  senseBuits,
  type Cartro,
} from '../src/cartrons'

const NUMEROS = Array.from({ length: 90 }, (_, i) => i + 1)
const primers = (quants: number) => Array.from({ length: quants }, (_, i) => i + 1)
const numeros = ({ caixes }: Cartro) => caixes.flat(2).filter((n) => n > 0)
const ordenats = (llista: number[]) => llista.toSorted((a, b) => a - b)

describe('cartrons ja impresos', () => {
  // Si alguna d'aquestes falla, els cartrons que la gent té a casa ja no es poden comprovar.
  // No s'han de canviar els números d'aquí: cal desfer el canvi del generador.
  const escrit = ({ caixes }: Cartro) => caixes.map((c) => c.map((f) => f.join(' ')).join(' / '))

  it('bingo', () => {
    expect([1, 6, 7, 60].flatMap((n) => escrit(fesCartro('B7P4', n)))).toEqual([
      '2 13 0 32 0 0 60 70 0 / 0 17 27 0 41 0 0 79 83 / 8 0 29 36 0 55 0 0 84',
      '7 12 0 31 45 0 0 72 0 / 0 14 20 0 48 0 64 76 0 / 0 0 22 37 0 52 67 0 88',
      '6 0 0 32 40 0 66 0 84 / 0 16 28 0 0 52 0 75 89 / 8 17 0 33 0 55 0 78 0',
      '0 16 0 34 42 0 64 0 86 / 0 19 27 0 44 50 0 78 0 / 3 0 29 37 0 53 0 0 88',
    ])
  })
  it('quinto per desenes', () => {
    expect(escrit(fesCartro('Q7P4', 24))).toEqual([
      '0 15 0 32 0 50 0 71 83 / 0 19 23 0 43 57 0 79 0 / 2 0 29 36 0 0 68 0 90',
      '4 0 25 35 0 0 62 0 86 / 0 0 28 0 45 54 0 74 89 / 9 14 0 39 46 0 63 0 0',
      '7 0 0 37 0 52 0 70 84 / 0 10 20 0 44 0 65 73 0 / 0 17 21 0 49 53 0 0 85',
      '5 0 0 31 0 58 61 0 82 / 0 11 26 0 41 0 66 72 0 / 0 16 0 34 47 0 0 78 88',
      '1 13 0 0 40 0 60 76 0 / 0 18 0 30 0 56 67 0 87 / 6 0 24 33 0 59 0 77 0',
      '0 0 22 38 0 51 64 0 80 / 3 12 0 0 42 55 0 75 0 / 8 0 27 0 48 0 69 0 81',
    ])
  })
  it('quinto amb la desena a dalt', () => {
    const { caps, caixes } = fesCartro('X7P4', 40)
    expect(caps).toEqual([
      [4, 8, 0, 5, 'X'],
      [2, 7, 1, 6, 3],
    ])
    expect(caixes.map((c) => c[0])).toEqual([
      [49, 87, 6, 51, 30],
      [28, 75, 11, 62, 39],
      [43, 86, 9, 54, 20],
      [23, 78, 19, 65, 32],
      [48, 85, 5, 56, 50],
      [29, 79, 16, 66, 34],
    ])
  })
})

describe('bingo', () => {
  const cartrons = primers(1200).map((n) => fesCartro('BAAA', n))

  it('té tres fileres de cinc números, cadascun a la columna de la seva desena', () => {
    for (const { caixes } of cartrons) {
      expect(caixes).toHaveLength(1)
      expect(caixes[0].map((f) => senseBuits(f).length)).toEqual([5, 5, 5])
      for (let c = 0; c < 9; c++) {
        const columna = senseBuits(caixes[0].map((f) => f[c]))
        expect(columna.length).toBeGreaterThan(0)
        expect(columna).toEqual(ordenats(columna))
        expect(columna.every((n) => Math.min(Math.floor(n / 10), 8) === c)).toBe(true)
      }
    }
  })
  it('té un o dos números a cada columna', () => {
    for (const { caixes } of cartrons) {
      const quants = primers(9).map((c) => senseBuits(caixes[0].map((f) => f[c - 1])).length)
      expect(quants.toSorted().join('')).toBe('111222222')
    }
  })
  it('no té mai més de dos buits ni de dos números seguits', () => {
    const quintos = primers(200).map((n) => fesCartro('QAAA', n))
    for (const filera of [...cartrons, ...quintos].flatMap((c) => c.caixes.flat())) {
      expect(filera.map((n) => (n ? 'x' : '.')).join('')).not.toMatch(/xxx|\.\.\./)
    }
  })
  it('cada sis cartrons es reparteixen els 90 números', () => {
    for (let i = 0; i < cartrons.length; i += 6) {
      expect(ordenats(cartrons.slice(i, i + 6).flatMap(numeros))).toEqual(NUMEROS)
    }
  })
  it("no se'n repeteix cap", () => {
    expect(new Set(cartrons.map((c) => ordenats(numeros(c)).join())).size).toBe(cartrons.length)
  })
})

describe('quinto', () => {
  it.each(['QAAA', 'XAAA'])(
    '%s té els 90 números en sis caixes de tres fileres de cinc',
    (codi) => {
      for (const n of primers(300)) {
        const cartro = fesCartro(codi, n)
        expect(ordenats(numeros(cartro))).toEqual(NUMEROS)
        expect(cartro.caixes.map((c) => c.map((f) => senseBuits(f).length))).toEqual(
          Array(6).fill([5, 5, 5]),
        )
      }
    },
  )
  it('amb la desena a dalt, cada número és a la seva columna i la X és dels que acaben en 0', () => {
    for (const n of primers(300)) {
      const { caps, caixes } = fesCartro('XAAA', n)
      caixes.forEach((caixa, k) =>
        caixa.forEach((filera) =>
          expect(filera.map((x) => (x % 10 ? Math.floor(x / 10) : 'X'))).toEqual(caps[k % 2]),
        ),
      )
    }
  })
  it("l'ordre de les columnes canvia d'un cartró a l'altre", () => {
    const ordres = primers(50).map((n) => fesCartro('XAAA', n).caps.flat().join(''))
    expect(new Set(ordres).size).toBeGreaterThan(45)
  })
})

describe('codi', () => {
  it('comença per la lletra del tipus i no té lletres que es confonguin', () => {
    expect(['B7P4', 'Q7P4', 'X7P4'].every(esCodi)).toBe(true)
    expect(['K7P4', 'B7P', 'B7P44', 'BO00', 'b7p4', '', null].some(esCodi)).toBe(false)
  })
  it('les claus noves sempre serveixen', () => {
    expect(Array.from({ length: 500 }, clauNova).every(esClau)).toBe(true)
  })
  it('un altre codi dona uns altres cartrons', () => {
    expect(fesCartro('XAAA', 1)).not.toEqual(fesCartro('XAAB', 1))
  })
})

describe('comprovar', () => {
  const quinto = fesCartro('X7P4', 40)
  const [primera, segona] = quinto.caixes[0]

  it('diu què falta a la filera que en té més', () => {
    expect(comprova(quinto, primera.slice(0, 3))).toEqual({
      premi: null,
      falten: primera.slice(3),
    })
    expect(comprova(quinto, [])).toMatchObject({ premi: null, falten: { length: 5 } })
  })
  it('una filera sencera, amb el número que la completa', () => {
    expect(comprova(quinto, primera)).toEqual({
      premi: 'filera',
      caixa: 0,
      filera: 0,
      numero: primera[4],
      despres: 0,
      falten: quinto.caixes[0].slice(1).flat(),
    })
    const altres = quinto.caixes[5][2].slice(0, 2)
    expect(comprova(quinto, [...primera, ...altres])).toMatchObject({
      numero: primera[4],
      despres: 2,
    })
  })
  it("si té dues fileres, compta la que s'ha completat més tard", () => {
    expect(comprova(quinto, [...segona, ...primera])).toMatchObject({ filera: 0 })
    expect(comprova(quinto, [...primera, ...segona])).toMatchObject({ filera: 1 })
  })
  it('la caixa sencera passa davant de la filera', () => {
    const caixa = quinto.caixes[2].flat()
    expect(comprova(quinto, [...caixa, ...primera])).toEqual({
      premi: 'caixa',
      caixa: 2,
      filera: 0,
      numero: caixa.at(-1),
      despres: 5,
      falten: [],
    })
  })
  it('els buits del bingo no compten', () => {
    const bingo = fesCartro('B7P4', 1)
    expect(comprova(bingo, senseBuits(bingo.caixes[0][1]))).toMatchObject({
      premi: 'filera',
      filera: 1,
    })
    expect(comprova(bingo, numeros(bingo))).toMatchObject({ premi: 'caixa' })
  })
})
