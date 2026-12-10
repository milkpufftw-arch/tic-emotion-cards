import { useState } from 'react'
import { ArrowRight, ListMusic, Plus, X } from 'lucide-react'
import { bodyCards, cards, emotionCards, toolsFor, type Card, type Zone } from '../data/cards'
import { CardChoice, RecordCard, Strength, ToolCard, ZoneFilter } from '../components/Cards'
import { Dialog } from '../components/Dialog'
import { useLibrary } from '../lib/library'

const steps = [
  { title: '片頭', subtitle: '當時發生的事', group: null },
  { title: '身體訊號音軌', subtitle: '挑 1–2 個當時最明顯的感覺。', group: 'body' },
  { title: '情緒單曲', subtitle: '點一下卡片翻面，看背後的保護機制。', group: 'emotion' },
  { title: '混音調節鈕', subtitle: '選一個現在願意試試看的方法。', group: 'tool' },
] as const

const pickerTitles = { body: '選擇身體訊號', emotion: '選擇情緒單曲', tool: '選擇混音工具' }
type Group = keyof typeof pickerTitles

export function Timeline({ bodyIds, onBody, onTool }: { bodyIds: number[]; onBody: (ids: number[]) => void; onTool: (card: Card) => void }) {
  const { audio, lastAudition } = useLibrary()
  const [event, setEvent] = useState('')
  const [chosen, setChosen] = useState<Record<'emotion' | 'tool', number[]>>({ emotion: [], tool: [] })
  const [strength, setStrength] = useState<Record<number, number>>({})
  const [picker, setPicker] = useState<Group | null>(null)
  const [zone, setZone] = useState<Zone>('red')
  const selection = { ...chosen, body: bodyIds }

  function toggle(group: Group, id: number) {
    const list = selection[group]
    const removing = list.includes(id)
    if (!removing && list.length === 2) return
    const next = removing ? list.filter(value => value !== id) : [...list, id]
    if (removing) {
      setStrength(current => ({ ...current, [id]: 3 }))
      if (lastAudition?.source === id) audio.stopAudition()
    }
    if (group === 'body') onBody(next)
    else setChosen(current => ({ ...current, [group]: next }))
  }

  const available = picker === 'body' ? bodyCards : picker === 'emotion' ? emotionCards.filter(card => card.color === zone) : toolsFor(zone)

  function closePicker() {
    audio.stopAudition()
    setPicker(null)
  }

  return <>
    <header className="mode-intro">
      <span className="mode-icon"><ListMusic size={29} aria-hidden="true" /></span>
      <h1>單曲時間軸</h1><p>把那段經過排成幾首單曲。想從哪裡開始都可以。</p>
    </header>
    <div className="timeline-grid">
      {steps.map((step, index) => {
        const group = step.group
        const items = group ? selection[group].map(id => cards.find(card => card.id === id)!) : []
        return <section className="panel timeline-step" key={step.title}>
          <div className="step-top"><span>0{index + 1}</span>{index < steps.length - 1 && <ArrowRight size={18} aria-hidden="true" />}</div>
          <h2>{step.title}</h2>
          <p>{group === null ? <label htmlFor="timeline-event">{step.subtitle}</label> : step.subtitle}</p>
          {group === null ? <textarea id="timeline-event" placeholder="隨手記下，也可以留白。" rows={4} value={event} onChange={change => setEvent(change.target.value)} />
            : <div className="step-content">
              {items.map(card => <div className="timeline-track" key={card.id}>
                {group === 'tool' ? <ToolCard card={card} onClick={() => onTool(card)} />
                  : <RecordCard card={card} onTool={onTool} details={group === 'emotion' && <Strength title={card.title} value={strength[card.id] ?? 3} onChange={value => setStrength(current => ({ ...current, [card.id]: value }))} />} />}
                <button className="icon-button remove-card" aria-label={'移除 ' + card.title} onClick={() => toggle(group, card.id)}><X size={16} /></button>
              </div>)}
              <button className="secondary pick-button" onClick={() => { audio.stopAudition(); setZone('red'); setPicker(group) }}><Plus size={17} />{pickerTitles[group]}</button>
            </div>}
        </section>
      })}
    </div>
    {picker && <Dialog title={pickerTitles[picker]} variant="wide" onClose={closePicker}>
      <p className="dialog-hint">可以選 1–2 張，也可以留白。已選 {selection[picker].length} / 2</p>
      {picker !== 'body' && <ZoneFilter value={zone} onChange={color => { audio.stopAudition(); setZone(color) }} />}
      <div className="picker-grid">
        {available.map(card => <CardChoice key={card.id} card={card} selected={selection[picker].includes(card.id)} disabled={selection[picker].length >= 2 && !selection[picker].includes(card.id)} onClick={() => toggle(picker, card.id)} />)}
      </div>
      <div className="dialog-actions"><button className="primary" onClick={closePicker}>完成選擇</button></div>
    </Dialog>}
  </>
}
