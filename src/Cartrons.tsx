import { Boto, Camp, Signatura } from '@utils/estil'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { clauNova, esCodi } from './cartrons'
import { desa, desaCodi, llegeixDesat } from './desat'
import { Full } from './Full'
import { llegeixLogotip } from './logotip'
import {
  ambCodi,
  codiDe,
  COLORS,
  fullsDe,
  llegeixOpcions,
  MAXIM,
  MAXIM_NUMERO,
  paperDe,
  type Encarrec,
} from './opcions'

const encarrecDesat = (): Encarrec => ({
  ...llegeixOpcions(llegeixDesat('cartrons')),
  titol: llegeixDesat('bingo-titol') ?? '',
  logo: llegeixDesat('cartrons-logo') ?? '',
})

const DRET = 'M6 2H28V32H6Z'
const AJAGUT = 'M2 6H32V28H2Z'
const fileres = (ys: number[], columnes: number[][]) =>
  ys.flatMap((y, i) => columnes[i % columnes.length].map((x) => `M${2 + x * 6.5} ${y}h4`)).join('')

const FULLS_BINGO = [
  {
    valor: 'b6h',
    nom: '6 en horitzontal',
    dibuix: `${AJAGUT}M17 6V28M2 13.3H32M2 20.7H32`,
  },
  { valor: 'b6', nom: '6 en vertical', dibuix: `${DRET}M6 7H28M6 12H28M6 17H28M6 22H28M6 27H28` },
  { valor: 'b3', nom: '3 de grossos', dibuix: `${DRET}M6 12H28M6 22H28` },
] as const

const NUMEROS_QUINTO = [
  {
    valor: 'dalt',
    nom: 'Desenes a dalt',
    dibuix: `M1 6H33${fileres([14, 21, 28], [[0, 1, 2, 3, 4]])}`,
  },
  {
    valor: 'desenes',
    nom: 'Per desenes',
    dibuix: fileres(
      [8, 17, 26],
      [
        [0, 2, 3],
        [1, 2, 4],
        [0, 1, 3],
      ],
    ),
  },
  { valor: 'junts', nom: 'Junts', dibuix: fileres([8, 17, 26], [[0, 1, 2, 3, 4]]) },
] as const

