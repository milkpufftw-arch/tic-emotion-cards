import { useEffect, useRef, useState } from 'react'

export const tracks = [
  { id: 'brown', name: '褐噪音', english: 'Brown Noise' },
  { id: 'rain', name: '柔和雨聲', english: 'Soft Rain' },
  { id: 'ocean', name: '慢速海浪', english: 'Ocean Waves' },
] as const

export type Track = typeof tracks[number]['id']
interface Voice { stop: () => void }
interface AudioSession {
  context: AudioContext
  output: GainNode
  buffers: Map<Track, AudioBuffer>
  voice?: Voice
}

function noise(context: AudioContext, track: Track) {
  const buffer = context.createBuffer(1, context.sampleRate * 8, context.sampleRate)
  const samples = buffer.getChannelData(0)
  let brown = 0
  for (let i = 0; i < samples.length; i++) {
    const white = Math.random() * 2 - 1
    brown = (brown + .024 * white) / 1.024
    samples[i] = track === 'rain' ? white * .24 : Math.max(-1, Math.min(1, brown * 3.2))
  }
  // Ease the ends of the loop to keep the join free of clicks.
  const fade = Math.floor(context.sampleRate * .035)
  for (let i = 0; i < fade; i++) {
    samples[i] *= i / fade
    samples[samples.length - 1 - i] *= i / fade
  }
  return buffer
}

function startVoice(session: AudioSession, track: Track): Voice {
  const { context, buffers, output } = session
  const buffer = buffers.get(track) ?? noise(context, track)
  buffers.set(track, buffer)
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const level = context.createGain()
  source.buffer = buffer
  source.loop = true
  filter.type = track === 'rain' ? 'bandpass' : 'lowpass'
  filter.frequency.value = track === 'rain' ? 1600 : track === 'ocean' ? 670 : 380
  filter.Q.value = track === 'rain' ? .65 : .45
  level.gain.value = track === 'ocean' ? .55 : track === 'rain' ? .8 : .57
  source.connect(filter).connect(level).connect(gain).connect(output)
  const swell = track === 'ocean' ? context.createOscillator() : null
  const depth = swell ? context.createGain() : null
  if (swell && depth) {
    swell.frequency.value = .115
    depth.gain.value = .32
    swell.connect(depth).connect(level.gain)
    swell.start()
  }
  const now = context.currentTime
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(1, now + .18)
  source.start()
  return {
    stop: () => {
      const time = context.currentTime
      gain.gain.cancelScheduledValues(time)
      gain.gain.setTargetAtTime(0, time, .022)
      source.stop(time + .13)
      swell?.stop(time + .13)
      source.onended = () => {
        source.disconnect()
        filter.disconnect()
        level.disconnect()
        gain.disconnect()
        swell?.disconnect()
        depth?.disconnect()
      }
    },
  }
}

export function useAmbientAudio() {
  const [track, setTrack] = useState<Track>('brown')
  const [volume, setVolume] = useState(25)
  const [playing, setPlaying] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const session = useRef<AudioSession | null>(null)
  const trackRef = useRef<Track>('brown')
  const volumeRef = useRef(25)
  const generation = useRef(0)
  const pending = useRef(false)

  useEffect(() => () => {
    const audio = session.current
    session.current = null
    generation.current++
    if (audio && audio.context.state !== 'closed') void audio.context.close().catch(() => {})
  }, [])

  function pause() {
    generation.current++
    pending.current = false
    const audio = session.current
    audio?.voice?.stop()
    if (audio) audio.voice = undefined
    setPlaying(false)
    setStarting(false)
  }

  async function toggle() {
    if (pending.current || session.current?.voice) {
      pause()
      return
    }
    pending.current = true
    const attempt = ++generation.current
    setStarting(true)
    setError('')
    try {
      if (!session.current) {
        const context = new AudioContext()
        const output = context.createGain()
        output.gain.value = volumeRef.current / 100 * .6
        output.connect(context.destination)
        session.current = { context, output, buffers: new Map() }
      }
      const audio = session.current
      await audio.context.resume()
      if (attempt !== generation.current) return
      audio.voice = startVoice(audio, trackRef.current)
      setPlaying(true)
    } catch {
      if (attempt === generation.current) setError('目前無法播放環境音，可以再試一次。')
    } finally {
      if (attempt === generation.current) {
        pending.current = false
        setStarting(false)
      }
    }
  }

  function selectTrack(next: Track) {
    if (trackRef.current === next) return
    trackRef.current = next
    setTrack(next)
    const audio = session.current
    if (audio?.voice) {
      const oldVoice = audio.voice
      audio.voice = startVoice(audio, next)
      oldVoice.stop()
    }
  }

  function changeVolume(value: number) {
    volumeRef.current = value
    setVolume(value)
    const audio = session.current
    if (audio) audio.output.gain.setTargetAtTime(value / 100 * .6, audio.context.currentTime, .04)
  }

  function reset() {
    pause()
    const audio = session.current
    session.current = null
    if (audio && audio.context.state !== 'closed') void audio.context.close().catch(() => {})
    selectTrack('brown')
    changeVolume(25)
    setError('')
  }

  return { track, volume, playing, starting, error, toggle, selectTrack, changeVolume, reset }
}

export type AmbientAudio = ReturnType<typeof useAmbientAudio>
