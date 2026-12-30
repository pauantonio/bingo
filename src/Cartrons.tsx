import { Boto, BotoIcona, Camp, Marcat, Signatura } from '@utils/estil'
import { useEffect, useId, useRef, useState } from 'react'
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
  nomDelPdf,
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
}: {
  etiqueta: string
  valor: T
  opcions: readonly { valor: T; nom: string; dibuix: string }[]
  tria: (valor: T) => void
}) {
  const id = useId()
  return (
    <div className="ut-camp" role="group" aria-labelledby={id}>
      <span id={id} className="ut-camp__nom">
        {etiqueta}
      </span>
      <div className="ut-tries tria">
        {opcions.map((opcio) => (
          <button
            key={opcio.valor}
            type="button"
            className="ut-tria"
            aria-pressed={opcio.valor === valor}
            onClick={() => tria(opcio.valor)}
          >
            <svg viewBox="0 0 34 34" aria-hidden="true">
              <path d={opcio.dibuix} />
            </svg>
            {opcio.nom}
          </button>
        ))}
      </div>
    </div>
  )
}

function Icona({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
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

function CampSerie({ codi, posa }: { codi: string; posa: (codi: string) => void }) {
  const [escrit, setEscrit] = useState<string | null>(null)
  const dolent = escrit?.length === 4 && !esCodi(escrit)
  return (
    <Camp etiqueta="Sèrie" error={dolent ? 'Aquesta sèrie no existeix.' : ''}>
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

export function Cartrons() {
  const [encarrec, setEncarrec] = useState(encarrecDesat)
  const [full, setFull] = useState(0)
  const [pdf, setPdf] = useState<'fent' | 'error' | null>(null)
  const [errorLogo, setErrorLogo] = useState('')
  const fitxer = useRef<HTMLInputElement>(null)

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

  async function descarrega() {
    setPdf('fent')
    try {
      const { fesPdf } = await import('./pdf')
      const adreca = URL.createObjectURL(await fesPdf(encarrec))
      const enllac = document.createElement('a')
      enllac.href = adreca
      enllac.download = nomDelPdf(encarrec)
      enllac.click()
      setTimeout(() => URL.revokeObjectURL(adreca), 60_000)
      // En comprovar un cartró, la sèrie ja sortirà posada.
      desaCodi(codi)
      setPdf(null)
    } catch {
      setPdf('error')
    }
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
        <header>
          <div className="ut-barra">
            <a className="ut-enllac" href="/">
              Torna al tauler
            </a>
          </div>
          <h1 className="ut-titol">
            <Marcat>Cartrons</Marcat>
          </h1>
        </header>

        <main className="fer__cos">
          <form className="fer__opcions" onSubmit={(e) => e.preventDefault()} noValidate>
            <div className="ut-segment" role="group" aria-label="Joc">
              {(['bingo', 'quinto'] as const).map((un) => (
                <button
                  key={un}
                  type="button"
                  aria-pressed={un === joc}
                  onClick={() => canvia({ joc: un })}
                >
                  {un === 'bingo' ? 'Bingo' : 'Quinto'}
                </button>
              ))}
            </div>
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
            <div className="ut-camp">
              <span id="color" className="ut-camp__nom">
                Color
              </span>
              <div className="ut-colors" role="group" aria-labelledby="color">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className="ut-color"
                    data-retolador={color}
                    aria-label={color}
                    aria-pressed={color === resta.color}
                    onClick={() => canvia({ color })}
                  >
                    <Icona d="M20 6 9 17l-5-5" />
                  </button>
                ))}
              </div>
            </div>
            <div className="ut-camp" role="group" aria-labelledby="logotip">
              <span id="logotip" className="ut-camp__nom">
                Logotip
              </span>
              <div className="logotip">
                {logo && <img src={logo} alt="El logotip que has triat" />}
                <Boto segon petit onClick={() => fitxer.current?.click()}>
                  {logo ? "Canvia'l" : 'Tria una imatge'}
                </Boto>
                {logo && (
                  <button type="button" className="ut-enllac" onClick={() => canvia({ logo: '' })}>
                    Treu
                  </button>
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
            <div className="fila codi">
              <CampSerie
                codi={codi}
                posa={(codi) => setEncarrec((abans) => ({ ...abans, ...ambCodi(abans, codi) }))}
              />
              <Boto segon onClick={() => canvia({ clau: clauNova() })}>
                Barreja&apos;ls
              </Boto>
            </div>
            <p className="ut-camp__ajuda">
              Cada vegada que entres, la sèrie és nova. Per fer més cartrons d&apos;una que ja tens,
              escriu-la aquí.
            </p>
            <Boto ample ocupat={pdf === 'fent'} onClick={descarrega}>
              {pdf === 'fent' ? 'Fent el PDF…' : 'Descarrega el PDF'}
            </Boto>
            {pdf === 'error' && (
              <p className="ut-camp__error" role="alert">
                El PDF no s&apos;ha pogut fer. Mira si tens connexió i torna-ho a provar.
              </p>
            )}
          </form>

          <section className="fer__vista" data-retolador={resta.color} aria-label="Com quedarà">
            <div className="mostra">
              <div className={horitzontal ? 'paper paper--horitzontal' : 'paper'}>
                <Full encarrec={encarrec} cartrons={fulls[actual]} />
              </div>
              <div className="passa">
                <BotoIcona
                  nom="Full anterior"
                  disabled={actual === 0}
                  onClick={() => setFull(actual - 1)}
                >
                  <Icona d="m15 18-6-6 6-6" />
                </BotoIcona>
                <span role="status">
                  Full {actual + 1} de {fulls.length}
                </span>
                <BotoIcona
                  nom="Full següent"
                  disabled={actual === fulls.length - 1}
                  onClick={() => setFull(actual + 1)}
                >
                  <Icona d="m9 18 6-6-6-6" />
                </BotoIcona>
              </div>
            </div>
          </section>
        </main>

        <footer>
          <Signatura eina="bingo" />
        </footer>
      </div>
    </>
  )
}
