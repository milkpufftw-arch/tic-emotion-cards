import { useState, type ReactNode } from 'react'
import { Check, CircleAlert, Download, Headphones, Heart, Play, Plus, RotateCcw, Square } from 'lucide-react'
import { auditions, auditionsForCard } from '../data/auditions'
import { cardNumber, palette, type Card, type Zone, zones } from '../data/cards'
import { useLibrary } from '../lib/library'

type CoverArtProps = { card: Card; eager?: boolean } | { zone: Zone; variant: number }

export function CoverArt(props: CoverArtProps) {
  const isTrack = 'card' in props
  const color = isTrack ? props.card.color : props.zone
  const variant = isTrack ? props.card.id : props.variant
  const filename = isTrack ? cardNumber(props.card) : `zone-${props.zone}`
  const src = `${import.meta.env.BASE_URL}covers/${filename}.jpg`
  const [failedSource, setFailedSource] = useState<string | null>(null)
  const failed = failedSource === src

  return <span className={`cover-art cover-${color} cover-variant-${variant % 4}${failed ? ' cover-fallback' : ''}`} aria-hidden="true">
    <span className="cover-geometry">
      <i className="cover-ring" /><i className="cover-wave" /><b className="cover-shape">{palette[color].symbol}</b>
    </span>
    {!failed && <img key={src} className="cover-image" src={src} alt=""
      loading={isTrack && !props.eager ? 'lazy' : 'eager'} onError={() => setFailedSource(src)} />}
  </span>
}

export function CardCode({ card }: { card: Card }) {
  return <span className="card-code"><span aria-hidden="true">{palette[card.color].symbol}</span> TRACK {cardNumber(card)}</span>
}

export function CardActions({ card }: { card: Card }) {
  const { favorites, toggleFavorite, exportPoster, exporting, audio, lastAudition, playPreview } = useLibrary()
  const saved = favorites.some(favorite => favorite.card.id === card.id)
  const number = cardNumber(card)
  const [clip] = auditionsForCard(card.id)
  const ownsAudition = lastAudition?.source === card.id
  const active = ownsAudition && !!(audio.auditionLoading || audio.auditionPlaying)
  const error = ownsAudition ? audio.auditionError : ''
  return <div className="card-actions">
    {clip && <button type="button" className="icon-button card-audition-button" aria-pressed={active}
      aria-label={`${active ? '停止試聽' : '試聽'} TRACK ${number} ${card.title}`}
      title={error || (active ? '停止試聽' : `試聽《${auditions[clip].title}》`)} onClick={event => {
        event.stopPropagation()
        if (active) audio.stopAudition()
        else playPreview(card.id, clip)
      }}>{active ? <Square size={15} aria-hidden="true" /> : error ? <CircleAlert size={16} aria-hidden="true" /> : <Headphones size={16} aria-hidden="true" />}</button>}
    <button type="button" className="icon-button favorite-button" aria-label={`收藏 TRACK ${number} ${card.title}`} aria-pressed={saved} onClick={event => {
      event.stopPropagation()
      toggleFavorite(card)
    }}><Heart size={16} fill={saved ? 'currentColor' : 'none'} /></button>
    <button type="button" className="icon-button" aria-label={`下載 TRACK ${number} ${card.title}`} disabled={exporting} onClick={event => {
      event.stopPropagation()
      exportPoster(<TrackPoster card={card} />, `SIGNAL-FM-TRACK-${number}.png`)
    }}><Download size={16} /></button>
  </div>
}

function TrackPoster({ card }: { card: Card }) {
  return <div className={`png-poster track-poster zone-${card.color}`}>
    <p className="poster-brand">SIGNAL FM</p>
    <div className="poster-contour"><CoverArt card={card} eager /></div>
    <CardCode card={card} />
    <h2>{card.title}</h2>
    <p className="poster-quote">{card.description}</p>
  </div>
}

export function Strength({ title, value, onChange }: { title: string; value: number; onChange: (value: number) => void }) {
  return <label className="strength">
    <span>感受強度 <strong>{value} / 5</strong></span>
    <input aria-label={title + '的感受強度'} type="range" min={1} max={5} value={value} onChange={event => onChange(Number(event.target.value))} />
  </label>
}

export function CardChoice({ card, selected, disabled, onClick }: { card: Card; selected: boolean; disabled: boolean; onClick: () => void }) {
  return <article className={`album-card zone-${card.color}`}>
    <button type="button" className="album-select card-choice" aria-pressed={selected} disabled={disabled} onClick={onClick}>
      <CoverArt card={card} />
      <CardCode card={card} />
      <span className="album-caption"><strong>{card.title}</strong><span aria-hidden="true">{selected ? <Check size={17} /> : <Plus size={17} />}</span></span>
    </button>
    <CardActions card={card} />
  </article>
}

export function ZoneFilter({ value, onChange }: { value: Zone; onChange: (zone: Zone) => void }) {
  return <div className="zone-filter" role="group" aria-label="依顏色篩選">
    {zones.map(zone => <button key={zone} className={`zone-${zone}`} aria-pressed={value === zone} onClick={() => onChange(zone)}>
      <span aria-hidden="true">{palette[zone].symbol}</span> {palette[zone].name}
    </button>)}
  </div>
}

export function ToolCard({ card, onClick }: { card: Card; onClick: () => void }) {
  return <article className={`album-card zone-${card.color}`}>
    <button type="button" className="album-select tool-card" onClick={onClick}>
      <CoverArt card={card} />
      <CardCode card={card} />
      <span className="album-caption"><strong>{card.title}</strong><Play size={15} aria-hidden="true" /></span>
    </button>
    <CardActions card={card} />
  </article>
}

const interactiveCards = new Set([41, 42, 43, 46, 47])

export function RecordCard({ card, onTool, details }: { card: Card; onTool: (card: Card) => void; details?: ReactNode }) {
  const [flipped, setFlipped] = useState(false)
  const backLabel = card.category === 'body' ? '身體訊號說明' : card.category === 'emotion' ? '保護功能' : '調節步驟'
  return <article className={`record-card album-card zone-${card.color}${flipped ? ' flipped' : ''}`}>
    <div className="record-surface">
      <div className="flip-inner">
        <div className="flip-face" aria-hidden={flipped}>
          <CoverArt card={card} />
          <CardCode card={card} />
          <strong className="record-title">{card.title}</strong>
        </div>
        <div className="flip-face flip-back" aria-hidden={!flipped}>
          <CardCode card={card} />
          <strong className="record-title">{card.title}</strong>
          <p className="back-label">{backLabel}</p>
          <p>{card.description.replace(/^保護功能：/, '')}</p>
        </div>
      </div>
      <div className="record-control">
        {flipped && interactiveCards.has(card.id) && <button className="secondary launch-tool" onClick={event => {
          event.stopPropagation()
          onTool(card)
        }}><Play size={15} /> 啟動工具</button>}
        <button type="button" className="flip-toggle" aria-label={(flipped ? '翻回封面 ' : '翻面 ') + card.title} aria-pressed={flipped} onClick={() => setFlipped(value => !value)}>
          <RotateCcw size={14} aria-hidden="true" /> {flipped ? '封面' : '翻面'}
        </button>
      </div>
      <CardActions card={card} />
    </div>
    {details}
  </article>
}

export function SectionHeading({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return <div className="section-heading">
    <span className="section-icon" aria-hidden="true">{icon}</span>
    <div><h2>{title}</h2>{description && <p>{description}</p>}</div>
  </div>
}
