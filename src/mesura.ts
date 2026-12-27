import type { Mesura } from './fulls'

export const LLETRA = 'Schibsted Grotesk'

const mides = new Map<string, number>()
let pinzell: CanvasRenderingContext2D | null = null

/** El que fa cada text de debò. Es recorda, perquè els números es repeteixen molt. */
export const mesura: Mesura = (text, gruix) => {
  const clau = `${gruix}${text}`
  let mida = mides.get(clau)
  if (mida === undefined) {
    pinzell ??= document.createElement('canvas').getContext('2d')!
    pinzell.font = `${gruix} 100px '${LLETRA}'`
    pinzell.fontKerning = 'none'
    mida = pinzell.measureText(text).width / 100
    mides.set(clau, mida)
  }
  return mida
}

// Fins que no hi ha la lletra, les mides surten d'una altra: després s'han de tornar a prendre.
let carregada = false
export const lletraAPunt = Promise.all(
  ([500, 800] as const).map((gruix) => document.fonts.load(`${gruix} 16px '${LLETRA}'`)),
).then(() => {
  mides.clear()
  carregada = true
})

export const teLletra = () => carregada
/** Crida `canvi` quan les mides ja són les bones. */
export const avisa = (canvi: () => void) => {
  void lletraAPunt.then(canvi)
  return () => {}
}
