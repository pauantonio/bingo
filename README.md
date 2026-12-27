# bingo

El tauler del bingo en gran, per projectar. Una eina d'[utils.cat](https://utils.cat).

- Omple qualsevol pantalla, sense fer zoom.
- Els números es marquen amb el teclat o amb un clic.
- Serveix per al bingo (línia i bingo) i per al quinto (quinto i plena): es tria al tauler.
- Tot es pot desfer i refer. «Comença de nou» demana confirmació.
- A `/cartrons` es fan cartrons de bingo i de quinto, amb títol, color i logotip, i es descarreguen en PDF.
- Quan algú canta, s'escriu el número del seu cartró i el tauler diu si té premi.
- La partida, el títol i els cartrons es desen al navegador: si es recarrega la pàgina, no es perd res. No s'envia res enlloc, tampoc el logotip.

## Fer-lo anar

Cal Node 22.12 o posterior.

```sh
git clone --recurse-submodules https://github.com/pauantonio/bingo.git
npm install
npm run dev
```

| Ordre | Què fa |
|---|---|
| `npm run build` | Genera la web a `dist` |
| `npm run lint` · `npm run tipus` · `npm run prova` | Les comprovacions que passa cada pull request |
| `npm run format` | Dona format al codi |

## Com està fet

- `src/joc.ts`: les regles, sense res de pantalla. És el que tenen cobert les proves.
- `src/Bingo.tsx` i `src/bingo.scss`: el tauler. Les mides surten de la pantalla (`cqw`, `cqh`, `dvh`).
- `src/cartrons.ts`: fa els cartrons i en comprova els premis. També el cobreixen les proves.
- `src/Cartrons.tsx`: la pàgina `/cartrons`. `src/fulls.ts` diu què va a cada full A4 i on. D'aquí en surten la mostra (`src/Full.tsx`) i el PDF (`src/pdf.ts`), i per això són iguals.
- `src/lletra`: la mateixa lletra que `compartit/estil`, en TTF, que és el que pot dur un PDF.
- `src/Comprova.tsx`: la comprovació, des del tauler.
- `compartit/estil`: [`utils-estil`](https://github.com/pauantonio/utils-estil), un subrepositori. Si la carpeta és buida: `git submodule update --init`.

A Vercel n'hi ha prou d'importar el repositori: no té variables ni base de dades.

## La sèrie dels cartrons

Cada cartró surt del seu número i de la sèrie, un codi de quatre lletres com ara `X7P4`: els mateixos donen sempre el mateix cartró. Per això es poden comprovar o tornar a imprimir sense desar-los enlloc.

| Comença per | Cartrons |
|---|---|
| `B` | Bingo. Cada sis cartrons seguits es reparteixen els 90 números |
| `X` | Quinto amb la desena a dalt de cada columna. A la `X` hi van el 10, el 20… i el 90 |
| `Q` | Quinto per desenes, amb caselles buides o sense |

Als cartrons amb caselles buides, cap filera té més de dos buits ni més de dos números seguits, i cada columna té un o dos números. És com es fan normalment.

**El generador no pot canviar**, o els cartrons que ja són impresos deixarien de quadrar. Hi ha proves que ho vigilen. Per repartir els números d'una altra manera, cal una lletra nova.

## La versió antiga

La primera versió, del 2022, és a la branca [`esplai`](../../tree/esplai).
