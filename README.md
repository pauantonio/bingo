# bingo

El tauler del bingo en gran, per projectar. Una eina d'[utils.cat](https://utils.cat).

- Omple qualsevol pantalla, sense fer zoom.
- Els números es marquen amb el teclat o amb un clic.
- Tot es pot desfer i refer. «Comença de nou» demana confirmació.
- La partida i el títol es desen al navegador: si es recarrega la pàgina, no es perd res. No s'envia res enlloc.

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
- `compartit/estil`: [`utils-estil`](https://github.com/pauantonio/utils-estil), un subrepositori. Si la carpeta és buida: `git submodule update --init`.

A Vercel n'hi ha prou d'importar el repositori: no té variables ni base de dades.

## La versió antiga

La primera versió, del 2022, és a la branca [`esplai`](../../tree/esplai).
