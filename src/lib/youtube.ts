import type { Zone } from '../data/cards'

export interface Song { id: number; videoId: string; title: string; zone: Zone }
export const youtubeLink = (videoId: string) => `https://youtu.be/${videoId}`

export function parseVideoId(value: string, strictPath = false) {
  const input = value.trim()
  if (!input) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const host = url.hostname.toLowerCase()
    const shortLink = host === 'youtu.be' || host === 'www.youtu.be'
    const path = strictPath ? url.pathname.replace(/\/$/, '') : url.pathname
    const [, route, segment, ...remaining] = path.split('/')
    if (strictPath && (remaining.length > 0 || ((shortLink || route === 'watch') && segment !== undefined)
      || (route === 'watch' && url.searchParams.getAll('v').length !== 1))) return null
    let id: string | null = null
    if (shortLink) {
      id = route
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com'].includes(host)) {
      id = route === 'watch' ? url.searchParams.get('v') : ['shorts', 'live', 'embed'].includes(route) ? segment : null
    } else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host) && route === 'embed') {
      id = segment
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}
