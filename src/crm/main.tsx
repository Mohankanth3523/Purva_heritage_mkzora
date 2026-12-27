import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { CrmApp } from './App'
import './crm.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename="/crm">
      <CrmApp />
    </BrowserRouter>
  </StrictMode>,
)
