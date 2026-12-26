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
      '0 10 20 32 0 0 61 71 0 / 4 0 0 34 42 51 65 0 0 / 0 18 0 0 46 0 68 75 88',
      '1 0 0 36 44 52 0 74 0 / 3 14 0 37 0 0 62 0 80 / 0 0 26 0 0 53 69 78 86',
      '0 10 0 0 44 53 0 75 82 / 0 11 0 38 0 0 61 76 83 / 3 17 26 0 0 0 63 0 88',
      '1 0 23 0 42 0 66 0 86 / 0 14 27 33 46 0 0 72 0 / 4 0 0 36 48 50 0 0 87',
    ])
  })
  it('quinto per desenes', () => {
    expect(escrit(fesCartro('Q7P4', 24))).toEqual([
      '0 14 0 0 40 53 60 0 81 / 1 0 23 0 0 57 61 0 83 / 0 0 28 38 0 0 68 77 87',
      '4 0 0 32 44 58 0 0 85 / 0 12 20 0 48 0 66 0 86 / 7 19 22 34 0 0 0 73 0',
      '0 11 21 0 42 50 0 0 90 / 3 15 0 39 47 0 63 0 0 / 8 0 27 0 0 54 69 70 0',
      '5 0 29 0 41 0 0 74 84 / 9 0 0 35 0 52 64 0 89 / 0 16 0 37 46 0 65 78 0',
      '0 0 24 31 0 56 67 71 0 / 2 10 0 36 0 0 0 72 80 / 0 0 26 0 43 59 0 75 82',
      '0 13 0 30 0 51 62 76 0 / 0 17 0 0 45 55 0 79 88 / 6 18 25 33 49 0 0 0 0',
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
