import type { ReactNode } from 'react'
import { ArrowRight, Check, Plus, RotateCcw } from 'lucide-react'
import { cardNumber, palette, type Card, type Zone, zones } from '../data/cards'

export function CardCode({ card }: { card: Card }) {
  return <span className="card-code"><span aria-hidden="true">{palette[card.color].symbol}</span> {cardNumber(card)}</span>
}

export function Strength({ title, value, onChange }: { title: string; value: number; onChange: (value: number) => void }) {
  return <label className="strength">
    <span>感受強度 <strong>{value} / 5</strong></span>
    <input aria-label={title + '的感受強度'} type="range" min={1} max={5} value={value} onChange={event => onChange(Number(event.target.value))} />
  </label>
}

export function CardChoice({ card, selected, disabled, onClick }: { card: Card; selected: boolean; disabled: boolean; onClick: () => void }) {
  return <button type="button" className={`card-choice zone-${card.color}`} aria-pressed={selected} disabled={disabled} onClick={onClick}>
    <span className="choice-top"><CardCode card={card} />{selected ? <Check size={20} /> : <Plus size={20} />}</span>
    <strong>{card.title}</strong>
  </button>
}

export function ZoneFilter({ value, onChange }: { value: Zone; onChange: (zone: Zone) => void }) {
  return <div className="zone-filter" role="group" aria-label="依顏色篩選">
    {zones.map(zone => <button key={zone} className={`zone-${zone}`} aria-pressed={value === zone} onClick={() => onChange(zone)}>
      <span aria-hidden="true">{palette[zone].symbol}</span> {palette[zone].name}
    </button>)}
  </div>
}

export function ToolRow({ card, onClick }: { card: Card; onClick: () => void }) {
  return <button className={`tool-row zone-${card.color}`} onClick={onClick}><CardCode card={card} /><strong>{card.title}</strong><ArrowRight size={17} aria-hidden="true" /></button>
}

export function FlipCard({ card, flipped, onFlip }: { card: Card; flipped: boolean; onFlip: () => void }) {
  return <button className={`flip zone-${card.color}${flipped ? ' flipped' : ''}`} onClick={onFlip} aria-label={flipped ? '翻回正面 ' + card.title : '查看保護功能 ' + card.title} aria-pressed={flipped}>
    <span className="flip-inner">
      <span className="flip-face" aria-hidden={flipped}>
        <CardCode card={card} /><strong>{card.title}</strong>
        <span className="flip-note"><RotateCcw size={14} /> 翻看保護功能</span>
      </span>
      <span className="flip-face flip-back" aria-hidden={!flipped}>
        <CardCode card={card} /><strong>保護功能</strong>
        <span>{card.description.replace(/^保護功能：/, '')}</span>
      </span>
    </span>
  </button>
}

export function SectionHeading({ icon, title, description }: { icon: ReactNode; title: string; description: string }) {
  return <div className="section-heading">
    <span className="section-icon" aria-hidden="true">{icon}</span>
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
  </div>
}
