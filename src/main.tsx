import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@utils/estil/estil.css'
import './bingo.scss'
import { Bingo } from './Bingo'

createRoot(document.getElementById('arrel')!).render(
  <StrictMode>
    <Bingo />
  </StrictMode>,
)
