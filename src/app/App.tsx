import { MotionProvider } from './providers/MotionProvider'
import { SmoothScrollProvider } from './providers/SmoothScrollProvider'
import { AppRoutes } from './routes'

/** Router-agnostic app root: wrapped by BrowserRouter (client) or StaticRouter (prerender). */
export function App() {
  return (
    <MotionProvider>
      <SmoothScrollProvider>
        <AppRoutes />
      </SmoothScrollProvider>
    </MotionProvider>
  )
}
