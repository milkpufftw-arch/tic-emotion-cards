import { useState } from 'react'
import { ArrowDown, AudioLines, Check, SlidersHorizontal } from 'lucide-react'
import { bodyCards, palette, toolsFor, type Card, type Zone, zones } from '../data/cards'
import { CardChoice, CoverArt, SectionHeading, Strength, ToolCard } from '../components/Cards'

export function CheckIn({ zone, onZone, selected, onSelect, onTool }: {
  zone: Zone | null
  onZone: (zone: Zone) => void
  selected: number[]
  onSelect: (ids: number[]) => void
  onTool: (card: Card) => void
}) {
  const [strength, setStrength] = useState(3)
  const mix = zone && zone !== 'green' ? toolsFor(zone) : []

  return <>
    <section className={`studio zone-${zone ?? 'green'}`} aria-labelledby="studio-title">
      <div className="studio-copy">
        <p className="studio-label"><span aria-hidden="true" /> SIGNAL FM</p>
        <h1 id="studio-title">今日氛圍<span aria-hidden="true">.</span></h1>
        <p>現在的你，聽起來像什麼？<br />挑一張接近的專輯，也可以先留白。</p>
        <a className="studio-link" href="#atmospheres"><ArrowDown size={17} aria-hidden="true" /> 選擇氛圍</a>
      </div>
      <div className="studio-art" aria-hidden="true">
        <span className="vinyl"><span className="vinyl-label"><span>SIGNAL</span><i /><span>FM</span></span></span>
      </div>
    </section>
    <section id="atmospheres" className="shelf" aria-labelledby="atmosphere-title">
      <div className="shelf-heading"><h2 id="atmosphere-title">挑一張氛圍專輯</h2><p>四種頻道，照你的步調</p></div>
      <div className="zone-grid">
        {zones.map((color, index) => {
          const item = palette[color]
          return <button type="button" key={color} className={`zone-album zone-${color}`} aria-pressed={zone === color} onClick={() => onZone(color)}>
            <CoverArt color={color} variant={index} />
            <span className="zone-tag"><span aria-hidden="true">{item.symbol}</span> {item.name}</span>
            <span className="zone-select-mark" aria-hidden="true">{zone === color && <Check size={17} />}</span>
            <span className="zone-caption"><strong>{item.metaphor}</strong><small>{item.hint}</small></span>
          </button>
        })}
      </div>
    </section>
    <section className="shelf" aria-label="混音調節鈕">
      <SectionHeading icon={<SlidersHorizontal size={21} />} title="混音調節鈕" description="選一個現在願意試試看的方法。" />
      {mix.length ? <div className="tool-grid">{mix.map(card => <ToolCard key={card.id} card={card} onClick={() => onTool(card)} />)}</div>
        : <p className="empty-state">{zone === 'green' ? '可以照現在的節奏，繼續聽一會兒。' : '選擇紅、黃或藍區後，這裡會出現同頻的工具。'}</p>}
    </section>
    <section className="shelf body-panel" aria-label="身體訊號音軌">
      <div className="section-bar">
        <SectionHeading icon={<AudioLines size={21} />} title="身體訊號音軌" description="挑 1–2 個現在最明顯的感覺。" />
        <span className="selection-count" role="status">已選 {selected.length} / 2</span>
      </div>
      {selected.length > 0 && <div className="check-in-details">
        {bodyCards.filter(card => selected.includes(card.id)).map(card => <p key={card.id}><strong>{card.title}</strong> {card.description}</p>)}
        <Strength title="身體訊號" value={strength} onChange={setStrength} />
      </div>}
      <div className="body-grid">{bodyCards.map(card => <CardChoice key={card.id} card={card} selected={selected.includes(card.id)} disabled={selected.length === 2 && !selected.includes(card.id)} onClick={() => {
        onSelect(selected.includes(card.id) ? selected.filter(id => id !== card.id) : [...selected, card.id])
      }} />)}</div>
    </section>
  </>
}
