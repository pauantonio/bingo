import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@utils/estil/estil.css'
import './cartrons.scss'
import { Cartrons } from './Cartrons'

createRoot(document.getElementById('arrel')!).render(
  <StrictMode>
    <Cartrons />
  </StrictMode>,
)
