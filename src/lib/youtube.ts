import type { Zone } from '../data/cards'

export interface Song { id: number; videoId: string; title: string; zone: Zone }
export const youtubeLink = (videoId: string) => `https://youtu.be/${videoId}`

export function parseVideoId(value: string) {
  const input = value.trim()
  if (!input) return null
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`)
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null
    const [, route, segment] = url.pathname.split('/')
    const host = url.hostname.toLowerCase()
    let id: string | null = null
    if (host === 'youtu.be' || host === 'www.youtu.be') {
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
