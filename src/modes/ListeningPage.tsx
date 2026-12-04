import { ArrowLeft, ArrowUpRight, Disc3, Pause, Play } from 'lucide-react'
import { auditions } from '../data/auditions'
import { radioTracks, type AmbientAudio } from '../lib/ambient'
import { externalTrackUrl, listeningTrackToken, type ListeningResult, type ListeningTrack } from '../lib/listening-link'

export function ListeningPage({ result, audio }: { result: Exclude<ListeningResult, { kind: 'none' }>; audio: AmbientAudio }) {
  const hasLocalTrack = result.kind === 'ready' && result.tracks.some(track => track.kind === 'audition' || track.kind === 'radio')
  return <main className="listening-page">
    <header className="mode-intro">
      <span className="brand"><span className="brand-mark"><Disc3 size={26} aria-hidden="true" /></span><strong>SIGNAL<span> FM</span></strong></span>
      <h1>回聽今天的歌</h1>
      {result.kind === 'ready' && <p>想聽的時候，再按下播放。</p>}
    </header>
    {result.kind === 'invalid' ? <p className="panel">這個回聽連結無法讀取。</p> : <>
      <ul className="listening-tracks" aria-label="帶走的曲目">
        {result.tracks.map(track => <li className="panel listening-track" key={listeningTrackToken(track)}>
          <ListeningTrackControl track={track} audio={audio} />
        </li>)}
      </ul>
      {hasLocalTrack && <>
        <label className="listening-volume">播放音量 {audio.volume}%
          <input type="range" aria-label="播放音量" min="0" max="100" value={audio.volume} onChange={event => audio.changeVolume(Number(event.target.value))} />
        </label>
        <p role="status">{audio.auditionError || audio.error || ((audio.starting || audio.auditionLoading) ? '正在準備聲音…' : '')}</p>
      </>}
    </>}
    <a className="secondary listening-back" href={import.meta.env.BASE_URL}><ArrowLeft size={16} aria-hidden="true" /> 回到 SIGNAL FM</a>
  </main>
}

function ListeningTrackControl({ track, audio }: { track: ListeningTrack; audio: AmbientAudio }) {
  if (track.kind === 'youtube' || track.kind === 'spotify') {
    const platform = track.kind === 'youtube' ? 'YouTube' : 'Spotify'
    return <><div className="listening-track-identity"><h2>{platform}</h2><small>{track.id}</small></div>
      <a href={externalTrackUrl(track)!} target="_blank" rel="noopener noreferrer" className="secondary" aria-label={`在 ${platform} 開啟 ${track.id}`}>
        在 {platform} 開啟 <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </>
  }
  if (track.kind === 'audition') {
    const active = audio.auditionPlaying === track.id || audio.auditionLoading === track.id
    return <><div><small>聲音試聽</small><h2>{auditions[track.id].title}</h2></div>
      <PlaybackButton title={auditions[track.id].title} active={active} onClick={() => active ? audio.stopAudition() : audio.playAudition(track.id)} />
    </>
  }
  if (track.kind === 'radio') {
    const active = audio.track === track.id && (audio.playing || audio.starting)
    return <><div><small>四色電台</small><h2>{radioTracks[track.id].name}</h2></div>
      <PlaybackButton title={radioTracks[track.id].name} active={active} onClick={() => active ? audio.toggle() : audio.playRadio(track.id)} />
    </>
  }
}

function PlaybackButton({ title, active, onClick }: { title: string; active: boolean; onClick: () => void }) {
  const action = active ? '暫停' : '播放'
  return <button type="button" className="secondary" aria-label={`${action} ${title}`} onClick={onClick}>
    {active ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />} {action}
  </button>
}
