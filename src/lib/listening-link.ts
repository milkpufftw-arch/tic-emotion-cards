import { auditions, type AuditionId } from '../data/auditions'
import { zones, type Zone } from '../data/cards'
import { parseVideoId, youtubeLink } from './youtube'

export type ListeningTrack =
  | { kind: 'audition'; id: AuditionId }
  | { kind: 'radio'; id: Zone }
  | { kind: 'youtube' | 'spotify'; id: string }

export type ListeningResult = { kind: 'none' } | { kind: 'invalid' } | { kind: 'ready'; tracks: ListeningTrack[] }

function validatedTrack(kind: string, id: string): ListeningTrack | null {
  if (kind === 'audition' && Object.hasOwn(auditions, id)) return { kind, id: id as AuditionId }
  if (kind === 'radio' && zones.includes(id as Zone)) return { kind, id: id as Zone }
  if (kind === 'youtube' && /^[A-Za-z0-9_-]{11}$/.test(id)) return { kind, id }
  if (kind === 'spotify' && /^[A-Za-z0-9]{22}$/.test(id)) return { kind, id }
  return null
}

export function listeningTrackToken(track: ListeningTrack) {
  return `${track.kind}:${track.id}`
}

export function parseListeningTrackToken(token: string) {
  const split = token.indexOf(':')
  return split > 0 ? validatedTrack(token.slice(0, split), token.slice(split + 1)) : null
}

export function parseExternalTrack(input: string): ListeningTrack | null {
  const videoId = parseVideoId(input, true)
  if (videoId) return { kind: 'youtube', id: videoId }
  try {
    const value = input.trim()
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`)
    if (url.protocol !== 'https:' || url.hostname !== 'open.spotify.com' || url.port || url.username || url.password) return null
    const match = url.pathname.match(/^\/(?:intl-[a-z-]+\/)?track\/([A-Za-z0-9]{22})\/?$/)
    return match ? { kind: 'spotify', id: match[1] } : null
  } catch { return null }
}

export function externalTrackUrl(track: ListeningTrack): string | null {
  if (!validatedTrack(track.kind, track.id)) return null
  if (track.kind === 'youtube') return youtubeLink(track.id)
  if (track.kind === 'spotify') return `https://open.spotify.com/track/${track.id}`
  return null
}

export function createListeningUrl(base: URL, tracks: readonly ListeningTrack[]): string {
  const keys = new Set(tracks.map(track => {
    if (!validatedTrack(track.kind, track.id)) throw new TypeError('Unknown track')
    return listeningTrackToken(track)
  }))
  if (keys.size === 0 || keys.size > 2) throw new RangeError('Choose one or two tracks')
  const url = new URL(base.href)
  const params = new URLSearchParams({ listen: 'v1' })
  for (const key of keys) params.append('t', key)
  url.search = ''
  url.hash = params.toString()
  return url.href
}

export function parseListeningHash(hash: string): ListeningResult {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  if (!params.has('listen')) return { kind: 'none' }
  if (hash.length > 512 || params.getAll('listen').length !== 1 || params.get('listen') !== 'v1'
    || [...params.keys()].some(key => key !== 'listen' && key !== 't')) return { kind: 'invalid' }
  const tokens = params.getAll('t')
  if (tokens.length < 1 || tokens.length > 2) return { kind: 'invalid' }
  const tracks: ListeningTrack[] = []
  for (const token of new Set(tokens)) {
    const track = parseListeningTrackToken(token)
    if (!track) return { kind: 'invalid' }
    tracks.push(track)
  }
  return { kind: 'ready', tracks }
}
