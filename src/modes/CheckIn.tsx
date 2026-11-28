import { useState } from 'react'
import { Check, Circle, Compass, ScanLine } from 'lucide-react'
import { bodyCards, palette, toolsFor, type Card, type Zone, zones } from '../data/cards'
import { CardChoice, SectionHeading, Strength, ToolRow } from '../components/Cards'

export function CheckIn({ onTool }: { onTool: (card: Card) => void }) {
  const [zone, setZone] = useState<Zone | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [strength, setStrength] = useState(3)

  return <>
    <section className="hero check-in-stage" aria-labelledby="session-title" data-enter>
      <header className="check-in-intro">
        <p className="session-kicker">一對一會談 <span aria-hidden="true">／</span> 60 張牌卡</p>
        <h1 id="session-title">創傷知情<br />情緒牌卡</h1>
        <p className="session-lead">從現在的感覺開始。<br />選個接近的顏色，也可以留白。</p>
      </header>
      <section className="app-frame zone-section" aria-labelledby="zone-heading">
        <div className="stage-heading">
          <h2 id="zone-heading">四色電量報到</h2>
          <span>選擇現在的電量</span>
        </div>
        <div className="zone-grid">
          {zones.map(color => {
            const item = palette[color]
            return <button key={color} className={`zone-tile zone-${color}`} aria-pressed={zone === color} onClick={() => setZone(color)}>
              <span className="zone-symbol" aria-hidden="true">{item.symbol}</span>
              <span className="zone-indicator" aria-hidden="true">{zone === color ? <Check size={20} /> : <Circle size={20} strokeWidth={1.6} />}</span>
              <span className="zone-tile-label">{item.label}</span>
              <strong>{item.metaphor}</strong>
              <span className="zone-hint">{item.hint}</span>
            </button>
          })}
        </div>
      </section>
    </section>

    <div className="check-in-lower">
      <section className="panel body-panel">
        <div className="section-bar">
          <SectionHeading icon={<ScanLine size={20} />} title="身體雷達" description="選 1–2 張最接近的身體感覺，也可以先留白。" />
          <span className="selection-count" role="status">已選 {selected.length} / 2</span>
        </div>
        {selected.length > 0 && <div className="check-in-details">
          {bodyCards.filter(card => selected.includes(card.id)).map(card => <p key={card.id}><strong>{card.title}</strong> {card.description}</p>)}
          <Strength title="目前身體感覺" value={strength} onChange={setStrength} />
        </div>}
        <div className="body-grid">
          {bodyCards.map(card => <CardChoice key={card.id} card={card} selected={selected.includes(card.id)} disabled={selected.length === 2 && !selected.includes(card.id)} onClick={() => {
            setSelected(current => current.includes(card.id) ? current.filter(id => id !== card.id) : [...current, card.id])
          }} />)}
        </div>
      </section>
      <section className="panel recommendation">
        <SectionHeading icon={<Compass size={20} />} title="調節工具" description={zone && zone !== 'green' ? `從${palette[zone].name}的 5 張工具卡裡挑一張。` : ''} />
        {zone && zone !== 'green' ? <div className="tool-list">{toolsFor(zone).map(card => <ToolRow key={card.id} card={card} onClick={() => onTool(card)} />)}</div>
          : <div className="empty-state">
            <p>{zone === 'green' ? '可以照現在的步調，繼續這次會談。' : '選擇紅、黃或藍區後，這裡會列出對應的調節卡。'}</p>
          </div>}
      </section>
    </div>
  </>
}
