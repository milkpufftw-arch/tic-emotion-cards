import { useRef, useState } from 'react'
import { Download, FileImage, Link2, ListMusic, Music2, Play, Plus, Radio, X } from 'lucide-react'
import { CardChoice, CardCode } from '../components/Cards'
import { Dialog } from '../components/Dialog'
import { palette, toolsFor, type Zone, zones } from '../data/cards'
import { useLibrary } from '../lib/library'
import { parseVideoId, youtubeLink, type Song } from '../lib/youtube'

export function Kit({ active }: { active: boolean }) {
  const [selected, setSelected] = useState<Partial<Record<Zone, number[]>>>({})
  const [custom, setCustom] = useState<Partial<Record<Zone, string>>>({})
  const [preview, setPreview] = useState(false)
  const [songs, setSongs] = useState<Song[]>([])
  const [songUrl, setSongUrl] = useState('')
  const [songTitle, setSongTitle] = useState('')
  const [songZone, setSongZone] = useState<Zone>('red')
  const [activeSong, setActiveSong] = useState<number | null>(null)
  const nextId = useRef(1)
  const { exporting, exportPoster, exportNotice } = useLibrary()

  const draftVideo = parseVideoId(songUrl)
  const currentSong = songs.find(song => song.id === activeSong)
  const playerId = active && !preview ? draftVideo ?? currentSong?.videoId : null
  const hasContent = songs.length > 0 || zones.some(zone => selected[zone]?.length || custom[zone]?.trim())

  function addSong() {
    if (!draftVideo || songs.length >= 4) return
    const id = nextId.current++
    setSongs(current => [...current, { id, videoId: draftVideo, title: songTitle.trim(), zone: songZone }])
    setActiveSong(id)
    setSongUrl('')
    setSongTitle('')
  }

  function deleteSong(id: number) {
    setSongs(current => current.filter(song => song.id !== id))
    if (activeSong === id) setActiveSong(null)
  }

  const poster = <div className="png-poster kit-poster">
    <p className="poster-brand">SIGNAL FM</p>
    <h2>我的急救歌單</h2>
    <div className="poster-spectrum" aria-hidden="true"><i /><i /><i /><i /></div>
    {zones.map(zone => {
      const items = toolsFor(zone).filter(card => selected[zone]?.includes(card.id))
      const note = custom[zone]?.trim()
      return <section className={`poster-track zone-${zone}`} key={zone}>
        <h3><span aria-hidden="true">{palette[zone].symbol}</span> {palette[zone].metaphor}</h3>
        {items.map(card => <div className="export-item" key={card.id}><CardCode card={card} /><p>{card.title}</p></div>)}
        {note && <p className="export-note">{note}</p>}
      </section>
    })}
    {songs.length > 0 && <section className="poster-songs">
      <h3>我的代表歌</h3>
      {songs.map(song => <div className={`poster-song zone-${song.zone}`} key={song.id}>
        <span className="poster-song-symbol">{palette[song.zone].symbol}</span>
        <div><strong>♪ {song.title || 'YouTube 點播'}</strong><p>{youtubeLink(song.videoId)}</p></div>
      </div>)}
    </section>}
  </div>

  return <>
    <header className="mode-intro">
      <span className="mode-icon"><ListMusic size={29} aria-hidden="true" /></span>
      <h1>我的急救歌單</h1><p>挑幾首用得上的調節單曲，也可以放進一首自己的歌。</p>
    </header>
    <div className="kit-grid">
      {zones.map(zone => {
        const ids = selected[zone] ?? []
        return <section className={`panel kit-zone zone-${zone}`} key={zone}>
          <div className="kit-zone-heading"><span aria-hidden="true">{palette[zone].symbol}</span><h2>{palette[zone].metaphor}</h2><span>{ids.length} / 2</span></div>
          <div className="kit-choices">{toolsFor(zone).map(card => <CardChoice key={card.id} card={card} selected={ids.includes(card.id)} disabled={ids.length === 2 && !ids.includes(card.id)} onClick={() => {
            setSelected({ ...selected, [zone]: ids.includes(card.id) ? ids.filter(id => id !== card.id) : [...ids, card.id] })
          }} />)}</div>
          <label className="custom-label"><span><Plus size={16} aria-hidden="true" /> 空白自訂卡</span>
            <textarea rows={2} maxLength={100} placeholder="寫下一個自己的方法" aria-label={palette[zone].name + '空白自訂卡'} value={custom[zone] ?? ''} onChange={event => setCustom({ ...custom, [zone]: event.target.value })} />
          </label>
        </section>
      })}
    </div>
    <section className="panel youtube-section" aria-labelledby="youtube-title">
      <div className="section-heading"><span className="section-icon" aria-hidden="true"><Music2 size={22} /></span>
        <div><h2 id="youtube-title">我的代表歌 / 急救點播</h2><p>貼上有效連結後會連線到 YouTube 預覽。歌曲名稱與標記只留在本頁。</p></div>
        <span className="selection-count">{songs.length} / 4</span>
      </div>
      <form className="song-form" onSubmit={event => { event.preventDefault(); addSong() }}>
        <label className="song-url"><span>YouTube 連結</span>
          <input inputMode="url" type="text" autoComplete="off" placeholder="https://youtu.be/…" value={songUrl} disabled={songs.length >= 4} onChange={event => setSongUrl(event.target.value)} />
          {songUrl.trim() && !draftVideo && <small role="status">請貼上有效的 YouTube 影片連結。</small>}
        </label>
        <label><span>歌名或備註（選填）</span>
          <input value={songTitle} disabled={songs.length >= 4} maxLength={100} placeholder="例如：生氣時聽這首" onChange={event => setSongTitle(event.target.value)} />
        </label>
        <label><span>對應氛圍</span>
          <select value={songZone} disabled={songs.length >= 4} onChange={event => setSongZone(event.target.value as Zone)}>
            {zones.map(zone => <option value={zone} key={zone}>{palette[zone].name} · {palette[zone].metaphor}</option>)}
          </select>
        </label>
        <button className="primary" type="submit" disabled={!draftVideo || songs.length >= 4}><Plus size={18} /> 加入歌單</button>
      </form>
      {songs.length > 0 && <ul className="song-list">
        {songs.map(song => <li key={song.id} className={`zone-${song.zone}`}>
          <button className="song-button" type="button" aria-pressed={activeSong === song.id && !draftVideo} aria-label={`點播 ${song.title || youtubeLink(song.videoId)}`} onClick={() => { setSongUrl(''); setActiveSong(song.id) }}>
            <Play size={17} /> <strong>{song.title || 'YouTube 點播'}</strong><span>{palette[song.zone].symbol} {palette[song.zone].name}</span>
          </button>
          <a className="icon-button" href={youtubeLink(song.videoId)} target="_blank" rel="noreferrer" aria-label={`在 YouTube 開啟 ${song.title || song.videoId}`}><Link2 size={17} /></a>
          <button className="icon-button" aria-label={`移除歌曲 ${song.title || song.videoId}`} onClick={() => deleteSong(song.id)}><X size={19} /></button>
        </li>)}
      </ul>}
      {playerId && <div className="youtube-player">
        <iframe key={playerId} src={`https://www.youtube-nocookie.com/embed/${playerId}?autoplay=0&playsinline=1`}
          title={draftVideo ? 'YouTube 歌曲預覽' : currentSong?.title || 'YouTube 點播'} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        <a className="text-button" href={youtubeLink(playerId)} target="_blank" rel="noreferrer"><Radio size={16} /> 在 YouTube 開啟</a>
      </div>}
    </section>
    <div className="export-actions">
      <button className="primary" disabled={!hasContent} onClick={() => setPreview(true)}><FileImage size={19} /> 預覽並匯出我的急救歌單</button>
      <p>PNG 會保留歌曲名稱與連結文字。</p>
    </div>
    {preview && <Dialog title="預覽我的急救歌單" onClose={() => setPreview(false)}>
      {poster}
      {exportNotice && <p className="export-status" role="status">{exportNotice}</p>}
      <div className="dialog-actions"><button className="primary" disabled={exporting} onClick={() => exportPoster(poster, 'SIGNAL-FM-我的急救歌單.png')}><Download size={18} /> {exporting ? '正在產生圖片…' : '下載 PNG 圖片'}</button></div>
    </Dialog>}
  </>
}
