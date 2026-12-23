export interface NavItem {
  label: string
  to: string
}

export const primaryNav: NavItem[] = [
  { label: 'Residences', to: '/residences' },
  { label: 'Amenities', to: '/amenities' },
  { label: 'Location', to: '/location' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Developer', to: '/#developer' },
]

export const legalNav: NavItem[] = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Disclaimer', to: '/disclaimer' },
]
