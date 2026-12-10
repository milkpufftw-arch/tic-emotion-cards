import { Activity, useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, CirclePause, Disc3, Heart, RotateCcw, Waves } from 'lucide-react'
import { type Card, type Zone, palette, toolsFor } from './data/cards'
import { ToolCard } from './components/Cards'
import { Favorites } from './components/Favorites'
import { Player } from './components/Player'
import { Regulation, SafePause } from './components/Regulation'
import { CheckIn } from './modes/CheckIn'
import { Timeline } from './modes/Timeline'
import { SortGame } from './modes/SortGame'
import { Kit } from './modes/Kit'
import { Wall } from './modes/Wall'
import { ListeningPage } from './modes/ListeningPage'
import { useAmbientAudio } from './lib/ambient'
import { parseListeningHash } from './lib/listening-link'
import { renderPoster, startPosterDownload, type PosterDownload } from './lib/download'
import { LibraryContext, type AuditionSelection, type Favorite } from './lib/library'

const modes = ['今日氛圍', '單曲時間軸', '切歌快選', '我的急救歌單', '唱片牆 (60)']
const emergencyLabels = { red: '紅區降噪', blue: '藍區喚醒' }

export default function App() {
  const [mode, setMode] = useState(0)
  const [session, setSession] = useState(0)
  const [emergency, setEmergency] = useState<keyof typeof emergencyLabels | null>(null)
  const [tool, setTool] = useState<Card | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [zone, setZone] = useState<Zone | null>(null)
  const [bodyIds, setBodyIds] = useState<number[]>([])
  const [timelineBodyIds, setTimelineBodyIds] = useState<number[]>([])
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [drawer, setDrawer] = useState(false)
  const [lastAudition, setLastAudition] = useState<AuditionSelection | null>(null)
  const [notice, setNotice] = useState('')
  const [exporting, setExporting] = useState(false)
  const [posterDownload, setPosterDownload] = useState<PosterDownload | null>(null)
  const [listening, setListening] = useState(() => parseListeningHash(window.location.hash))
  const [studioOpened, setStudioOpened] = useState(listening.kind === 'none')
  const exportJob = useRef<AbortController | null>(null)
  const emergencyHeading = useRef<HTMLHeadingElement>(null)
  const audio = useAmbientAudio()

  function playPreview(source: AuditionSelection['source'], id: AuditionSelection['id']) {
    setLastAudition({ source, id })
    audio.playAudition(id)
  }

  const changeListeningRoute = useEffectEvent(() => {
    const next = parseListeningHash(window.location.hash)
    if (listening.kind === 'none' && next.kind === 'none') return
    audio.reset()
    setListening(next)
    if (next.kind === 'none') setStudioOpened(true)
    window.scrollTo(0, 0)
  })

  useEffect(() => {
    const onHashChange = () => changeListeningRoute()
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (emergency) emergencyHeading.current?.focus()
  }, [emergency])

  useEffect(() => {
    if (posterDownload) return () => URL.revokeObjectURL(posterDownload.url)
  }, [posterDownload])

  function selectMode(index: number) {
    audio.stopAudition()
    setMode(index)
    setEmergency(null)
    window.scrollTo(0, 0)
  }

  function openTool(card: Card) {
    audio.stopAudition()
    if (card.id === 43) setPaused(true)
    else setTool(card)
  }

  function toggleFavorite(card: Card) {
    setFavorites(current => current.some(item => item.card.id === card.id)
      ? current.filter(item => item.card.id !== card.id)
      : [...current, { card, note: '' }])
  }

  async function exportPoster(content: ReactNode, filename: string) {
    if (exportJob.current) return
    const job = new AbortController()
    exportJob.current = job
    setExporting(true)
    setNotice('')
    setPosterDownload(null)
    const timeout = window.setTimeout(() => job.abort(), 20_000)
    try {
      const blob = await renderPoster(content, job.signal)
      job.signal.throwIfAborted()
      const download = { url: URL.createObjectURL(blob), filename }
      setPosterDownload(download)
      startPosterDownload(download)
      setNotice('PNG 已準備下載')
    } catch {
      if (exportJob.current === job) {
        setNotice(job.signal.aborted ? '圖片產生時間過長，請再試一次。' : '圖片暫時無法匯出，請再試一次。')
      }
    } finally {
      window.clearTimeout(timeout)
      if (exportJob.current === job) {
        exportJob.current = null
        setExporting(false)
      }
    }
  }

  function clear() {
    exportJob.current?.abort()
    exportJob.current = null
    setExporting(false)
    setPosterDownload(null)
    audio.reset()
    setSession(current => current + 1)
    setLastAudition(null)
    setZone(null)
    setBodyIds([])
    setTimelineBodyIds([])
    setFavorites([])
    setDrawer(false)
    setTool(null)
    setPaused(false)
    selectMode(0)
    setNotice('已清空本頁的選擇、歌單與筆記')
  }

  const studioVisible = listening.kind === 'none'
  const studio = <LibraryContext.Provider value={{ favorites, toggleFavorite, exportPoster: (content, name) => { void exportPoster(content, name) }, exporting, exportNotice: notice, posterDownload, audio, lastAudition, playPreview }}>
    <div className={`app${reduced ? ' reduce-motion' : ''}`}>
      <a className="skip-link" href="#main">跳到主要內容</a>
      <header className="app-header">
        <div className="topbar">
          <button className="brand" onClick={() => selectMode(0)} aria-label="SIGNAL FM，回到今日氛圍">
            <span className="brand-mark" aria-hidden="true"><Disc3 size={28} strokeWidth={1.5} /></span><strong>SIGNAL<span> FM</span></strong>
          </button>
          <nav className="mode-nav" aria-label="頁面模式">
            {modes.map((label, index) => <button className="nav-button" key={label} aria-current={!emergency && mode === index ? 'page' : undefined} onClick={() => selectMode(index)}>{label}</button>)}
          </nav>
          <div className="header-actions">
            {(['red', 'blue'] as const).map(color => <button key={color} className={`header-button zone-${color}`} aria-pressed={emergency === color} onClick={() => {
              audio.stopAudition()
              setEmergency(color)
              window.scrollTo(0, 0)
            }}><span aria-hidden="true">{palette[color].symbol}</span><span>{emergencyLabels[color]}</span></button>)}
            <button className="header-button pause-button" aria-label="暫停休息 5 分鐘" onClick={() => { audio.stopAudition(); setPaused(true) }}><CirclePause size={18} /><span className="pause-long">暫停休息 5 分鐘</span><span className="pause-short" aria-hidden="true">休息 5 分鐘</span></button>
            <button className="header-button reset-button" aria-label="清空重置" onClick={clear}><RotateCcw size={16} /><span>清空重置</span></button>
          </div>
          <div className="header-personal">
            <button type="button" className="header-button motion-button" role="switch" aria-label="減少動態" aria-checked={reduced} title="減少動態" onClick={() => setReduced(value => !value)}>
              <Waves size={18} /><span>減少動態</span>
            </button>
            <button className="header-button open-favorites" aria-label={`我的收藏 (${favorites.length})`} onClick={() => { audio.stopAudition(); setDrawer(true) }}>
              <Heart size={18} fill={favorites.length ? 'currentColor' : 'none'} /><span>我的收藏</span> <strong>{favorites.length}</strong>
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="page" tabIndex={-1}>
        {emergency && <section className={`emergency-view zone-${emergency}`}>
          <button className="secondary back-button" onClick={() => { audio.stopAudition(); setEmergency(null); document.getElementById('main')?.focus() }}><ArrowLeft size={17} /> 返回上一頁</button>
          <header className="mode-intro">
            <p className="zone-label">{palette[emergency].symbol} {palette[emergency].metaphor}</p>
            <h1 ref={emergencyHeading} tabIndex={-1}>{emergencyLabels[emergency]}</h1>
            <p>選一個現在願意試試看的方法，也可以先休息。</p>
          </header>
          <div className="tool-grid">{toolsFor(emergency).map(card => <ToolCard key={card.id} card={card} onClick={() => openTool(card)} />)}</div>
        </section>}
        <div key={session} hidden={!!emergency}>
          <div hidden={mode !== 0}><CheckIn zone={zone} onZone={setZone} selected={bodyIds} onSelect={setBodyIds} onTool={openTool} /></div>
          <div hidden={mode !== 1}><Timeline bodyIds={timelineBodyIds} onBody={setTimelineBodyIds} onTool={openTool} /></div>
          <div hidden={mode !== 2}><SortGame active={studioVisible && mode === 2 && !emergency && !tool && !paused && !drawer} reduced={reduced} onTool={openTool} /></div>
          <div hidden={mode !== 3}><Kit active={studioVisible && mode === 3 && !emergency && !paused} /></div>
          <div hidden={mode !== 4}><Wall onTool={openTool} /></div>
        </div>
      </main>
      <Player audio={audio} zone={zone} />
      {tool && <Regulation key={tool.id} card={tool} onClose={() => { audio.stopAudition(); setTool(null) }} />}
      {paused && <SafePause onClose={() => setPaused(false)} audio={audio} />}
      {drawer && <Favorites zone={zone} bodyIds={bodyIds} timelineBodyIds={timelineBodyIds}
        onNote={(id, note) => setFavorites(current => current.map(item => item.card.id === id ? { ...item, note } : item))}
        onClose={() => { audio.stopAudition(); setDrawer(false) }} />}
      <div className={notice ? 'toast' : 'visually-hidden'} role="status">{notice}</div>
    </div>
  </LibraryContext.Provider>

  return <>
    {studioOpened && <Activity mode={studioVisible ? 'visible' : 'hidden'}>
      {studio}
    </Activity>}
    {listening.kind !== 'none' && <ListeningPage result={listening} audio={audio} />}
  </>
}
