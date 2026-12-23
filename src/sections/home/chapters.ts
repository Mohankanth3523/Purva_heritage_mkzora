/**
 * Homepage chapter order from the design plan. Each chapter becomes a
 * component in this folder (e.g. HeroChapter.tsx) and is registered in
 * pages/HomePage.tsx. `id` is the in-page anchor used by nav and chapter index.
 */
export const homeChapters = [
  { index: 0, id: 'hero', title: 'Arrival', tone: 'dark' },
  { index: 1, id: 'manifesto', title: 'Rarity, at a glance', tone: 'light' },
  { index: 2, id: 'numbers', title: 'The measure of true rarity', tone: 'dark' },
  { index: 3, id: 'location', title: 'The gem of Hosur Road', tone: 'light' },
  { index: 4, id: 'interiors', title: 'Rare homes, rarer features', tone: 'dark' },
  { index: 5, id: 'facts', title: 'The project, on record', tone: 'light' },
  { index: 6, id: 'masterplan', title: 'Architecture & master plan', tone: 'dark' },
  { index: 7, id: 'residences', title: 'Residences', tone: 'light' },
  { index: 8, id: 'amenities', title: 'Amenities', tone: 'dark' },
  { index: 9, id: 'sustainability', title: 'Built responsibly', tone: 'light' },
  { index: 10, id: 'gallery', title: 'Gallery & films', tone: 'dark' },
  { index: 11, id: 'developer', title: '50 years of building better', tone: 'light' },
  { index: 12, id: 'enquire', title: 'The exceptional, reserved for you', tone: 'dark' },
] as const
