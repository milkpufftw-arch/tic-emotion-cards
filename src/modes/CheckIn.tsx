import { useId, useState } from 'react'
import { ArrowDown, AudioLines, Check, Headphones, SlidersHorizontal } from 'lucide-react'
import { checkInBodyCards, palette, toolsFor, type Card, type Zone, zones } from '../data/cards'
import { bodyAuditions, zoneAuditions, type AuditionId } from '../data/auditions'
import type { AmbientAudio } from '../lib/ambient'
import { AuditionControls } from '../components/AuditionControls'
import { CheckInPlaylist } from '../components/CheckInPlaylist'
import { CardChoice, CoverArt, SectionHeading, Strength, ToolCard } from '../components/Cards'

const starterIds = [61, 2, 63, 65, 66, 16]
const starters = starterIds.flatMap(id => checkInBodyCards.filter(card => card.id === id))
const otherSignals = checkInBodyCards.filter(card => !starterIds.includes(card.id))

export function CheckIn({ zone, onZone, selected, onSelect, onTool, audio }: {
  zone: Zone | null
  onZone: (zone: Zone) => void
  selected: number[]
  onSelect: (ids: number[]) => void
  onTool: (card: Card) => void
  audio: AmbientAudio
}) {
  const [strength, setStrength] = useState(3)
  const [showAll, setShowAll] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [auditionEnabled, setAuditionEnabled] = useState(false)
  const [trial, setTrial] = useState<{ source: 'zone' | number; options: readonly AuditionId[]; current: AuditionId } | null>(null)
  const signalGridId = useId()
  const mix = zone && zone !== 'green' ? toolsFor(zone) : []
  const selectedCards = checkInBodyCards.filter(card => selected.includes(card.id))
  const visibleCards = [...starters, ...otherSignals.filter(card => showAll || selected.includes(card.id))]

  function listen(source: 'zone' | number, options: readonly [AuditionId, ...AuditionId[]] | undefined) {
    if (!auditionEnabled) return
    if (!options) {
      audio.stopAudition()
      setTrial(null)
      return
    }
    const [current] = options
    setTrial({ source, options, current })
    audio.playAudition(current)
  }

  function chooseBody(card: Card) {
    if (selected.includes(card.id)) {
      onSelect(selected.filter(id => id !== card.id))
      if (trial?.source === card.id) listen(card.id, undefined)
    } else if (selected.length < 2) {
      onSelect([...selected, card.id])
      listen(card.id, bodyAuditions[card.id])
    }
  }

  function controls(section: 'zone' | 'body') {
    if (!trial || (trial.source === 'zone' ? 'zone' : 'body') !== section) return null
    return <AuditionControls options={trial.options} current={trial.current} audio={audio} onPlay={id => {
      setTrial({ ...trial, current: id })
      audio.playAudition(id)
    }} />
  }

  function toggleSkip() {
    if (!skipped) {
      audio.stopAudition()
      setTrial(null)
      onSelect([])
      setStrength(3)
      setShowAll(false)
    }
    setSkipped(!skipped)
  }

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
      <div className="audition-opt-in">
        <button type="button" className="secondary" role="switch" aria-checked={auditionEnabled} aria-label="聲音試聽" onClick={() => {
          if (auditionEnabled) {
            audio.stopAudition()
            setTrial(null)
          }
          setAuditionEnabled(!auditionEnabled)
        }}><Headphones size={18} aria-hidden="true" /> 聲音試聽 · {auditionEnabled ? '開啟' : '關閉'}</button>
        <p>開啟後，點選專輯或有試聽標示的牌，就能聽一小段。</p>
      </div>
      <div className="zone-grid">
        {zones.map((color, index) => {
          const item = palette[color]
          return <button type="button" key={color} className={`zone-album zone-${color}`} aria-pressed={zone === color} onClick={() => {
            onZone(color)
            listen('zone', zoneAuditions[color])
          }}>
            <CoverArt zone={color} variant={index} />
            <span className="zone-tag"><span aria-hidden="true">{item.symbol}</span> {item.name}</span>
            <span className="zone-select-mark" aria-hidden="true">{zone === color && <Check size={17} />}</span>
            <span className="zone-caption"><strong>{item.metaphor}</strong><small>{item.hint}</small></span>
          </button>
        })}
      </div>
      {controls('zone')}
    </section>
    <section className="shelf" aria-label="混音調節鈕">
      <SectionHeading icon={<SlidersHorizontal size={21} />} title="混音調節鈕" description="選一個現在願意試試看的方法。" />
      {mix.length ? <div className="tool-grid">{mix.map(card => <ToolCard key={card.id} card={card} onClick={() => onTool(card)} />)}</div>
        : <p className="empty-state">{zone === 'green' ? '可以照現在的節奏，繼續聽一會兒。' : '選擇紅、黃或藍區後，這裡會出現同頻的工具。'}</p>}
    </section>
    <section className="shelf body-panel" aria-label="身體訊號音軌">
      <div className="section-bar">
        <SectionHeading icon={<AudioLines size={21} />} title="身體訊號音軌" description="有哪張像你現在的感覺？可以選 1–2 張。" />
        {!skipped && <span className="selection-count" role="status">已選 {selected.length} / 2</span>}
      </div>
      <div className="body-choice-actions">
        {!skipped && <button type="button" className="secondary" aria-expanded={showAll} aria-controls={signalGridId} onClick={() => setShowAll(value => !value)}>
          {showAll ? '收起' : '看全部'}
        </button>}
        <button type="button" className="text-button" aria-controls={signalGridId} onClick={toggleSkip}>
          {skipped ? '回到選牌' : '先留白'}
        </button>
        {skipped && <p role="status">這裡先留白。</p>}
      </div>
      {selected.length > 0 && <div className="check-in-details">
        {selectedCards.map(card => <p key={card.id}><strong>{card.title}</strong> {card.description}</p>)}
        <Strength title="身體訊號" value={strength} onChange={setStrength} />
      </div>}
      {controls('body')}
      <div className="body-grid" id={signalGridId} hidden={skipped}>
        {!skipped && visibleCards.map(card => <CardChoice key={card.id} card={card} selected={selected.includes(card.id)}
          disabled={selected.length >= 2 && !selected.includes(card.id)} note={auditionEnabled && bodyAuditions[card.id] ? '可試聽' : undefined}
          onClick={() => chooseBody(card)} />)}
      </div>
    </section>
    <CheckInPlaylist recent={trial?.current} />
  </>
}
