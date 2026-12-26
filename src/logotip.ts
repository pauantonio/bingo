/** Prou per imprimir-lo nítid, i petit perquè càpiga desat al navegador. */
const COSTAT = 600

/** Llegeix la imatge, l'encongeix i la torna en una adreça `data:`. No surt del navegador. */
export async function llegeixLogotip(fitxer: File): Promise<string> {
  const adreca = URL.createObjectURL(fitxer)
  try {
    const imatge = new Image()
    imatge.src = adreca
    await imatge.decode()
    // Un SVG pot no dir quant fa, i es pot engrandir sense que es vegi borrós.
    const ample = imatge.naturalWidth || COSTAT
    const alt = imatge.naturalHeight || COSTAT
    const escala = COSTAT / Math.max(ample, alt)
    const mida = fitxer.type === 'image/svg+xml' ? escala : Math.min(1, escala)
    const llenc = document.createElement('canvas')
    llenc.width = Math.max(1, Math.round(ample * mida))
    llenc.height = Math.max(1, Math.round(alt * mida))
    const pinzell = llenc.getContext('2d')!
    pinzell.imageSmoothingQuality = 'high'
    pinzell.drawImage(imatge, 0, 0, llenc.width, llenc.height)
    return llenc.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(adreca)
  }
}
