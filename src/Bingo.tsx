import { Boto, Camp, Marcat, Signatura } from '@utils/estil'
import { useEffect, useReducer, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { desa, llegeixDesat } from './desat'
import { esValid, llegeix, NOU, NUMEROS, redueix, TOTAL } from './joc'

const POT_OMPLIR = document.fullscreenEnabled
const TE_TECLAT = matchMedia('(pointer: fine)').matches

export function Bingo() {
  const [joc, fes] = useReducer(redueix, NOU, () => llegeix(llegeixDesat('bingo')))
  const [titol, setTitol] = useState(() => llegeixDesat('bingo-titol') ?? '')
  const [escrit, setEscrit] = useState('')
  const [error, setError] = useState('')
  const [crit, setCrit] = useState<'Línia!' | 'Bingo!'>('Línia!')
  const [pantallaPlena, setPantallaPlena] = useState(false)
  const camp = useRef<HTMLInputElement>(null)
  const cartell = useRef<HTMLDialogElement>(null)
  const pregunta = useRef<HTMLDialogElement>(null)

  const { sortits } = joc
  const ultim = sortits.at(-1)
  const previs = sortits.slice(-6, -1).reverse()

  useEffect(() => desa('bingo', JSON.stringify(joc)), [joc])
  useEffect(() => desa('bingo-titol', titol), [titol])

  useEffect(() => {
    const mira = () => setPantallaPlena(Boolean(document.fullscreenElement))
    // Es pot escriure el número sense clicar abans al camp.
    const tecla = (e: KeyboardEvent) => {
      const escrivint = e.target instanceof HTMLInputElement
      const tapat = document.querySelector('dialog[open]')
      if (/^\d$/.test(e.key) && !escrivint && !tapat) camp.current?.focus()
    }
    document.addEventListener('fullscreenchange', mira)
    document.addEventListener('keydown', tecla)
    return () => {
      document.removeEventListener('fullscreenchange', mira)
      document.removeEventListener('keydown', tecla)
    }
  }, [])

  function marca(esdeveniment: FormEvent) {
    esdeveniment.preventDefault()
    if (!escrit) return
    const numero = Number(escrit)
    setEscrit('')
    if (!esValid(numero)) return setError(`Del 1 al ${TOTAL}.`)
    if (sortits.includes(numero)) return setError(`El ${numero} ja ha sortit.`)
    setError('')
    fes({ tipus: 'marca', numero })
  }

  function comencaDeNou() {
    pregunta.current?.close()
    setError('')
    fes({ tipus: 'reinicia' })
    if (TE_TECLAT) camp.current?.focus()
  }

  function crida(que: typeof crit) {
    setCrit(que)
    cartell.current?.showModal()
  }

  return (
    <>
      <main className="sala">
        {(titol || !pantallaPlena) && (
          <h1 className="titol">
            <input
              className="ut-nom"
              style={{ '--lletres': Math.max(titol.length, 14) } as CSSProperties}
              value={titol}
              onChange={(e) => setTitol(e.target.value)}
              placeholder="Posa-hi un títol"
              aria-label="Títol del bingo"
              maxLength={40}
              spellCheck={false}
              autoComplete="off"
            />
          </h1>
        )}

        <ol className="tauler" aria-label="Tauler">
          {NUMEROS.map((n) => (
            <li key={n}>
              <button
                type="button"
                className={n === ultim ? 'bola bola--ultima' : 'bola'}
                aria-pressed={sortits.includes(n)}
                onClick={() => {
                  setError('')
                  fes({ tipus: 'commuta', numero: n })
                }}
              >
                {n}
              </button>
            </li>
          ))}
        </ol>

        <section className="taula" aria-label="Partida">
          <div className="ultim">
            <p className="ut-nom ultim__numero" role="status">
              {ultim ? (
                <span key={ultim}>
                  <span className="amagat">Ha sortit el </span>
                  <Marcat>{ultim}</Marcat>
                </span>
              ) : (
                <span className="ultim__buit">A punt?</span>
              )}
            </p>
          </div>
          <p className="resum">
            <span className="resum__previs">
              {previs.length > 0 && (
                <>
                  Abans: <strong>{previs.join(' · ')}</strong>
                </>
              )}
            </span>
            <span>
              {sortits.length} de {TOTAL}
            </span>
          </p>

          <div className="accions">
            <form onSubmit={marca} noValidate>
              <Camp etiqueta="Quin número ha sortit?" error={error}>
                {(atributs) => (
                  <div className="marca">
                    <input
                      {...atributs}
                      ref={camp}
                      value={escrit}
                      onChange={(e) => {
                        setEscrit(e.target.value.replace(/\D/g, '').slice(0, 2))
                        setError('')
                      }}
                      inputMode="numeric"
                      autoComplete="off"
                      autoFocus={TE_TECLAT}
                    />
                    <Boto type="submit">Marca</Boto>
                  </div>
                )}
              </Camp>
            </form>
            <div className="crits">
              <Boto segon onClick={() => crida('Línia!')}>
                Línia
              </Boto>
              <Boto segon onClick={() => crida('Bingo!')}>
                Bingo
              </Boto>
            </div>
            <div className="petits">
              <button
                type="button"
                disabled={!joc.abans.length}
                onClick={() => fes({ tipus: 'desfes' })}
              >
                Desfés
              </button>
              {joc.despres.length > 0 && (
                <button type="button" onClick={() => fes({ tipus: 'refes' })}>
                  Refés
                </button>
              )}
            </div>
            <div className="petits">
              <button
                type="button"
                disabled={!sortits.length}
                onClick={() => pregunta.current?.showModal()}
              >
                Comença de nou
              </button>
              {POT_OMPLIR && (
                <button
                  type="button"
                  onClick={() =>
                    pantallaPlena
                      ? document.exitFullscreen()
                      : document.documentElement.requestFullscreen()
                  }
                >
                  {pantallaPlena ? 'Surt de la pantalla completa' : 'Pantalla completa'}
                </button>
              )}
            </div>
          </div>
          {!pantallaPlena && (
            <footer>
              <Signatura eina="bingo" retolador="lila" />
            </footer>
          )}
        </section>
      </main>

      <dialog
        ref={cartell}
        className={crit === 'Bingo!' ? 'cartell cartell--bingo' : 'cartell'}
        aria-label={crit}
        onClick={() => cartell.current?.close()}
      >
        <p className="ut-nom cartell__crit">{crit}</p>
        <Boto>Torna al tauler</Boto>
      </dialog>

      <dialog ref={pregunta} className="pregunta" aria-labelledby="pregunta">
        <h2 id="pregunta" className="ut-nom">
          Comencem de nou?
        </h2>
        <p>
          {sortits.length === 1
            ? "S'esborrarà el número que ha sortit."
            : `S'esborraran els ${sortits.length} números que han sortit.`}
        </p>
        <div className="pregunta__botons">
          <Boto segon onClick={() => pregunta.current?.close()}>
            No, continua
          </Boto>
          <Boto onClick={comencaDeNou}>Sí, de nou</Boto>
        </div>
      </dialog>
    </>
  )
}
