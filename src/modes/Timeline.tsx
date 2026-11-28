import { useState } from 'react'
import { ArrowRight, Plus, X } from 'lucide-react'
import { bodyCards, cards, emotionCards, toolsFor, type Card, type Zone } from '../data/cards'
import { CardChoice, CardCode, FlipCard, Strength, ToolRow, ZoneFilter } from '../components/Cards'
import { Dialog } from '../components/Dialog'

const steps = [
  { title: '起點', subtitle: '觸發事件', group: null },
  { title: '第一站', subtitle: '身體雷達', group: 'body' },
  { title: '第二站', subtitle: '情緒與強度', group: 'emotion' },
  { title: '第三站', subtitle: '改寫劇本・調節工具', group: 'tool' },
] as const

const pickerTitles = { body: '選擇身體卡', emotion: '選擇情緒卡', tool: '選擇調節工具卡' }
type Group = keyof typeof pickerTitles

export function Timeline({ onTool }: { onTool: (card: Card) => void }) {
  const [event, setEvent] = useState('')
  const [chosen, setChosen] = useState<Record<Group, number[]>>({ body: [], emotion: [], tool: [] })
  const [strength, setStrength] = useState<Record<number, number>>({})
  const [flipped, setFlipped] = useState<Record<number, boolean>>({})
  const [picker, setPicker] = useState<Group | null>(null)
  const [zone, setZone] = useState<Zone>('red')

  const toggle = (group: Group, id: number) => {
    const list = chosen[group]
    if (list.includes(id)) {
      setChosen({ ...chosen, [group]: list.filter(value => value !== id) })
      setFlipped({ ...flipped, [id]: false })
      setStrength({ ...strength, [id]: 3 })
    } else if (list.length < 2) {
      setChosen({ ...chosen, [group]: [...list, id] })
    }
  }

  const available = picker === 'body' ? bodyCards : picker === 'emotion' ? emotionCards.filter(card => card.color === zone) : toolsFor(zone)

  return <>
    <header className="intro simple-intro">
      <h1>慢動作時間軸排牌板</h1>
      <p>把事情拆成幾站，想從哪裡開始都可以。</p>
    </header>
    <div className="timeline-grid">
      {steps.map((step, index) => {
        const group = step.group
        const items = group ? chosen[group].map(id => cards.find(card => card.id === id)!) : []

        return <section className="panel timeline-step" key={step.title}>
          <div className="step-top"><span>0{index + 1}</span>{index < steps.length - 1 && <ArrowRight size={17} aria-hidden="true" />}</div>
          <h2>{step.title}</h2>
          <p>{group === null ? <label htmlFor="timeline-event">{step.subtitle}</label> : step.subtitle}</p>

          {group === null ? <textarea id="timeline-event" placeholder="例如：老師當眾罵我" rows={5} value={event} onChange={change => setEvent(change.target.value)} />
            : <div className="step-content">
              {items.map(card => <article key={card.id} className={`step-card zone-${card.color}`}>
                <button className="icon-button remove-card" aria-label={'移除 ' + card.title} onClick={() => toggle(group, card.id)}><X size={16} /></button>
                {group === 'emotion' ? <>
                  <FlipCard card={card} flipped={!!flipped[card.id]} onFlip={() => setFlipped({ ...flipped, [card.id]: !flipped[card.id] })} />
                  <Strength title={card.title} value={strength[card.id] ?? 3} onChange={value => setStrength({ ...strength, [card.id]: value })} />
                </> : group === 'tool' ? <ToolRow card={card} onClick={() => onTool(card)} />
                  : <div className="body-detail"><CardCode card={card} /><strong>{card.title}</strong><p>{card.description}</p></div>}
              </article>)}
              <button className="secondary btn pick-button" onClick={() => { setZone('red'); setPicker(group) }}><Plus size={17} />{pickerTitles[group]}</button>
            </div>}
        </section>
      })}
    </div>
    {picker && <Dialog title={pickerTitles[picker]} wide onClose={() => setPicker(null)}>
      <p className="dialog-hint">可以選 1–2 張，也可以留白。已選 {chosen[picker].length} / 2</p>
      {picker !== 'body' && <ZoneFilter value={zone} onChange={setZone} />}
      <div className="picker-grid">
        {available.map(card => <CardChoice key={card.id} card={card} selected={chosen[picker].includes(card.id)} disabled={chosen[picker].length >= 2 && !chosen[picker].includes(card.id)} onClick={() => toggle(picker, card.id)} />)}
      </div>
      <div className="dialog-actions"><button className="primary btn" onClick={() => setPicker(null)}>完成選擇</button></div>
    </Dialog>}
  </>
}
