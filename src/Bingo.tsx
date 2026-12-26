import { Boto, Camp, Marcat, Signatura } from '@utils/estil'
import { useEffect, useReducer, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Comprova } from './Comprova'
import { codiDesat, desa, llegeixDesat, type Mena } from './desat'
import { esValid, llegeix, NOU, NUMEROS, redueix, TOTAL } from './joc'

const POT_OMPLIR = document.fullscreenEnabled
const TE_TECLAT = matchMedia('(pointer: fine)').matches

const titolDesat = () => llegeixDesat('bingo-titol') ?? ''
const menaDesada = (): Mena => (llegeixDesat('bingo-mena') === 'quinto' ? 'quinto' : 'bingo')

export function Bingo() {
  const [joc, fes] = useReducer(redueix, NOU, () => llegeix(llegeixDesat('bingo')))
  const [titol, setTitol] = useState(titolDesat)
  /** A què es juga: només ho canvia qui porta la partida. */
  const [mena, setMena] = useState(menaDesada)
  const [escrit, setEscrit] = useState('')
  const [error, setError] = useState('')
  const [crit, setCrit] = useState('')
  const [pantallaPlena, setPantallaPlena] = useState(false)
  const camp = useRef<HTMLInputElement>(null)
  const cartell = useRef<HTMLDialogElement>(null)
  const pregunta = useRef<HTMLDialogElement>(null)
  const comprova = useRef<HTMLDialogElement>(null)

  const { sortits } = joc
  const ultim = sortits.at(-1)
  const previs = sortits.slice(-6, -1).reverse()
  const [petit, gros] = mena === 'quinto' ? ['Quinto', 'Plena'] : ['Línia', 'Bingo']

  useEffect(() => desa('bingo', JSON.stringify(joc)), [joc])
  useEffect(() => desa('bingo-titol', titol), [titol])
  useEffect(() => desa('bingo-mena', mena), [mena])

  useEffect(() => {
    const mira = () => setPantallaPlena(Boolean(document.fullscreenElement))
    // Es pot escriure el número sense clicar abans al camp.
    const tecla = (e: KeyboardEvent) => {
      const escrivint = e.target instanceof HTMLInputElement
      const tapat = document.querySelector('dialog[open]')
      if (/^\d$/.test(e.key) && !escrivint && !tapat) camp.current?.focus()
    }
    // En tornar de fer cartrons, encara que sigui en una altra pestanya.
    const rellegeix = () => setTitol(titolDesat())
    document.addEventListener('fullscreenchange', mira)
    document.addEventListener('keydown', tecla)
    window.addEventListener('storage', rellegeix)
    window.addEventListener('pageshow', rellegeix)
    return () => {
      document.removeEventListener('fullscreenchange', mira)
      document.removeEventListener('keydown', tecla)
      window.removeEventListener('storage', rellegeix)
      window.removeEventListener('pageshow', rellegeix)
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

  function crida(que: string) {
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
              <Boto segon onClick={() => crida(petit)}>
                {petit}
              </Boto>
              <Boto segon onClick={() => crida(gros)}>
                {gros}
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
              <button type="button" onClick={() => setMena(mena === 'quinto' ? 'bingo' : 'quinto')}>
                {mena === 'quinto' ? 'Canvia a bingo' : 'Canvia a quinto'}
              </button>
            </div>
            <div className="petits">
              <button type="button" onClick={() => comprova.current?.showModal()}>
                Comprova un cartró
              </button>
              <a href="/cartrons/">Fes cartrons</a>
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
        className={crit === gros ? 'cartell cartell--bingo' : 'cartell'}
        style={{ '--lletres': Math.max(crit.length, 5) + 1 } as CSSProperties}
        aria-label={`${crit}!`}
        onClick={() => cartell.current?.close()}
      >
        <p className="ut-nom cartell__crit">{crit}!</p>
        <div className="cartell__botons">
          <Boto>Torna al tauler</Boto>
          {codiDesat(mena) && (
            <Boto segon onClick={() => comprova.current?.showModal()}>
              Comprova el cartró
            </Boto>
          )}
        </div>
      </dialog>

      <Comprova ref={comprova} sortits={sortits} mena={mena} />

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
