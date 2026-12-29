import { Boto, Camp, Full, Marcat, MenuOpcions, Opcio, Signatura } from '@utils/estil'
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
  const [pregunta, setPregunta] = useState(false)
  const camp = useRef<HTMLInputElement>(null)
  const cartell = useRef<HTMLDialogElement>(null)
  const comprova = useRef<HTMLDialogElement>(null)
  const deixaHo = useRef<HTMLButtonElement>(null)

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
    setPregunta(false)
    setError('')
    fes({ tipus: 'reinicia' })
  }

  function crida(que: string) {
    setCrit(que)
    cartell.current?.showModal()
  }

  return (
    <>
      <main className="sala">
        <header className="cap">
          {(titol || !pantallaPlena) && (
            <h1>
              <input
                className="cap__titol"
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
          <p className="cap__quants">
            {sortits.length} de {TOTAL}
          </p>
        </header>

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
          <p className="ultim" role="status">
            {ultim ? (
              <span key={ultim} className="ultim__numero">
                <span className="amagat">Ha sortit el </span>
                <Marcat>{ultim}</Marcat>
              </span>
            ) : (
              <span className="ultim__buit">A punt?</span>
            )}
          </p>
          <p className="previs">
            {previs.length > 0 && (
              <>
                Abans, <strong>{previs.join(' · ')}</strong>
              </>
            )}
          </p>

          <div className="accions">
            <form onSubmit={marca} noValidate>
              <Camp etiqueta="Quin número ha sortit?" error={error}>
                {(atributs) => (
                  <div className="accions__dos">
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
            <div className="accions__dos">
              <Boto segon onClick={() => crida(petit)}>
                {petit}
              </Boto>
              <Boto segon onClick={() => crida(gros)}>
                {gros}
              </Boto>
            </div>
            <div className="accions__petites">
              <button
                type="button"
                className="ut-enllac"
                disabled={!joc.abans.length}
                onClick={() => fes({ tipus: 'desfes' })}
              >
                Desfés
              </button>
              {joc.despres.length > 0 && (
                <button type="button" className="ut-enllac" onClick={() => fes({ tipus: 'refes' })}>
                  Refés
                </button>
              )}
              <MenuOpcions>
                <Opcio
                  detall={mena === 'quinto' ? 'Es canta línia i bingo' : 'Es canta quinto i plena'}
                  onClick={() => setMena(mena === 'quinto' ? 'bingo' : 'quinto')}
                >
                  {mena === 'quinto' ? 'Canvia a bingo' : 'Canvia a quinto'}
                </Opcio>
                {POT_OMPLIR && (
                  <Opcio
                    onClick={() =>
                      pantallaPlena
                        ? document.exitFullscreen()
                        : document.documentElement.requestFullscreen()
                    }
                  >
                    {pantallaPlena ? 'Surt de la pantalla completa' : 'Pantalla completa'}
                  </Opcio>
                )}
                <hr />
                <Opcio perill disabled={!sortits.length} onClick={() => setPregunta(true)}>
                  Comença de nou
                </Opcio>
              </MenuOpcions>
            </div>
            <div className="accions__petites">
              <button
                type="button"
                className="ut-enllac"
                onClick={() => comprova.current?.showModal()}
              >
                Comprova un cartró
              </button>
              <a className="ut-enllac" href="/cartrons/">
                Fes cartrons
              </a>
            </div>
          </div>
          {!pantallaPlena && (
            <footer>
              <Signatura eina="bingo" />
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

      {pregunta && (
        <Full
          titol="Començar de nou?"
          onTanca={() => setPregunta(false)}
          focus={deixaHo}
          accions={
            <>
              <Boto segon ref={deixaHo} onClick={() => setPregunta(false)}>
                Deixa-ho
              </Boto>
              <Boto perill onClick={comencaDeNou}>
                Comença de nou
              </Boto>
            </>
          }
        >
          <p>
            {sortits.length === 1
              ? "S'esborrarà el número que ha sortit."
              : `S'esborraran els ${sortits.length} números que han sortit.`}
          </p>
        </Full>
      )}
    </>
  )
}
