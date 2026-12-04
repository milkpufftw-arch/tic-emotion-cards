import { useCallback, useEffect, useRef, useState } from 'react'
import { type Zone } from '../data/cards'
import { auditions, type AuditionId } from '../data/auditions'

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

interface Voice { track: Track; position: () => number; stop: (fade?: number) => number }
interface AuditionJob { controller: AbortController; stop?: () => number }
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

function startVoice({ context, output }: AudioSession, track: Track, buffer: AudioBuffer, offset: number, after: number): Voice {
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  source.loop = true
  const now = Math.max(context.currentTime, after)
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
      swell.start(now)
      nodes.push(swell, depth)
    }
  }
  gain.connect(output)
  gain.gain.setValueAtTime(0, now)
  gain.gain.setTargetAtTime(1, now, .09)
  source.start(now, offset)
  return {
    track,
    position: () => (offset + Math.max(0, context.currentTime - now)) % buffer.duration,
    stop: (fade = .14) => {
      const time = context.currentTime
      const until = time < now ? time : time + fade
      gain.gain.cancelScheduledValues(time)
      gain.gain.setTargetAtTime(0, time, fade / 4)
      source.onended = () => nodes.forEach(node => node.disconnect())
      source.stop(until)
      swell?.stop(until)
      return until
    },
  }
}

export function useAmbientAudio() {
  const [track, setTrack] = useState<Track>('brown')
  const [volume, setVolume] = useState(25)
  const [playing, setPlaying] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')
  const [auditionPlaying, setAuditionPlaying] = useState<AuditionId | null>(null)
  const [auditionLoading, setAuditionLoading] = useState<AuditionId | null>(null)
  const [auditionError, setAuditionError] = useState('')
  const session = useRef<AudioSession | null>(null)
  const trackRef = useRef<Track>('brown')
  const volumeRef = useRef(25)
  const request = useRef<AbortController | null>(null)
  const pausedAt = useRef<{ track: Track; offset: number } | null>(null)
  const audition = useRef<AuditionJob | null>(null)
  const radioQuietAt = useRef(0)
  const auditionQuietAt = useRef(0)

  const stopAudition = useCallback(() => {
    const job = audition.current
    audition.current = null
    job?.controller.abort()
    if (job?.stop) auditionQuietAt.current = Math.max(auditionQuietAt.current, job.stop())
    setAuditionLoading(null)
    setAuditionPlaying(null)
    setAuditionError('')
  }, [])

  useEffect(() => {
    function stopWhenHidden() {
      if (document.visibilityState === 'hidden') stopAudition()
    }
    document.addEventListener('visibilitychange', stopWhenHidden)
    window.addEventListener('pagehide', stopAudition)
    return () => {
      document.removeEventListener('visibilitychange', stopWhenHidden)
      window.removeEventListener('pagehide', stopAudition)
    }
  }, [stopAudition])

  useEffect(() => () => {
    request.current?.abort()
    request.current = null
    audition.current?.controller.abort()
    audition.current = null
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
      radioQuietAt.current = Math.max(radioQuietAt.current, audio.voice.stop())
      audio.voice = undefined
    }
    setPlaying(false)
    setStarting(false)
  }

  function getSession() {
    if (!session.current) {
      const context = new AudioContext()
      const output = context.createGain()
      output.gain.value = volumeRef.current / 100 * .6
      output.connect(context.destination)
      session.current = { context, output, buffers: new Map() }
    }
    return session.current
  }

  async function startAudition(id: AuditionId) {
    stopAudition()
    pause()
    setError('')
    const job: AuditionJob = { controller: new AbortController() }
    audition.current = job
    setAuditionLoading(id)
    try {
      const { context, output } = getSession()
      const { signal } = job.controller
      await context.resume()
      signal.throwIfAborted()
      const response = await fetch(`${import.meta.env.BASE_URL}audio/auditions/${auditions[id].file}`, { signal })
      if (!response.ok) throw new Error('Audition unavailable')
      const buffer = await context.decodeAudioData(await response.arrayBuffer())
      signal.throwIfAborted()

      const source = context.createBufferSource()
      const gain = context.createGain()
      source.buffer = buffer
      source.connect(gain).connect(output)
      const start = Math.max(context.currentTime, radioQuietAt.current, auditionQuietAt.current)
      const end = start + buffer.duration
      gain.gain.setValueAtTime(0, start)
      gain.gain.linearRampToValueAtTime(.7, start + .16)
      gain.gain.setValueAtTime(.7, end - .16)
      gain.gain.linearRampToValueAtTime(0, end)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        if (audition.current === job) {
          audition.current = null
          setAuditionPlaying(null)
        }
      }
      source.start(start)
      job.stop = () => {
        const now = context.currentTime
        const until = now < start ? now : now + .12
        if (now >= start) {
          if (typeof gain.gain.cancelAndHoldAtTime === 'function') {
            gain.gain.cancelAndHoldAtTime(now)
            gain.gain.linearRampToValueAtTime(0, until)
          } else {
            gain.gain.cancelScheduledValues(now)
            gain.gain.setTargetAtTime(0, now, .024)
          }
        }
        source.stop(until)
        return until
      }
      setAuditionPlaying(id)
    } catch {
      if (audition.current === job) {
        audition.current = null
        setAuditionError('這段聲音暫時無法播放，可以再試一次。')
        setAuditionLoading(null)
      }
    } finally {
      if (audition.current === job) setAuditionLoading(null)
    }
  }

  function playAudition(id: AuditionId) {
    void startAudition(id)
  }

  async function play(next: Track) {
    stopAudition()
    request.current?.abort()
    const attempt = new AbortController()
    request.current = attempt
    setStarting(true)
    setError('')
    try {
      const audio = getSession()
      await audio.context.resume()
      attempt.signal.throwIfAborted()
      const buffer = await getBuffer(audio, next, attempt.signal)
      attempt.signal.throwIfAborted()
      const previous = audio.voice
      const offset = pausedAt.current?.track === next ? pausedAt.current.offset : 0
      audio.voice = startVoice(audio, next, buffer, offset, auditionQuietAt.current)
      pausedAt.current = null
      if (previous) radioQuietAt.current = Math.max(radioQuietAt.current, previous.stop(.36))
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

  function playRadio(next: Zone) {
    trackRef.current = next
    setTrack(next)
    void play(next)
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
    stopAudition()
    pause()
    pausedAt.current = null
    const audio = session.current
    session.current = null
    radioQuietAt.current = 0
    auditionQuietAt.current = 0
    if (audio && audio.context.state !== 'closed') void audio.context.close().catch(() => {})
    selectTrack('brown')
    changeVolume(25)
    setError('')
  }

  return { track, volume, playing, starting, error, toggle, selectTrack, changeVolume, reset,
    playAudition, stopAudition, playRadio, auditionPlaying, auditionLoading, auditionError }
}

export type AmbientAudio = ReturnType<typeof useAmbientAudio>
