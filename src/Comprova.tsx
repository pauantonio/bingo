import { Boto, Camp, Marcat } from '@utils/estil'
import { useState, type CSSProperties, type FormEvent, type RefObject } from 'react'
import { comprova, esCodi, fesCartro, senseBuits, tipusDe, type Resultat } from './cartrons'
import { codiDesat, desaCodi, type Mena } from './desat'
import './comprova.scss'

interface Props {
  ref: RefObject<HTMLDialogElement | null>
  sortits: number[]
  mena: Mena
}

/** «el 4», «el 4 i el 58», «el 4, el 58 i el 90» */
const llista = (numeros: number[]) =>
  numeros
    .map((n) => `el ${n}`)
    .join(', ')
    .replace(/, (?=[^,]*$)/, ' i ')

/** El que s'explica sota del resultat. */
function explica(resultat: Resultat, quinto: boolean) {
  const { premi, falten } = resultat
  if (!premi) {
    const verb = falten.length === 1 ? 'falta' : 'falten'
    return [`A la filera que en té més li ${verb} ${llista(falten)}.`]
  }
  const { caixa, filera, numero, despres } = resultat
  const on = [quinto && `caixa ${caixa + 1}`, premi === 'filera' && `filera ${filera + 1}`]
    .filter(Boolean)
    .join(', ')
  const quan =
    despres === 0
      ? ", l'últim que ha sortit"
      : despres === 1
        ? ", i després n'ha sortit un altre"
        : `, i després n'han sortit ${despres} més`
  const frases = [
    on && `${on[0].toUpperCase()}${on.slice(1)}.`,
    `${premi === 'filera' ? "L'ha completada" : "L'ha completat"} el ${numero}${quan}.`,
  ]
  const queda = falten.length === 1 ? 'li falta un número' : `li falten ${falten.length} números`
  return [
    frases.filter(Boolean).join(' '),
    ...(premi === 'filera' ? [`Per ${quinto ? 'a la plena' : 'al bingo'} ${queda}.`] : []),
  ]
}

/** S'escriu el número d'un cartró i diu si té premi: el cartró surt del codi, no de cap llista. */
export function Comprova({ ref, sortits, mena }: Props) {
  const [numero, setNumero] = useState('')
  /** El codi tal com s'escriu. Mentre no s'hi toca, és el dels últims cartrons del joc. */
  const [codiEscrit, setCodiEscrit] = useState<string | null>(null)
  const [error, setError] = useState<'numero' | 'codi' | null>(null)
  /** El cartró que es veu. Si es canvia el número, s'amaga fins que es torna a comprovar. */
  const [mirat, setMirat] = useState<{ numero: number; codi: string } | null>(null)

  const codi = codiEscrit ?? codiDesat(mena)
  const cartro = mirat && fesCartro(mirat.codi, mirat.numero)
  const resultat = cartro && comprova(cartro, sortits)
  // El cartró mana: es pot comprovar un quinto encara que el tauler estigui en bingo.
  const quinto = mirat !== null && tipusDe(mirat.codi) !== 'B'
  const premis = quinto
    ? { filera: 'Quinto!', caixa: 'Plena!' }
    : { filera: 'Línia!', caixa: 'Bingo!' }

  const dit = resultat?.premi ? premis[resultat.premi] : 'Encara no'

  function envia(esdeveniment: FormEvent) {
    esdeveniment.preventDefault()
    if (!Number(numero)) return setError('numero')
    if (!esCodi(codi)) return setError('codi')
    setError(null)
    desaCodi(codi)
    setCodiEscrit(codi)
    setMirat({ numero: Number(numero), codi })
  }

  function canvia() {
    setError(null)
    setMirat(null)
  }

  function buida() {
    canvia()
    setNumero('')
    setCodiEscrit(null)
  }

  return (
    <dialog ref={ref} className="comprova" aria-label="Comprova un cartró" onClose={buida}>
      <div className="comprova__qui">
        <form onSubmit={envia} noValidate>
          <p className="ut-camp__ajuda">El número i el codi són a dalt a la dreta del cartró.</p>
          <div className="comprova__camps">
            <Camp etiqueta="Cartró" error={error === 'numero' ? 'Falta el número.' : ''}>
              {(atributs) => (
                <input
                  {...atributs}
                  value={numero}
                  onChange={(e) => {
                    canvia()
                    setNumero(e.target.value.replace(/\D/g, '').slice(0, 5))
                  }}
                  inputMode="numeric"
                  autoComplete="off"
                />
              )}
            </Camp>
            <Camp etiqueta="Codi" error={error === 'codi' ? 'Aquest codi no és bo.' : ''}>
              {(atributs) => (
                <input
                  {...atributs}
                  value={codi}
                  onChange={(e) => {
                    canvia()
                    setCodiEscrit(e.target.value.toUpperCase().trim().slice(0, 4))
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              )}
            </Camp>
          </div>
          <Boto type="submit">Comprova</Boto>
        </form>
        <div className="comprova__resultat" role="status">
          {resultat && (
            <>
              <p
                className="ut-nom comprova__premi"
                style={{ '--lletres': dit.length } as CSSProperties}
              >
                {resultat.premi ? <Marcat>{dit}</Marcat> : dit}
              </p>
              {explica(resultat, quinto).map((frase) => (
                <p key={frase}>{frase}</p>
              ))}
            </>
          )}
        </div>
        <Boto segon onClick={() => ref.current?.close()}>
          Torna al tauler
        </Boto>
      </div>

      {mirat && cartro && (
        <div className="comprova__cartro" data-tipus={tipusDe(mirat.codi)}>
          {cartro.caps.map((meitat, i) => (
            <div className="comprova__desenes" key={i}>
              {meitat.map((cap) => (
                <span key={cap}>{cap}</span>
              ))}
            </div>
          ))}
          {cartro.caixes.map((caixa, i) => (
            <div className="comprova__caixa" key={i}>
              {caixa.flatMap((filera, f) => {
                const sencera = senseBuits(filera).every((n) => sortits.includes(n))
                return filera.map((n, c) => {
                  const classe = sencera ? 'es-premi' : sortits.includes(n) ? 'es-sortit' : ''
                  return (
                    <span key={`${f}-${c}`} className={n ? classe : ''}>
                      {n || ''}
                    </span>
                  )
                })
              })}
            </div>
          ))}
        </div>
      )}
    </dialog>
  )
}
