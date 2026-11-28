import { useEffect, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'

export function useTimer(duration: number, autoStart = false) {
  const [deadline, setDeadline] = useState<number | null>(() => autoStart ? Date.now() + duration * 1000 : null)
  const [remaining, setRemaining] = useState(duration)

  useEffect(() => {
    if (deadline === null) return
    const tick = () => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      setRemaining(next)
      if (next === 0) window.clearInterval(interval)
    }
    const interval = window.setInterval(tick, 100)
    tick()
    return () => window.clearInterval(interval)
  }, [deadline])

  return {
    remaining,
    running: deadline !== null && remaining > 0,
    start: () => {
      setRemaining(duration)
      setDeadline(Date.now() + duration * 1000)
    },
    reset: () => {
      setDeadline(null)
      setRemaining(duration)
    },
  }
}

export function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export function Countdown({ duration }: { duration: number }) {
  const timer = useTimer(duration)
  return <div className="countdown">
    <div className="timer-number" aria-label={`剩餘 ${timer.remaining} 秒`}>{clock(timer.remaining)}</div>
    <progress value={duration - timer.remaining} max={duration} aria-label="計時進度" />
    <p className="timer-feedback" role="status">{timer.remaining === 0 ? '時間到了，可以休息一下。' : ''}</p>
    <div className="action-row">
      <button className="primary btn" disabled={timer.running} onClick={timer.start}><Play size={17} /> 開始</button>
      <button className="secondary btn" onClick={timer.reset}><RotateCcw size={16} /> 重置</button>
    </div>
  </div>
}
