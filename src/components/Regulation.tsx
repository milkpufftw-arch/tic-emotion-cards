import { useState } from 'react'
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { isRadioTrack, type AmbientAudio } from '../lib/ambient'
import { type Card } from '../data/cards'
import { CardActions, CardCode } from './Cards'
import { Dialog } from './Dialog'
import { clock, Countdown, useTimer } from './Timer'

const phases = ['吸氣', '停住', '吐氣', '停住']
const senses = ['3 個藍色的東西', '2 種你現在聽到的聲音', '1 個摸得到的粗糙表面']

function Breathing() {
  const timer = useTimer(16)
  const elapsed = 16 - timer.remaining
  const phase = Math.min(3, Math.floor(elapsed / 4))

  return <div className="breathing">
    <div className="breathing-square">
      <div className={`breathing-dot${timer.running ? ' breathing-active' : ''}`} />
      <div><strong>{timer.remaining === 0 ? '完成一輪' : phases[phase]}</strong><span>{timer.remaining === 0 ? '照自己的節奏休息' : `${4 - elapsed % 4} 秒`}</span></div>
    </div>
    <ol className="breathing-steps" aria-label="方塊呼吸步驟">{phases.map((label, index) => <li key={index} aria-current={timer.running && phase === index ? 'step' : undefined}>{label} 4 秒</li>)}</ol>
    <div className="action-row">
      <button className="primary btn" onClick={timer.start} disabled={timer.running}><Play size={17} /> 開始一輪</button>
      <button className="secondary btn" onClick={timer.reset}><RotateCcw size={16} /> 重置</button>
    </div>
  </div>
}

function SensoryChecklist() {
  const [checked, setChecked] = useState<string[]>([])
  return <fieldset className="senses">
    <legend>找到後，可以勾選</legend>
    {senses.map(sense => <label key={sense}>
      <input type="checkbox" checked={checked.includes(sense)} onChange={event => {
        setChecked(current => event.target.checked ? [...current, sense] : current.filter(item => item !== sense))
      }} />
      {sense}
    </label>)}
  </fieldset>
}

export function Regulation({ card, onClose }: { card: Card; onClose: () => void }) {
  return <Dialog title={card.title} onClose={onClose}>
    <div className={`regulation zone-${card.color}`}>
      <div className="regulation-code"><CardCode card={card} /><CardActions card={card} /></div>
      <p>{card.description}</p>
      {card.id === 41 && <Countdown duration={30} />}
      {card.id === 42 && <Countdown duration={10} />}
      {card.id === 46 && <SensoryChecklist />}
      {card.id === 47 && <Breathing />}
    </div>
  </Dialog>
}

export function SafePause({ onClose, audio }: { onClose: () => void; audio: AmbientAudio }) {
  const timer = useTimer(300, true)
  const sound = isRadioTrack(audio.track) ? '音樂' : '環境音'
  return <Dialog title="暫停休息" onClose={onClose} variant="pause">
    <span className="pause-emblem"><Pause size={29} aria-hidden="true" /></span>
    <p>不用解釋原因，你現在很安全。我們先休息一下。</p>
    <div className="timer-number" aria-label={`剩餘 ${timer.remaining} 秒`}>{clock(timer.remaining)}</div>
    <p role="status">{timer.remaining === 0 ? '五分鐘到了。你可以照自己的步調回來。' : '你可以在準備好時回來。'}</p>
    <div className="action-row pause-actions">
      <button className="primary" onClick={onClose}>我準備好回來了</button>
      <button className="secondary" onClick={audio.toggle}>
        {audio.playing || audio.starting ? <><VolumeX size={17} /> 暫停{sound}</> : <><Volume2 size={17} /> 播放{sound}</>}
      </button>
    </div>
    {audio.error && <p role="alert">{audio.error}</p>}
  </Dialog>
}
