import type { Zone } from './cards'

export const auditions = {
  'red-dense': { title: '急密鼓點', file: 'red-dense.mp3' },
  'red-heavy': { title: '低重脈動', file: 'red-heavy.mp3' },
  'yellow-stops': { title: '停停走走', file: 'yellow-stops.mp3' },
  'yellow-spaced': { title: '間隔短音', file: 'yellow-spaced.mp3' },
  'blue-sparse': { title: '稀疏低音', file: 'blue-sparse.mp3' },
  'blue-tail': { title: '慢慢散開', file: 'blue-tail.mp3' },
  'green-steady': { title: '規律輕拍', file: 'green-steady.mp3' },
  'green-air': { title: '留白長音', file: 'green-air.mp3' },
  'ground-steps': { title: '落地木音', file: 'ground-steps.mp3' },
  'shoulders-release': { title: '慢慢鬆開', file: 'shoulders-release.mp3' },
  'stretch-plucks': { title: '舒展撥弦', file: 'stretch-plucks.mp3' },
  anticipation: { title: '明快短音', file: 'anticipation.mp3' },
} as const

export type AuditionId = keyof typeof auditions

export const zoneAuditions = {
  red: ['red-dense', 'red-heavy'],
  yellow: ['yellow-stops', 'yellow-spaced'],
  blue: ['blue-sparse', 'blue-tail'],
  green: ['green-steady', 'green-air'],
} as const satisfies Record<Zone, readonly [AuditionId, AuditionId]>

export const bodyAuditions: Readonly<Partial<Record<number, readonly [AuditionId, ...AuditionId[]]>>> = {
  1: ['red-dense', 'anticipation'],
  2: ['red-heavy'],
  5: ['red-dense', 'yellow-stops'],
  16: ['green-air'],
  61: ['ground-steps'],
  63: ['shoulders-release'],
  65: ['stretch-plucks'],
}
