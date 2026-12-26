import { describe, expect, it } from 'vitest'
import { llegeix, NOU, NUMEROS, redueix, treu, type Accio, type Joc } from '../src/joc'

const juga = (...accions: Accio[]) => accions.reduce<Joc>(redueix, NOU)
const marca = (numero: number): Accio => ({ tipus: 'marca', numero })
const commuta = (numero: number): Accio => ({ tipus: 'commuta', numero })

describe('partida', () => {
  it('guarda els números per ordre de sortida', () => {
    expect(juga(marca(37), marca(4), marca(90)).sortits).toEqual([37, 4, 90])
  })

  it('escriure un número que ja ha sortit no el treu', () => {
    expect(juga(marca(37), marca(37)).sortits).toEqual([37])
  })

  it('clicar-lo dues vegades sí', () => {
    expect(juga(commuta(37), commuta(4), commuta(37)).sortits).toEqual([4])
  })

  it('no accepta números de fora del tauler', () => {
    expect(juga(marca(0), marca(91), marca(1.5), marca(NaN))).toEqual(NOU)
  })

  it('desfà qualsevol canvi, també començar de nou', () => {
    const joc = juga(marca(1), marca(2), { tipus: 'reinicia' })
    expect(joc.sortits).toEqual([])
    const tornat = redueix(joc, { tipus: 'desfes' })
    expect(tornat.sortits).toEqual([1, 2])
    expect(redueix(tornat, { tipus: 'desfes' }).sortits).toEqual([1])
    expect(redueix(NOU, { tipus: 'desfes' })).toEqual(NOU)
  })
})

describe('treure un número', () => {
  it('treu els 90 sense repetir-ne cap, i llavors para', () => {
    const sortits: number[] = []
    for (let n = treu(sortits); n !== null; n = treu(sortits)) sortits.push(n)
    expect(sortits.toSorted((a, b) => a - b)).toEqual(NUMEROS)
  })

  it('no afavoreix cap número', () => {
    const cops = new Map<number, number>()
    for (let i = 0; i < 90_000; i++) {
      const n = treu([])!
      cops.set(n, (cops.get(n) ?? 0) + 1)
    }
    // Mil de mitjana per número, amb un marge de sis desviacions.
    for (const n of NUMEROS)
      expect(Math.abs((cops.get(n) ?? 0) - 1000), `el ${n}`).toBeLessThan(190)
  })
})

describe('partida desada', () => {
  it('es recupera igual', () => {
    const joc = juga(marca(5), marca(6))
    expect(llegeix(JSON.stringify(joc))).toEqual(joc)
  })

  it('si està malmesa, comença de nou', () => {
    for (const text of [
      null,
      '',
      '{',
      'null',
      '{"sortits":[1,1],"abans":[]}',
      '{"sortits":[99],"abans":[]}',
      '{"sortits":[1]}',
    ])
      expect(llegeix(text), String(text)).toEqual(NOU)
  })
})
