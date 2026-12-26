import { describe, expect, it } from 'vitest'
import { llegeix, NOU, redueix, type Accio, type Joc } from '../src/joc'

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

describe('refer', () => {
  const desfes: Accio = { tipus: 'desfes' }
  const refes: Accio = { tipus: 'refes' }

  it("torna el que s'ha desfet, pas a pas i per ordre", () => {
    const joc = juga(marca(1), marca(2), marca(3), desfes, desfes)
    expect(joc.sortits).toEqual([1])
    expect(redueix(joc, refes).sortits).toEqual([1, 2])
    expect([refes, refes, refes].reduce<Joc>(redueix, joc)).toEqual(
      juga(marca(1), marca(2), marca(3)),
    )
  })

  it('marcar un número nou fa que ja no es pugui', () => {
    const joc = juga(marca(1), marca(2), desfes, marca(9))
    expect(redueix(joc, refes)).toBe(joc)
    expect(joc.sortits).toEqual([1, 9])
  })
})

describe('partida desada', () => {
  it('es recupera igual', () => {
    const joc = juga(marca(5), marca(6), { tipus: 'desfes' })
    expect(llegeix(JSON.stringify(joc))).toEqual(joc)
  })

  it('llegeix les que es van desar abans que es pogués refer', () => {
    expect(llegeix('{"sortits":[5],"abans":[[]]}')).toEqual(juga(marca(5)))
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
      '{"sortits":[1],"abans":[],"despres":[[99]]}',
    ])
      expect(llegeix(text), String(text)).toEqual(NOU)
  })
})
