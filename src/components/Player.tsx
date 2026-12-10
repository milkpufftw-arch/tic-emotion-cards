import { AudioLines, Disc3, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { auditions } from '../data/auditions'
import { palette, zones, type Zone } from '../data/cards'
import { isRadioTrack, radioTracks, trackName, tracks, type AmbientAudio, type Track } from '../lib/ambient'

export function Player({ audio, zone }: { audio: AmbientAudio; zone: Zone | null }) {
  const currentTrack = trackName(audio.track)
  const sound = isRadioTrack(audio.track) ? '音樂' : '環境音'
  const recommended = zone ? radioTracks[zone].name : null
  const preview = audio.auditionPlaying ?? audio.auditionLoading
  const previewName = preview ? auditions[preview].title : null
  const error = audio.auditionError || audio.error
  const playbackStatus = audio.starting ? `載入中：${currentTrack}` : audio.playing ? `播放中：${currentTrack}` : '播放已暫停'
  const zoneClass = `player-status zone-${zone ?? 'neutral'}`
  const mood = <>
    <span className="player-cover" aria-hidden="true">{zone ? palette[zone].symbol : <Disc3 size={25} strokeWidth={1.4} />}</span>
    <span className="player-mood">
      <strong>{zone ? palette[zone].metaphor : '尚未選擇氛圍'}</strong>
      <small>{previewName ? `試聽 · ${previewName}` : recommended ? `推薦 · ${recommended}` : zone ? palette[zone].label : '今日氛圍'}</small>
    </span>
  </>

  return <footer className="player" aria-label="音樂與環境音播放器">
    <div className="player-inner">
      {zone && recommended
        ? <button type="button" className={`${zoneClass} player-recommendation`} aria-label={`選擇推薦音軌 ${recommended}`} aria-current={zone === audio.track || undefined} onClick={() => audio.selectTrack(zone)}>{mood}</button>
        : <div className={zoneClass}>{mood}</div>}
      <div className="player-transport">
        <span className={`meter${(audio.playing || audio.auditionPlaying) && audio.volume > 0 ? ' is-playing' : ''}`} aria-hidden="true"><i /><i /><i /></span>
        <button type="button" className="play-button" aria-label={`${audio.playing || audio.starting ? '暫停' : '播放'}${sound}`} onClick={audio.toggle}>
          {audio.playing || audio.starting ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        </button>
        <label className="track-picker"><AudioLines size={18} aria-hidden="true" /><span className="visually-hidden">選擇音軌</span>
          <select value={audio.track} onChange={event => audio.selectTrack(event.target.value as Track)}>
            <optgroup label="四色電台">
              {zones.map(color => <option key={color} value={color}>{palette[color].name} · {radioTracks[color].name}</option>)}
            </optgroup>
            <optgroup label="環境音">
              {tracks.map(track => <option key={track.id} value={track.id}>{track.name} · {track.english}</option>)}
            </optgroup>
          </select>
        </label>
        <span className="visually-hidden" role="status">{previewName ? `${audio.auditionLoading ? '正在準備試聽' : '正在試聽'}：${previewName}` : playbackStatus}</span>
      </div>
      <label className="volume-control">
        {audio.volume === 0 ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        <span className="visually-hidden">播放音量</span>
        <input type="range" min={0} max={100} value={audio.volume} onChange={event => audio.changeVolume(Number(event.target.value))} />
        <span className="volume-value" aria-hidden="true">{audio.volume}%</span>
      </label>
      {error && <p className="player-error" role="alert">{error}</p>}
    </div>
  </footer>
}