function Tria<T extends string>({
  etiqueta,
  valor,
  opcions,
  tria,
  gran,
}: {
  etiqueta: string
  valor: T
  opcions: readonly { valor: T; nom: string; dibuix?: string }[]
  tria: (valor: T) => void
  gran?: boolean
}) {
  const grup = useId()
  return (
    <fieldset className={gran ? 'tria tria--gran' : 'tria'}>
      <legend className={gran ? 'amagat' : undefined}>{etiqueta}</legend>
      <div className="tria__opcions">
        {opcions.map((opcio) => (
          <label key={opcio.valor}>
            <input
              type="radio"
              className="amagat"
              name={grup}
              checked={opcio.valor === valor}
              onChange={() => tria(opcio.valor)}
            />
            {opcio.dibuix && (
              <svg viewBox="0 0 34 34" aria-hidden="true">
                <path d={opcio.dibuix} />
              </svg>
            )}
            {opcio.nom}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Un número amb límit. Mentre s'escriu pot quedar buit: llavors val l'últim que era bo. */
function CampNumero({
  etiqueta,
  valor,
  maxim,
  posa,
}: {
  etiqueta: string
  valor: number
  maxim: number
  posa: (valor: number) => void
}) {
  const [escrit, setEscrit] = useState<string | null>(null)
  const passat = Number(escrit) > maxim
  return (
    <Camp etiqueta={etiqueta} error={passat ? `Com a molt, ${maxim}.` : ''}>
      {(atributs) => (
        <input
          {...atributs}
          value={escrit ?? valor}
          onChange={(e) => {
            const text = e.target.value.replace(/\D/g, '').slice(0, 5)
            setEscrit(text)
            if (Number(text)) posa(Math.min(Number(text), maxim))
          }}
          onBlur={() => setEscrit(null)}
          inputMode="numeric"
          autoComplete="off"
        />
      )}
    </Camp>
  )
}

function CampCodi({ codi, posa }: { codi: string; posa: (codi: string) => void }) {
  const [escrit, setEscrit] = useState<string | null>(null)
  const dolent = escrit?.length === 4 && !esCodi(escrit)
  return (
    <Camp etiqueta="Codi" error={dolent ? 'Aquest codi no és bo.' : ''}>
      {(atributs) => (
        <input
          {...atributs}
          value={escrit ?? codi}
          onChange={(e) => {
            const text = e.target.value.toUpperCase().trim().slice(0, 4)
            setEscrit(text)
            if (esCodi(text)) posa(text)
          }}
          onBlur={() => setEscrit(null)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
      )}
    </Camp>
  )
}

function Fletxa({
  cap,
  children,
  ...props
}: { cap: string; children: ReactNode } & {
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button type="button" {...props}>
      <span className="amagat">{children}</span>
      <svg viewBox="0 0 18 18" aria-hidden="true">
        <path d={cap} />
      </svg>
    </button>
  )
}

export function Cartrons() {
  const [encarrec, setEncarrec] = useState(encarrecDesat)
  const [full, setFull] = useState(0)
  /** L'encàrrec que ja té tots els fulls a punt per imprimir. En canviar res, deixa de valer. */
  const [aPunt, setAPunt] = useState<Encarrec | null>(null)
  const [errorLogo, setErrorLogo] = useState('')
  const fitxer = useRef<HTMLInputElement>(null)
  const impres = useRef<HTMLDivElement>(null)

  const { joc, titol, logo, ...resta } = encarrec
  const codi = codiDe(encarrec)
  const fulls = fullsDe(encarrec)
  const actual = Math.min(full, fulls.length - 1)
  const { horitzontal } = paperDe(encarrec)

  const canvia = (canvis: Partial<Encarrec>) => setEncarrec((abans) => ({ ...abans, ...canvis }))

  useEffect(() => {
    const { titol, logo, ...opcions } = encarrec
    desa('cartrons', JSON.stringify(opcions))
    desa('bingo-titol', titol)
    desa('cartrons-logo', logo)
  }, [encarrec])

  useEffect(() => {
    // També quan s'imprimeix des del menú del navegador. En comprovar, el codi ja sortirà posat.
    const prepara = () => {
      desaCodi(codiDe(encarrec))
      flushSync(() => setAPunt(encarrec))
    }
    window.addEventListener('beforeprint', prepara)
    return () => window.removeEventListener('beforeprint', prepara)
  }, [encarrec])

  async function imprimeix() {
    flushSync(() => setAPunt(encarrec))
    // Sense això, el logotip podria sortir en blanc al primer intent.
    const logos = [...impres.current!.querySelectorAll('img')]
    await Promise.allSettled(logos.map((imatge) => imatge.decode()))
    window.print()
  }

  async function posaLogo(tria: File | undefined) {
    if (!tria) return
    setErrorLogo('')
    try {
      canvia({ logo: await llegeixLogotip(tria) })
    } catch {
      setErrorLogo('Aquesta imatge no es pot obrir. Prova-ho amb un PNG o un JPG.')
    }
  }

  return (
    <>
      <div className="fer">
        <header className="fer__cap">
          <h1 className="ut-nom">Cartrons</h1>
          <a href="/">Torna al tauler</a>
        </header>

        <main className="fer__cos">
          <form className="fer__opcions" onSubmit={(e) => e.preventDefault()} noValidate>
            <Tria
              gran
              etiqueta="Joc"
              valor={joc}
              opcions={[
                { valor: 'bingo', nom: 'Bingo' },
                { valor: 'quinto', nom: 'Quinto' },
              ]}
              tria={(joc) => canvia({ joc })}
            />
            <div className={joc === 'quinto' ? 'fila fila--tres' : 'fila'}>
              <CampNumero
                etiqueta="Quants cartrons?"
                valor={resta.quants}
                maxim={MAXIM}
                posa={(quants) => canvia({ quants })}
              />
              <CampNumero
                etiqueta="Des del número"
                valor={resta.desde}
                maxim={MAXIM_NUMERO}
                posa={(desde) => canvia({ desde })}
              />
              {joc === 'quinto' && (
                <Tria
                  etiqueta="Cartrons per full"
                  valor={resta.full.quinto}
                  opcions={
                    resta.numeros === 'dalt'
                      ? [
                          { valor: 'q1', nom: '1', dibuix: AJAGUT },
                          { valor: 'q2', nom: '2', dibuix: `${DRET}M6 17H28` },
                        ]
                      : [
                          { valor: 'q1', nom: '1', dibuix: DRET },
                          { valor: 'q2', nom: '2', dibuix: `${AJAGUT}M17 6V28` },
                        ]
                  }
                  tria={(quinto) => canvia({ full: { ...resta.full, quinto } })}
                />
              )}
            </div>
            {joc === 'bingo' ? (
              <Tria
                etiqueta="Cartrons per full"
                valor={resta.full.bingo}
                opcions={FULLS_BINGO}
                tria={(bingo) => canvia({ full: { ...resta.full, bingo } })}
              />
            ) : (
              <Tria
                etiqueta="Números"
                valor={resta.numeros}
                opcions={NUMEROS_QUINTO}
                tria={(numeros) => canvia({ numeros })}
              />
            )}
            <div className="fila">
              <Camp etiqueta="Títol">
                {(atributs) => (
                  <input
                    {...atributs}
                    value={titol}
                    onChange={(e) => canvia({ titol: e.target.value })}
                    placeholder={joc === 'bingo' ? 'Bingo' : 'Quinto'}
                    maxLength={40}
                    autoComplete="off"
                  />
                )}
              </Camp>
              <Camp etiqueta="Text petit">
                {(atributs) => (
                  <input
                    {...atributs}
                    value={resta.peu[joc]}
                    onChange={(e) => canvia({ peu: { ...resta.peu, [joc]: e.target.value } })}
                    maxLength={60}
                    autoComplete="off"
                  />
                )}
              </Camp>
            </div>
            <div className="fila">
              <fieldset className="tria">
                <legend>Color</legend>
                <div className="colors">
                  {COLORS.map((color) => (
                    <label key={color} data-retolador={color}>
                      <input
                        type="radio"
                        className="amagat"
                        name="color"
                        checked={color === resta.color}
                        onChange={() => canvia({ color })}
                      />
                      <span className="amagat">{color}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="logotip" role="group" aria-labelledby="logotip">
                <span id="logotip">Logotip</span>
                <div className="logotip__tria">
                  {logo && <img src={logo} alt="El logotip que has triat" />}
                  <Boto segon onClick={() => fitxer.current?.click()}>
                    {logo ? 'Canvia' : 'Tria una imatge'}
                  </Boto>
                  {logo && (
                    <Boto segon onClick={() => canvia({ logo: '' })}>
                      Treu
                    </Boto>
                  )}
                  <input
                    ref={fitxer}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      void posaLogo(e.target.files?.[0])
                      // Perquè es pugui tornar a triar el mateix fitxer
                      e.target.value = ''
                    }}
                  />
                </div>
                {errorLogo && (
                  <p className="ut-camp__error" role="alert">
                    {errorLogo}
                  </p>
                )}
              </div>
            </div>
            <div className="fila codi">
              <CampCodi
                codi={codi}
                posa={(codi) => setEncarrec((abans) => ({ ...abans, ...ambCodi(abans, codi) }))}
              />
              <Boto segon onClick={() => canvia({ clau: clauNova() })}>
                Barreja&apos;ls
              </Boto>
            </div>
            <p className="ut-camp__ajuda">
              Amb el mateix codi surten sempre els mateixos cartrons. Així en pots imprimir més un
              altre dia i comprovar qui guanya.
            </p>
            <Boto className="gran" onClick={imprimeix}>
              Imprimeix o desa en PDF
            </Boto>
            <footer>
              <Signatura eina="bingo" retolador="lila" />
            </footer>
          </form>

          <section className="fer__vista" data-retolador={resta.color} aria-label="Com quedarà">
            <div className="mostra">
              <div className={horitzontal ? 'paper paper--horitzontal' : 'paper'}>
                <Full encarrec={encarrec} cartrons={fulls[actual]} />
              </div>
              <div className="passa">
                <Fletxa
                  cap="M12 2L5 9L12 16"
                  disabled={actual === 0}
                  onClick={() => setFull(actual - 1)}
                >
                  Full anterior
                </Fletxa>
                <span role="status">
                  Full {actual + 1} de {fulls.length}
                </span>
                <Fletxa
                  cap="M6 2L13 9L6 16"
                  disabled={actual === fulls.length - 1}
                  onClick={() => setFull(actual + 1)}
                >
                  Full següent
                </Fletxa>
              </div>
            </div>
          </section>
        </main>
      </div>

      <style>{`@page { size: A4 ${horitzontal ? 'landscape' : 'portrait'}; margin: 0 }`}</style>
      <div className="impres" ref={impres}>
        {aPunt === encarrec &&
          fulls.map((cartrons) => (
            <Full key={cartrons[0]} encarrec={encarrec} cartrons={cartrons} />
          ))}
      </div>
    </>
  )
}
