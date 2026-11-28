import { useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, Layers2, RotateCcw, Timer } from 'lucide-react'
import { CardCode } from '../components/Cards'
import { clock, useTimer } from '../components/Timer'
import { emotionCards, palette, toolCards } from '../data/cards'

const options = [
  { label: '超常發生／絕對有用', icon: ArrowLeft, key: 'ArrowLeft' },
  { label: '偶爾／還好', icon: ArrowDown, key: 'ArrowDown' },
  { label: '完全沒有／覺得很蠢', icon: ArrowRight, key: 'ArrowRight' },
] as const

export function SortGame({ active, reduced }: { active: boolean; reduced: boolean }) {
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
    setAnswers(current => ({ ...current, [card.id]: choice }))
    if (choice === 2 && !reduced && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setDiscarding(true)
    else advance()
  }

  useEffect(() => {
    if (!active || !deck || done) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return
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
    <header className="intro simple-intro">
      <h1>30 秒直覺分類遊戲</h1>
      <p>一次看一張，跟著第一個感覺選就好。隨時都可以結束。</p>
    </header>
    <section className="panel game-panel">
      {!deck ? <>
        <h2>想從哪一套開始？</h2>
        <div className="deck-options">
          <button className="secondary btn" onClick={() => start('emotion')}><Layers2 size={22} /><strong>情緒狀態卡</strong><span>24 張</span></button>
          <button className="secondary btn" onClick={() => start('tool')}><Layers2 size={22} /><strong>調節工具卡</strong><span>20 張</span></button>
        </div>
      </> : done ? <>
        <h2>超常發生／絕對有用</h2>
        {favorites.length ? <ul className="favorite-list">{favorites.map(item => <li className={`zone-${item.color}`} key={item.id}><CardCode card={item} /><strong>{item.title}</strong></li>)}</ul> : <p>這一輪沒有收入這一疊的卡片。</p>}
        <button className="secondary btn" onClick={() => { setDeck(null); timer.reset() }}><RotateCcw size={17} /> 回到牌組選擇</button>
      </> : <>
        <div className="game-status"><span>第 {index + 1} 張 ／ 共 {group.length} 張</span><span><Timer size={18} /> {clock(timer.remaining)}</span></div>
        {timer.remaining === 0 && <p role="status">30 秒到了。可以繼續分類，也可以看看目前的結果。</p>}
        <div key={card.id} className={`game-card zone-${card.color}${discarding ? ' discard' : ''}`}>
          <CardCode card={card} /><span className="game-symbol" aria-hidden="true">{palette[card.color].symbol}</span><h2>{card.title}</h2>
          {deck === 'tool' && <p>{card.description}</p>}
        </div>
        <div className="sort-controls">
          {options.map(({ label, icon: Icon, key }, choice) => <button className="secondary btn" key={key} onClick={() => sort(choice)} disabled={discarding}><Icon size={20} aria-hidden="true" />{label}</button>)}
        </div>
        <button className="text-button" onClick={() => setDone(true)} disabled={discarding}>結束分類，看目前結果</button>
      </>}
    </section>
  </>
}
