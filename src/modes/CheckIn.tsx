import { useState } from 'react'
import { Activity, BatteryMedium, Check, ChevronRight, ScanLine, Sparkles } from 'lucide-react'
import { bodyCards, palette, toolsFor, type Card, type Zone, zones } from '../data/cards'
import { CardChoice, SectionHeading, Strength, ToolRow } from '../components/Cards'

export function CheckIn({ onTool }: { onTool: (card: Card) => void }) {
  const [zone, setZone] = useState<Zone | null>(null)
  const [selected, setSelected] = useState<number[]>([])
  const [strength, setStrength] = useState(3)

  return <>
    <header className="intro check-in-intro">
      <div className="hero-content">
        <div className="eyebrow"><span /> 會談開場</div>
        <h1>四色電量報到</h1>
        <p>現在的你，電量大概在哪裡？<br />選一個接近的顏色，照自己的步調來就好。</p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-grid" /><div className="art-orbit" /><div className="art-orbit art-orbit-inner" />
        <div className="art-battery"><BatteryMedium size={48} strokeWidth={1.45} /></div>
        <span className="art-marker art-red">▲</span><span className="art-marker art-yellow">◆</span><span className="art-marker art-blue">▼</span><span className="art-marker art-green">●</span>
      </div>
    </header>

    <section className="zone-section" aria-label="現在的電量">
      <SectionHeading icon={<Activity size={19} />} title="選擇現在的電量" description="哪一個最接近你現在的感覺？" />
      <div className="zone-grid">
        {zones.map(color => {
          const item = palette[color]
          return <button key={color} className={`zone-tile zone-${color}`} aria-pressed={zone === color} onClick={() => setZone(color)}>
            <span className="zone-tile-top"><span className="zone-symbol" aria-hidden="true">{item.symbol}</span>{zone === color ? <Check size={17} /> : <ChevronRight size={16} />}</span>
            <span className="zone-tile-label">{item.label}</span>
            <strong>{item.metaphor}</strong>
            <span className="zone-hint">{item.hint}</span>
          </button>
        })}
      </div>
    </section>

    <div className="check-in-lower">
      <section className="panel body-panel">
        <SectionHeading icon={<ScanLine size={19} />} title="身體雷達" description="選 1–2 張最像現在的身體感覺，也可以先留白。" />
        <div className="body-grid">
          {bodyCards.map(card => <CardChoice key={card.id} card={card} selected={selected.includes(card.id)} disabled={selected.length === 2 && !selected.includes(card.id)} onClick={() => {
            setSelected(current => current.includes(card.id) ? current.filter(id => id !== card.id) : [...current, card.id])
          }} />)}
        </div>
        {selected.length > 0 && <div className="check-in-details">
          {bodyCards.filter(card => selected.includes(card.id)).map(card => <p key={card.id}><strong>{card.title}</strong> {card.description}</p>)}
          <Strength title="目前身體感覺" value={strength} onChange={setStrength} />
        </div>}
      </section>
      <section className="panel recommendation">
        <SectionHeading icon={<Sparkles size={19} />} title="調節工具" description={zone && zone !== 'green' ? `可以從${palette[zone].name}的工具裡，挑一項試試看。` : '給自己一點空間。'} />
        {zone && zone !== 'green' ? <div className="tool-list">{toolsFor(zone).map(card => <ToolRow key={card.id} card={card} onClick={() => onTool(card)} />)}</div>
          : <div className="empty-state"><span className="empty-icon" aria-hidden="true"><Sparkles size={22} /></span>
            <p>{zone === 'green' ? '現在的步調剛剛好，可以在這裡多待一會兒。' : '選擇紅、黃或藍區後，這裡會顯示可以試試看的工具。'}</p>
          </div>}
      </section>
    </div>
  </>
}
