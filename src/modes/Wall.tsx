import { useState } from 'react'
import { Disc3 } from 'lucide-react'
import { bodyCards, cards, palette, toolCards, type Card, type Zone, zones } from '../data/cards'
import { RecordCard } from '../components/Cards'
import { useLibrary } from '../lib/library'

type Filter = 'all' | 'body' | 'tool' | Zone
const batch = 12
const filters: { id: Filter; label: string; symbol?: string }[] = [
  { id: 'all', label: '全部 (60)' },
  { id: 'body', label: '身體雷達 (16)', symbol: '◎' },
  ...zones.map(zone => ({ id: zone, label: palette[zone].name, symbol: palette[zone].symbol })),
  { id: 'tool', label: '調節工具 (20)' },
]

export function Wall({ onTool }: { onTool: (card: Card) => void }) {
  const { audio } = useLibrary()
  const [filter, setFilter] = useState<Filter>('all')
  const [limit, setLimit] = useState(batch)
  const visible = filter === 'all' ? cards : filter === 'body' ? bodyCards : filter === 'tool' ? toolCards : cards.filter(card => card.color === filter)
  return <>
    <header className="mode-intro">
      <span className="mode-icon"><Disc3 size={29} aria-hidden="true" /></span>
      <h1>唱片牆</h1><p>60 張唱片。按耳機試聽，也可以翻牌或收藏。</p>
    </header>
    <div className="wall-filters zone-filter" role="group" aria-label="唱片分類">
      {filters.map(({ id, label, symbol }) => <button key={id} className={`zone-${id}`} aria-pressed={filter === id} onClick={() => { audio.stopAudition(); setFilter(id); setLimit(batch) }}>
        {symbol && <span aria-hidden="true">{symbol} </span>}{label}
      </button>)}
    </div>
    <div className="wall-grid">
      {visible.slice(0, limit).map(card => <RecordCard key={card.id} card={card} onTool={onTool} />)}
    </div>
    <div className="wall-more">
      <p role="status">已顯示 {Math.min(limit, visible.length)} / {visible.length} 張</p>
      {limit < visible.length && <button className="secondary" onClick={() => setLimit(value => value + batch)}>顯示更多唱片</button>}
    </div>
  </>
}
