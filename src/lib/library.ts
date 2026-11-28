import { createContext, useContext, type ReactNode } from 'react'
import type { Card } from '../data/cards'

export interface Favorite { card: Card; note: string }

interface Library {
  favorites: Favorite[]
  toggleFavorite: (card: Card) => void
  exportPoster: (content: ReactNode, filename: string) => void
  exporting: boolean
  exportNotice: string
}

export const LibraryContext = createContext<Library | null>(null)

export function useLibrary() {
  const library = useContext(LibraryContext)
  if (!library) throw new Error('Record library is unavailable')
  return library
}
