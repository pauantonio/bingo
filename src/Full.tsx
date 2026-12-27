import { useSyncExternalStore } from 'react'
import { dibuixaFull, midaDelFull, type Color } from './fulls'
import { avisa, mesura, teLletra } from './mesura'
import type { Encarrec } from './opcions'

const COLORS: Record<Color, string> = {
  tinta: 'var(--tinta)',
  blanc: '#fff',
  retolador: 'var(--retolador)',
}

/** La vista prèvia d'un A4. */
export function Full({ encarrec, cartrons }: { encarrec: Encarrec; cartrons: number[] }) {
  useSyncExternalStore(avisa, teLletra)
  const { ample, alt } = midaDelFull(encarrec)
  return (
    <svg
      className="full"
      viewBox={`0 0 ${ample} ${alt}`}
      role="img"
      aria-label={`Cartrons del ${cartrons[0]} al ${cartrons.at(-1)}`}
    >
      {dibuixaFull(encarrec, cartrons, mesura).map((t, i) => {
        switch (t.que) {
          case 'rect':
            return (
              <rect key={i} x={t.x} y={t.y} width={t.ample} height={t.alt} fill={COLORS[t.color]} />
            )
          case 'text':
            return (
              <text
                key={i}
                x={t.x}
                y={t.y}
                fontSize={t.mida}
                fontWeight={t.gruix}
                letterSpacing={t.espai}
                fill={COLORS[t.color]}
              >
                {t.text}
              </text>
            )
          case 'logo':
            return (
              <image key={i} href={encarrec.logo} x={t.x} y={t.y} width={t.ample} height={t.alt} />
            )
          case 'tall':
            return <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />
        }
      })}
    </svg>
  )
}
