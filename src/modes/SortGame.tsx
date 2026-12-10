import { useEffect, useState } from 'react'
import { AudioLines, Heart, Layers2, RotateCcw, SkipForward, Timer } from 'lucide-react'
import { CardActions, CardCode, RecordCard } from '../components/Cards'
import { useLibrary } from '../lib/library'
import { clock, useTimer } from '../components/Timer'
import { emotionCards, toolCards, type Card } from '../data/cards'

const options = [
  { label: '很有感・收藏', icon: Heart, key: 'ArrowLeft' },
  { label: '還好', icon: AudioLines, key: 'ArrowDown' },
  { label: '切歌・略過', icon: SkipForward, key: 'ArrowRight' },
] as const

export function SortGame({ active, reduced, onTool }: { active: boolean; reduced: boolean; onTool: (card: Card) => void }) {
  const { favorites: libraryFavorites, toggleFavorite, audio } = useLibrary()
  const [deck, setDeck] = useState<'emotion' | 'tool' | null>(null)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [done, setDone] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const timer = useTimer(30)
  const group = deck === 'tool' ? toolCards : emotionCards
  const card = group[index]
  const favorites = group.filter(item => answers[item.id] === 0)

  function advance() {
    if (index + 1 === group.length) setDone(true)
    else setIndex(current => current + 1)
  }

  function sort(choice: number) {
    if (!deck || done || discarding) return
    audio.stopAudition()
    setAnswers(current => ({ ...current, [card.id]: choice }))
    if (choice === 0 && !libraryFavorites.some(item => item.card.id === card.id)) toggleFavorite(card)
    if (choice === 2 && !reduced && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setDiscarding(true)
    else advance()
  }

  useEffect(() => {
    if (!active || !deck || done) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable], .player')) return
      const choice = options.findIndex(option => option.key === event.key)
      if (choice >= 0) {
        event.preventDefault()
        sort(choice)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  })

  useEffect(() => {
    if (!discarding) return
    const timeout = window.setTimeout(() => {
      setDiscarding(false)
      if (index + 1 === group.length) setDone(true)
      else setIndex(current => current + 1)
    }, 260)
    return () => window.clearTimeout(timeout)
  }, [discarding, index, group.length])

  function start(next: 'emotion' | 'tool') {
    setDeck(next)
    setIndex(0)
    setAnswers({})
    setDone(false)
    setDiscarding(false)
    timer.start()
  }

  return <>
    <header className="mode-intro">
      <span className="mode-icon"><SkipForward size={29} aria-hidden="true" /></span>
      <h1>切歌快選</h1>
      <p>一次看一張，跟著第一個感覺選就好。隨時都可以結束。</p>
    </header>
    <section className="panel game-panel">
      {!deck ? <>
        <h2>想從哪一套開始？</h2>
        <div className="deck-options">
          <button className="secondary btn" onClick={() => start('emotion')}><Layers2 size={22} /><strong>情緒單曲</strong><span>24 張</span></button>
          <button className="secondary btn" onClick={() => start('tool')}><Layers2 size={22} /><strong>混音工具</strong><span>20 張</span></button>
        </div>
      </> : done ? <>
        <h2>很有感・收藏</h2>
        {favorites.length ? <ul className="favorite-list">{favorites.map(item => <li className={`zone-${item.color}`} key={item.id}><CardCode card={item} /><strong>{item.title}</strong><CardActions card={item} /></li>)}</ul> : <p>這一輪沒有收入這一疊的卡片。</p>}
        <button className="secondary btn" onClick={() => { audio.stopAudition(); setDeck(null); timer.reset() }}><RotateCcw size={17} /> 回到牌組選擇</button>
      </> : <>
        <div className="game-status"><span>第 {index + 1} 張 ／ 共 {group.length} 張</span><span><Timer size={18} /> {clock(timer.remaining)}</span></div>
        {timer.remaining === 0 && <p role="status">30 秒到了。可以繼續選歌，也可以看看目前的結果。</p>}
        <div key={card.id} className={`game-card${discarding ? ' discard' : ''}`}>
          <RecordCard card={card} onTool={onTool} />
        </div>
        <div className="sort-controls">
          {options.map(({ label, icon: Icon, key }, choice) => <button className="secondary btn" key={key} onClick={() => sort(choice)} disabled={discarding}><Icon size={20} aria-hidden="true" />{label}</button>)}
        </div>
        <button className="text-button" onClick={() => { audio.stopAudition(); setDone(true) }} disabled={discarding}>結束這輪，看收藏結果</button>
      </>}
    </section>
  </>
}
