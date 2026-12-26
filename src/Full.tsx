import type { CSSProperties } from 'react'
import { fesCartro, senseBuits } from './cartrons'
import { codiDe, paperDe, type Encarrec } from './opcions'
import './full.scss'

/** Les majúscules són més amples: amb això el títol s'encongeix quan toca. */
const llargada = (text: string) =>
  [...text].reduce((total, lletra) => total + (lletra === lletra.toLowerCase() ? 1 : 1.4), 0)

/** Un A4. Les mides surten de `--u`, que és un píxel quan el full es veu a mida real. */
export function Full({ encarrec, cartrons }: { encarrec: Encarrec; cartrons: number[] }) {
  const { joc, numeros, color, logo } = encarrec
  const { mida, horitzontal } = paperDe(encarrec)
  const codi = codiDe(encarrec)
  const titol = encarrec.titol.trim() || (joc === 'bingo' ? 'Bingo' : 'Quinto')
  const peu = encarrec.peu[joc].trim()
  const junts = joc === 'quinto' && numeros === 'junts'
  const classes = [
    'full',
    `full--${mida}`,
    horitzontal && 'full--horitzontal',
    joc === 'quinto' && `full--${numeros}`,
  ]

  return (
    <div className={classes.filter(Boolean).join(' ')} data-retolador={color}>
      {cartrons.map((numero) => {
        const { caps, caixes } = fesCartro(codi, numero)
        return (
          <article className="peca" key={numero}>
            <header className="peca__cap">
              {logo && <img className="peca__logo" src={logo} alt="" />}
              <div className="peca__text">
                <p
                  className="peca__titol"
                  style={{ '--lletres': Math.max(llargada(titol), 6) } as CSSProperties}
                >
                  {titol}
                </p>
                {peu && <p className="peca__peu">{peu}</p>}
              </div>
              <p className="peca__numero">
                Cartró <strong>{numero}</strong> {codi}
              </p>
            </header>
            <div className="peca__caixes">
              {caps.map((meitat, i) => (
                <div className="desenes" key={i}>
                  {meitat.map((cap) => (
                    <b key={cap}>{cap}</b>
                  ))}
                </div>
              ))}
              {caixes.map((caixa, i) => (
                <div className="caixa" key={i}>
                  {caixa
                    .flatMap((filera) => (junts ? senseBuits(filera) : filera))
                    .map((n, j) => (n ? <b key={j}>{n}</b> : <i key={j} />))}
                </div>
              ))}
            </div>
          </article>
        )
      })}
    </div>
  )
}
