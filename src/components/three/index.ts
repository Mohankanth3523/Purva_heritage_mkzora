// SceneCanvas is deliberately NOT re-exported here: importing it eagerly would
// pull Three.js into the main bundle. Import it only inside lazy scene modules.
export { defineScene } from './defineScene'
export { LazyScene } from './LazyScene'
