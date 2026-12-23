/**
 * Shared R3F canvas defaults. Only ever imported from a lazily loaded scene
 * module, so `three` / `@react-three/*` stay out of the main bundle.
 */
import { Canvas, type CanvasProps } from '@react-three/fiber'

export function SceneCanvas({ children, ...props }: CanvasProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      frameloop="demand"
      {...props}
    >
      {children}
    </Canvas>
  )
}
