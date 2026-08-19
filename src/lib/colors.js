export const HABIT_COLORS = [
  { name: 'Coral', hex: '#FF7A59' },
  { name: 'Amber', hex: '#F5B942' },
  { name: 'Mint', hex: '#5FD9A0' },
  { name: 'Teal', hex: '#4DD8C0' },
  { name: 'Sky', hex: '#5AA9E6' },
  { name: 'Periwinkle', hex: '#7C8CFF' },
  { name: 'Violet', hex: '#B48CFF' },
  { name: 'Pink', hex: '#FF6FA5' },
]

const COLOR_MAP = Object.fromEntries(HABIT_COLORS.map(c => [c.name, c.hex]))

export function habitColorHex(colorName) {
  return COLOR_MAP[colorName] || 'var(--accent)'
}
