import { createContext, useContext, type ReactNode } from 'react'
import type { AuditionId } from '../data/auditions'
import type { Card, Zone } from '../data/cards'
import type { AmbientAudio } from './ambient'
import type { PosterDownload } from './download'

export interface Favorite { card: Card; note: string }
export interface AuditionSelection { source: Zone | number; id: AuditionId }

interface Library {
  favorites: Favorite[]
  toggleFavorite: (card: Card) => void
  exportPoster: (content: ReactNode, filename: string) => void
  exporting: boolean
  exportNotice: string
  posterDownload: PosterDownload | null
  audio: AmbientAudio
  lastAudition: AuditionSelection | null
  playPreview: (source: AuditionSelection['source'], id: AuditionId) => void
}

export const LibraryContext = createContext<Library | null>(null)

export function useLibrary() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Record library is unavailable')
  return library
}
