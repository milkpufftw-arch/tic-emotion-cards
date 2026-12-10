import { useState } from 'react'
import { Link2 } from 'lucide-react'
import { auditions, auditionsForCard, zoneAuditions, type AuditionId } from '../data/auditions'
import { cardNumber, checkInBodyCards, emotionCards, toolCards, zones } from '../data/cards'
import { radioTracks } from '../lib/ambient'
import { copyText } from '../lib/download'
import { createListeningUrl, externalTrackUrl, listeningTrackToken, parseExternalTrack, parseListeningTrackToken, type ListeningTrack } from '../lib/listening-link'
import { SectionHeading } from './Cards'

type Moment = { track: ListeningTrack; keep: boolean } | null

const cardGroups = [
  { label: '身體訊號', cards: checkInBodyCards },
  { label: '情緒單曲', cards: emotionCards },
  { label: '調節工具', cards: toolCards },
].map(({ label, cards }) => ({ label, options: cards.flatMap(card => {
  const [id] = auditionsForCard(card.id)
  return id ? [{ id, title: `TRACK ${cardNumber(card)} · ${auditions[id].title}` }] : []
}) }))
const cardTracks = new Set(cardGroups.flatMap(group => group.options.map(option => option.id)))
const extraTracks = Object.values(zoneAuditions).flat().filter(id => !cardTracks.has(id))

function MomentField({ title, value, recent, onChange }: {
  title: string
  value: Moment
  recent: AuditionId | undefined
  onChange: (value: Moment) => void
}) {
  const [paste, setPaste] = useState(false)
  const [input, setInput] = useState('')
  const [invalid, setInvalid] = useState(false)
  const token = value ? listeningTrackToken(value.track) : ''
  const external = value ? externalTrackUrl(value.track) : null

  function choose(track: ListeningTrack | null) {
    setInvalid(false)
    onChange(track ? { track, keep: true } : null)
  }

  function addLink() {
    const track = parseExternalTrack(input)
    if (track) {
      choose(track)
      setPaste(false)
      setInput('')
    } else setInvalid(true)
  }

  return <fieldset className="playlist-moment">
    <legend>{title}</legend>
    <select aria-label="選擇曲目" value={token} onChange={event => choose(parseListeningTrackToken(event.target.value))}>
      <option value="">先留白</option>
      {cardGroups.map(({ label, options }) => <optgroup key={label} label={label}>
        {options.map(({ id, title }) => <option key={id} value={`audition:${id}`}>{title}</option>)}
      </optgroup>)}
      <optgroup label="四色氛圍試聽">
        {extraTracks.map(id => <option key={id} value={`audition:${id}`}>{auditions[id].title}</option>)}
      </optgroup>
      <optgroup label="四色電台">
        {zones.map(zone => <option key={zone} value={`radio:${zone}`}>{radioTracks[zone].name}</option>)}
      </optgroup>
      {external && <option value={token}>{value?.track.kind === 'youtube' ? 'YouTube 曲目' : 'Spotify 曲目'}</option>}
    </select>
    <div className="playlist-moment-actions">
      {recent && <button type="button" className="text-button" onClick={() => choose({ kind: 'audition', id: recent })}>選剛才的聲音</button>}
      <button type="button" className="text-button" aria-expanded={paste} onClick={() => { setPaste(!paste); setInvalid(false) }}>貼上歌曲連結</button>
    </div>
    {paste && <div className="playlist-link-entry">
      <label>YouTube 或 Spotify 網址
        <input inputMode="url" value={input} onChange={event => { setInput(event.target.value); setInvalid(false) }} />
      </label>
      <button type="button" className="secondary" onClick={addLink}>加入曲目</button>
      {invalid && <p role="status">請貼上單一 YouTube 或 Spotify 曲目的網址。</p>}
    </div>}
    {external && <p className="playlist-external-url">{external}</p>}
    {value && <label className="playlist-keep">
      <input type="checkbox" checked={value.keep} onChange={event => onChange({ ...value, keep: event.target.checked })} /> 帶走這首
    </label>}
  </fieldset>
}

export function CheckInPlaylist({ recent }: { recent?: AuditionId }) {
  const [before, setBefore] = useState<Moment>(null)
  const [after, setAfter] = useState<Moment>(null)
  const [copied, setCopied] = useState<{ url: string; ok: boolean } | null>(null)
  const saved = [before, after].flatMap(moment => moment?.keep ? [moment.track] : [])
  const url = saved.length ? createListeningUrl(new URL(window.location.href), saved) : ''

  async function share() {
    const ok = await copyText(url)
    setCopied({ url, ok })
  }

  return <section className="shelf" aria-label="帶走今天的歌">
    <SectionHeading icon={<Link2 size={21} />} title="帶走今天的歌" description="選一首像剛來時的你，或留一首給現在的自己。" />
    <div className="playlist-moments">
      <MomentField title="會談前的感覺" value={before} recent={recent} onChange={setBefore} />
      <MomentField title="會談後的感覺" value={after} recent={recent} onChange={setAfter} />
    </div>
    <div className="playlist-share">
      <button type="button" className="primary" disabled={!url} onClick={() => { void share() }}>複製回聽連結</button>
      {copied?.url === url && <div>
        <p role="status">{copied.ok ? '已複製回聽連結。' : '可選取下方網址手動複製。'}</p>
        <input aria-label="回聽網址" readOnly value={url} onFocus={event => event.target.select()} />
      </div>}
    </div>
  </section>
}
