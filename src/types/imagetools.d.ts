// Ambient module types for responsive image imports, e.g. `import x from './a.jpg?preset=hero'`.
declare module '*?preset=hero' {
  const value: import('./picture').Picture
  export default value
}
declare module '*?preset=full' {
  const value: import('./picture').Picture
  export default value
}
declare module '*?preset=half' {
  const value: import('./picture').Picture
  export default value
}
declare module '*?preset=thumb' {
  const value: import('./picture').Picture
  export default value
}
declare module '*?preset=plan' {
  const value: import('./picture').Picture
  export default value
}
declare module '*?preset=amenity' {
  const picture: import('./picture').Picture
  export default picture
}
