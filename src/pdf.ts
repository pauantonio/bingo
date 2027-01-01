import { jsPDF } from 'jspdf'
import { dibuixaFull, midaDelFull, type Color, type Gruix } from './fulls'
import mitjana from './lletra/schibsted-500.ttf?url'
import gruixuda from './lletra/schibsted-800.ttf?url'
import { LLETRA, lletraAPunt, mesura } from './mesura'
import { codiDe, fullsDe, type Encarrec } from './opcions'

async function llegeixLletra(adreca: string) {
  const resposta = await fetch(adreca)
  if (!resposta.ok) throw new Error(`No es pot llegir la lletra: ${resposta.status}`)
  const octets = new Uint8Array(await resposta.arrayBuffer())
  let text = ''
  for (const octet of octets) text += String.fromCharCode(octet)
  return text
}

/** Els colors són els de la pàgina: el retolador depèn del que s'ha triat. */
function colorsDe(color: string): Record<Color, string> {
  const mostra = document.createElement('i')
  mostra.dataset.retolador = color
  document.body.append(mostra)
  const estil = getComputedStyle(mostra)
  const llegeix = (nom: string) => estil.getPropertyValue(nom).trim()
  const colors = {
    tinta: llegeix('--tinta'),
    retolador: llegeix('--retolador'),
    blanc: '#ffffff',
  }
  mostra.remove()
  return colors
}

/** Un text amb emojis o lletres que la nostra no té, fet imatge amb les del sistema. */
function pinta(text: string, mida: number, gruix: Gruix, espai: number, color: string) {
  const escala = 6
  const ample = mesura(text, gruix) * mida * 1.05
  const llenc = document.createElement('canvas')
  llenc.width = Math.ceil(ample * escala)
  llenc.height = Math.ceil(mida * 1.5 * escala)
  const pinzell = llenc.getContext('2d')!
  pinzell.scale(escala, escala)
  pinzell.font = `${gruix} ${mida}px '${LLETRA}'`
  pinzell.letterSpacing = `${espai}px`
  pinzell.fillStyle = color
  pinzell.fillText(text, 0, mida * 1.1)
  return { imatge: llenc.toDataURL('image/png'), ample: llenc.width / escala, alt: mida * 1.5 }
}

export async function fesPdf(encarrec: Encarrec): Promise<Blob> {
  const [lletra500, lletra800] = await Promise.all([
    llegeixLletra(mitjana),
    llegeixLletra(gruixuda),
    lletraAPunt,
  ])
  const { ample } = midaDelFull(encarrec)
  const orientation = ample > 794 ? 'landscape' : 'portrait'
  const doc = new jsPDF({
    unit: 'pt',
    format: 'a4',
    orientation,
    compress: true,
    putOnlyUsedFonts: true,
  })
  doc.addFileToVFS('500.ttf', lletra500)
  doc.addFileToVFS('800.ttf', lletra800)
  doc.addFont('500.ttf', 'lletra500', 'normal')
  doc.addFont('800.ttf', 'lletra800', 'normal')
  // Si el lector encongís el full perquè hi càpiga, els cartrons de les vores sortirien més grossos.
  doc.viewerPreferences({ PrintScaling: 'None' })
  doc.setProperties({ title: `${encarrec.titol || 'Cartrons'} · sèrie ${codiDe(encarrec)}` })

  const e = doc.internal.pageSize.getWidth() / ample
  const colors = colorsDe(encarrec.color)
  const pintats = new Map<string, ReturnType<typeof pinta>>()

  fullsDe(encarrec).forEach((cartrons, i) => {
    if (i) doc.addPage('a4', orientation)
    for (const t of dibuixaFull(encarrec, cartrons, mesura)) {
      switch (t.que) {
        case 'rect':
          doc.setFillColor(colors[t.color])
          doc.rect(t.x * e, t.y * e, t.ample * e, t.alt * e, 'F')
          break
        case 'text': {
          doc.setFont(`lletra${t.gruix}`, 'normal')
          const { metadata } = doc.getFont() as unknown as {
            metadata: { characterToGlyph: (codi: number) => number | undefined }
          }
          if ([...t.text].every((c) => metadata.characterToGlyph(c.codePointAt(0)!))) {
            doc.setFontSize(t.mida * e)
            doc.setTextColor(colors[t.color])
            doc.text(t.text, t.x * e, t.y * e, { charSpace: t.espai * e })
            break
          }
          const clau = `${t.gruix} ${t.mida} ${t.text}`
          const p = pintats.get(clau) ?? pinta(t.text, t.mida, t.gruix, t.espai, colors[t.color])
          pintats.set(clau, p)
          const y = (t.y - t.mida * 1.1) * e
          doc.addImage(p.imatge, 'PNG', t.x * e, y, p.ample * e, p.alt * e, clau, 'FAST')
          break
        }
        case 'logo':
          doc.addImage(
            encarrec.logo,
            'PNG',
            t.x * e,
            t.y * e,
            t.ample * e,
            t.alt * e,
            'logo',
            'FAST',
          )
          break
        case 'tall':
          doc.setDrawColor('#767676')
          doc.setLineWidth(1.2 * e)
          doc.setLineDashPattern([5 * e, 4 * e], 0)
          doc.line(t.x1 * e, t.y1 * e, t.x2 * e, t.y2 * e)
          break
      }
    }
  })
  return doc.output('blob')
}
