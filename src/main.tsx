import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { App } from '@/app/App'
import { captureAttribution } from '@/lib/attribution'
import '@/styles/index.css'

captureAttribution()

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// Prerendered pages hydrate; the dev server renders from scratch. Check for an
// element, not any node: in dev the root still holds the <!--app-html--> comment.
if (container.firstElementChild) hydrateRoot(container, app)
else createRoot(container).render(app)
