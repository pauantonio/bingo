import { describe, expect, it } from 'vitest'
import { ambCodi, codiDe, fullsDe, llegeixOpcions, opcionsNoves, paperDe } from '../src/opcions'

describe('opcions desades', () => {
  const opcions = { ...opcionsNoves(), joc: 'quinto' as const, quants: 12, desde: 61, clau: '???' }

  it('es recuperen, menys la sèrie i el primer número', () => {
    const { clau, ...iguals } = { ...opcions, desde: 1 }
    const recuperades = llegeixOpcions(JSON.stringify(opcions))
    expect(recuperades).toMatchObject(iguals)
    expect(recuperades.clau).not.toBe(clau)
  })
  it('el que no té sentit es queda com de bon principi', () => {
    const { clau, ...noves } = opcionsNoves()
    const estranyes = { joc: 'parxís', quants: 1e9, desde: -1, full: { bingo: 'b9' }, clau: '???' }
    for (const text of [null, '', '{', 'null', '[]', '3', JSON.stringify(estranyes)]) {
      expect(llegeixOpcions(text)).toMatchObject(noves)
    }
    expect(clau).toHaveLength(3)
  })
})

describe('codi i opcions', () => {
  const opcions = { ...opcionsNoves(), clau: '7P4' }

  it('de bon principi, bingo; i el quinto, amb la desena a dalt', () => {
    expect(codiDe(opcions)).toBe('B7P4')
    expect(codiDe({ ...opcions, joc: 'quinto' })).toBe('X7P4')
  })
  it('posar un codi tria el joc que toca', () => {
    for (const codi of ['BAAA', 'QAAA', 'XAAA']) {
      expect(codiDe(ambCodi(opcions, codi))).toBe(codi)
    }
    expect(ambCodi({ ...opcions, numeros: 'junts' }, 'QAAA').numeros).toBe('junts')
  })
})

describe('fulls', () => {
  const opcions = opcionsNoves()

  it('de bon principi, sis bingos o un quinto en horitzontal', () => {
    expect(paperDe(opcions)).toEqual({ mida: 'b6h', per: 6, horitzontal: true })
    expect(paperDe({ ...opcions, joc: 'quinto' })).toEqual({
      mida: 'q1',
      per: 1,
      horitzontal: true,
    })
  })
  it('hi surten tots els cartrons, i el darrer full pot quedar a mitges', () => {
    expect(fullsDe({ ...opcions, quants: 8, desde: 61 })).toEqual([
      [61, 62, 63, 64, 65, 66],
      [67, 68],
    ])
  })
})
