import { AudioLines, Disc3, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { palette, type Zone } from '../data/cards'
import { tracks, type AmbientAudio, type Track } from '../lib/ambient'

export function Player({ audio, zone }: { audio: AmbientAudio; zone: Zone | null }) {
  const currentTrack = tracks.find(track => track.id === audio.track)!

  return <footer className="player" aria-label="環境音播放器">
    <div className="player-inner">
      <div className={`player-status zone-${zone ?? 'neutral'}`}>
        <span className="player-cover" aria-hidden="true">{zone ? palette[zone].symbol : <Disc3 size={25} strokeWidth={1.4} />}</span>
        <div><strong>{zone ? palette[zone].metaphor : '尚未選擇氛圍'}</strong><small>{zone ? palette[zone].label : '今日氛圍'}</small></div>
      </div>
      <div className="player-transport">
        <span className={`meter${audio.playing && audio.volume > 0 ? ' is-playing' : ''}`} aria-hidden="true"><i /><i /><i /></span>
        <button type="button" className="play-button" aria-label={audio.playing || audio.starting ? '暫停環境音' : '播放環境音'} onClick={() => { void audio.toggle() }}>
          {audio.playing || audio.starting ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <label className="track-picker"><AudioLines size={18} aria-hidden="true" /><span className="visually-hidden">環境音音軌</span>
          <select value={audio.track} onChange={event => audio.selectTrack(event.target.value as Track)}>
            {tracks.map(track => <option key={track.id} value={track.id}>{track.name} · {track.english}</option>)}
          </select>
        </label>
        <span className="visually-hidden" role="status">{audio.playing ? `播放中：${currentTrack.name}` : '環境音已暫停'}</span>
      </div>
      <label className="volume-control">
        {audio.volume === 0 ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        <span className="visually-hidden">環境音音量</span>
        <input type="range" min={0} max={100} value={audio.volume} onChange={event => audio.changeVolume(Number(event.target.value))} />
        <span className="volume-value" aria-hidden="true">{audio.volume}%</span>
      </label>
      {audio.error && <p className="player-error" role="alert">{audio.error}</p>}
    </div>
  </footer>
}
