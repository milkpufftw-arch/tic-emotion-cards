import { useEffect, useRef, useState } from 'react'
import { type Zone } from '../data/cards'

export const tracks = [
  { id: 'brown', name: '褐噪音', english: 'Brown Noise' },
  { id: 'rain', name: '柔和雨聲', english: 'Soft Rain' },
  { id: 'ocean', name: '慢速海浪', english: 'Ocean Waves' },
] as const

export const radioTracks = {
  red: { name: '把音量轉小', file: 'red-turn-it-down.mp3' },
  yellow: { name: '慢一格', file: 'yellow-slow-one-step.mp3' },
  blue: { name: '窗邊開機', file: 'blue-window-wake.mp3' },
  green: { name: '剛好的頻率', file: 'green-just-right.mp3' },
} satisfies Record<Zone, { name: string; file: string }>

type NoiseTrack = typeof tracks[number]['id']
export type Track = NoiseTrack | Zone

export function isRadioTrack(track: Track): track is Zone {
  return Object.hasOwn(radioTracks, track)
}

export function trackName(track: Track) {
  return isRadioTrack(track) ? radioTracks[track].name : tracks.find(item => item.id === track)!.name
}

interface Voice { track: Track; position: () => number; stop: (fade?: number) => void }
interface AudioSession {
  context: AudioContext
  output: GainNode
  buffers: Map<Track, AudioBuffer>
  voice?: Voice
}

function noise(context: AudioContext, track: NoiseTrack) {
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

async function getBuffer({ context, buffers }: AudioSession, track: Track, signal: AbortSignal) {
  const cached = buffers.get(track)
  if (cached) return cached
  let buffer: AudioBuffer
  if (isRadioTrack(track)) {
    const response = await fetch(`${import.meta.env.BASE_URL}audio/${radioTracks[track].file}`, { signal })
    if (!response.ok) throw new Error(`Audio request failed (${response.status})`)
    buffer = await context.decodeAudioData(await response.arrayBuffer())
    signal.throwIfAborted()
    for (const previous of buffers.keys()) {
      if (isRadioTrack(previous)) buffers.delete(previous)
    }
  } else {
    buffer = noise(context, track)
  }
  buffers.set(track, buffer)
  return buffer
}

function startVoice({ context, output }: AudioSession, track: Track, buffer: AudioBuffer, offset: number): Voice {
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  source.loop = true
  const nodes: AudioNode[] = [source, gain]
  let swell: OscillatorNode | undefined
  if (isRadioTrack(track)) {
    source.connect(gain)
  } else {
    const filter = context.createBiquadFilter()
    const level = context.createGain()
    filter.type = track === 'rain' ? 'bandpass' : 'lowpass'
    filter.frequency.value = track === 'rain' ? 1600 : track === 'ocean' ? 670 : 380
    filter.Q.value = track === 'rain' ? .65 : .45
    level.gain.value = track === 'ocean' ? .55 : track === 'rain' ? .8 : .57
    source.connect(filter).connect(level).connect(gain)
    nodes.push(filter, level)
    if (track === 'ocean') {
      swell = context.createOscillator()
      const depth = context.createGain()
      swell.frequency.value = .115
      depth.gain.value = .32
      swell.connect(depth).connect(level.gain)
      swell.start()
      nodes.push(swell, depth)
    }
  }
  gain.connect(output)
  const now = context.currentTime
  gain.gain.setValueAtTime(0, now)
  gain.gain.setTargetAtTime(1, now, .09)
  source.start(now, offset)
  return {
    track,
    position: () => (offset + context.currentTime - now) % buffer.duration,
    stop: (fade = .14) => {
      const time = context.currentTime
      gain.gain.cancelScheduledValues(time)
      gain.gain.setTargetAtTime(0, time, fade / 4)
      source.onended = () => nodes.forEach(node => node.disconnect())
      source.stop(time + fade)
      swell?.stop(time + fade)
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
  const request = useRef<AbortController | null>(null)
  const pausedAt = useRef<{ track: Track; offset: number } | null>(null)

  useEffect(() => () => {
    request.current?.abort()
    request.current = null
    const audio = session.current
    session.current = null
    if (audio && audio.context.state !== 'closed') void audio.context.close().catch(() => {})
  }, [])

  function pause() {
    request.current?.abort()
    request.current = null
    const audio = session.current
    if (audio?.voice) {
      pausedAt.current = { track: audio.voice.track, offset: audio.voice.position() }
      audio.voice.stop()
      audio.voice = undefined
    }
    setPlaying(false)
    setStarting(false)
  }

  async function play(next: Track) {
    request.current?.abort()
    const attempt = new AbortController()
    request.current = attempt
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
      attempt.signal.throwIfAborted()
      const buffer = await getBuffer(audio, next, attempt.signal)
      attempt.signal.throwIfAborted()
      const previous = audio.voice
      const offset = pausedAt.current?.track === next ? pausedAt.current.offset : 0
      audio.voice = startVoice(audio, next, buffer, offset)
      pausedAt.current = null
      previous?.stop(.36)
      setPlaying(true)
    } catch {
      if (request.current === attempt) {
        const activeTrack = session.current?.voice?.track
        if (activeTrack) {
          trackRef.current = activeTrack
          setTrack(activeTrack)
        }
        setError(`「${trackName(next)}」暫時無法播放，可以再試一次。`)
      }
    } finally {
      if (request.current === attempt) {
        request.current = null
        setStarting(false)
      }
    }
  }

  function toggle() {
    if (request.current || session.current?.voice) pause()
    else void play(trackRef.current)
  }

  function selectTrack(next: Track) {
    if (trackRef.current === next) return
    trackRef.current = next
    setTrack(next)
    setError('')
    if (request.current || session.current?.voice) void play(next)
  }

  function changeVolume(value: number) {
    volumeRef.current = value
    setVolume(value)
    const audio = session.current
    if (audio) audio.output.gain.setTargetAtTime(value / 100 * .6, audio.context.currentTime, .04)
  }

  function reset() {
    pause()
    pausedAt.current = null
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
