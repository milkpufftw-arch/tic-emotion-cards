import type { Zone } from './cards'

const cardTitles = {
  'card-03': '握住的力氣',
  'card-04': '溫度上升',
  'card-05': '停不住的腳尖',
  'card-06': '擠在一起的訊號',
  'card-07': '卡在半路',
  'card-08': '游移的低音',
  'card-09': '打結的節拍',
  'card-10': '沉下來的重量',
  'card-11': '微微顫動',
  'card-12': '飄遠的殘響',
  'card-13': '指尖找節拍',
  'card-14': '細短的起伏',
  'card-15': '縮在殼裡',
  'card-17': '界線上的重拍',
  'card-18': '交疊的訊號',
  'card-19': '向前的急拍',
  'card-20': '壓住的和弦',
  'card-21': '轉不停的節拍',
  'card-22': '斷線的尾音',
  'card-23': '多半拍的敲擊',
  'card-24': '繞圈的旋律',
  'card-25': '等一下的短音',
  'card-26': '說到一半',
  'card-27': '錯開一步',
  'card-28': '找不到第一拍',
  'card-29': '合上的琴鍵',
  'card-30': '遠遠的低音',
  'card-31': '窗外的回聲',
  'card-32': '輕輕落下',
  'card-33': '縮進安靜裡',
  'card-34': '空房間的音符',
  'card-35': '剛好的步伐',
  'card-36': '安穩的落點',
  'card-37': '一路順下去',
  'card-38': '有人接住下一拍',
  'card-39': '完成的亮點',
  'card-40': '先試一步',
  'card-41': '一點清涼',
  'card-42': '推開再鬆手',
  'card-43': '把音量留白',
  'card-44': '揉開的節奏',
  'card-45': '把尾音拉長',
  'card-46': '一個一個聽',
  'card-47': '方形的慢拍',
  'card-48': '慢慢消掉雜音',
  'card-49': '先做一小步',
  'card-50': '指尖的定點',
  'card-51': '腳趾醒了',
  'card-52': '小小的氣泡',
  'card-53': '一點柑橘味',
  'card-54': '安靜地並肩',
  'card-55': '柔軟的包覆',
  'card-56': '記下一個小勝利',
  'card-57': '把好用的留下',
  'card-58': '清楚的邊界',
  'card-59': '兩下就懂',
  'card-60': '給自己一句好話',
  'card-62': '想喝一小口水',
  'card-64': '手心的暖意',
} as const

type CardClipId = keyof typeof cardTitles
const cardClips = Object.fromEntries(
  Object.entries(cardTitles).map(([id, title]) => [id, { title, file: `${id}.mp3` }]),
) as Record<CardClipId, { title: string; file: string }>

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
  ...cardClips,
} as const

export type AuditionId = keyof typeof auditions

export const zoneAuditions = {
  red: ['red-dense', 'red-heavy'],
  yellow: ['yellow-stops', 'yellow-spaced'],
  blue: ['blue-sparse', 'blue-tail'],
  green: ['green-steady', 'green-air'],
} as const satisfies Record<Zone, readonly [AuditionId, AuditionId]>

const cardAuditionOverrides: Readonly<Partial<Record<number, readonly AuditionId[]>>> = {
  1: ['red-dense', 'anticipation'],
  2: ['red-heavy'],
  5: ['card-05', 'yellow-stops'],
  16: ['green-air'],
  61: ['ground-steps'],
  63: ['shoulders-release'],
  65: ['stretch-plucks'],
  66: ['anticipation'],
}

export function auditionsForCard(cardId: number): readonly AuditionId[] {
  const options = cardAuditionOverrides[cardId]
  if (options) return options
  const clip = `card-${String(cardId).padStart(2, '0')}` as CardClipId
  return Object.hasOwn(cardClips, clip) ? [clip] : []
}
