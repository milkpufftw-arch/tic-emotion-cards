import { Headphones, Square } from 'lucide-react'
import { auditions, type AuditionId } from '../data/auditions'
import type { AmbientAudio } from '../lib/ambient'

export function AuditionControls({ options, current, audio, onPlay }: {
  options: readonly AuditionId[]
  current: AuditionId
  audio: AmbientAudio
  onPlay: (id: AuditionId) => void
}) {
  const active = audio.auditionPlaying ?? audio.auditionLoading
  return <div className="audition-controls" role="group" aria-label="這張牌的聲音">
    <Headphones size={17} aria-hidden="true" />
    {options.map(id => <button key={id} className="secondary" type="button" aria-pressed={id === current}
      aria-label={`${id === current && !active ? '重聽' : '試聽'} ${auditions[id].title}`}
      onClick={() => onPlay(id)}>{auditions[id].title}</button>)}
    {active && <button className="text-button" type="button" onClick={audio.stopAudition}>
      <Square size={15} aria-hidden="true" /> 停止試聽
    </button>}
    <span role="status" className="audition-status">{audio.auditionError || (audio.auditionLoading ? '載入聲音中…' : audio.auditionPlaying ? '正在試聽' : '')}</span>
  </div>
}
