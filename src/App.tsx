import { useEffect, useRef, useState } from 'react'
import { Activity, ArrowLeft, BriefcaseMedical, CirclePause, Fingerprint, Layers2, LockKeyhole, Route, Trash2 } from 'lucide-react'
import { type Card, type Zone, palette, toolsFor } from './data/cards'
import { ToolRow } from './components/Cards'
import { Regulation, SafePause } from './components/Regulation'
import { CheckIn } from './modes/CheckIn'
import { Timeline } from './modes/Timeline'
import { SortGame } from './modes/SortGame'
import { Kit } from './modes/Kit'

const modes = [
  { short: '四色電量報到', label: '四色電量報到', icon: Activity },
  { short: '慢動作時間軸', label: '慢動作時間軸排牌板', icon: Route },
  { short: '直覺分類遊戲', label: '30 秒直覺分類遊戲', icon: Layers2 },
  { short: '專屬四色急救包', label: '專屬四色急救包', icon: BriefcaseMedical },
]

export default function App() {
  const [mode, setMode] = useState(0)
  const [session, setSession] = useState(0)
  const [emergency, setEmergency] = useState<Extract<Zone, 'red' | 'blue'> | null>(null)
  const [tool, setTool] = useState<Card | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [cleared, setCleared] = useState(false)
  const emergencyHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'off' : ''
  }, [reduced])

  useEffect(() => {
    if (!cleared) return
    const timeout = window.setTimeout(() => setCleared(false), 3200)
    return () => window.clearTimeout(timeout)
  }, [cleared])

  useEffect(() => {
    if (emergency) emergencyHeading.current?.focus()
  }, [emergency])

  function selectMode(index: number) {
    setMode(index)
    setEmergency(null)
    window.scrollTo(0, 0)
  }

  function openTool(card: Card) {
    if (card.id === 43) setPaused(true)
    else setTool(card)
  }

  function clear() {
    setSession(current => current + 1)
    setTool(null)
    setPaused(false)
    selectMode(0)
    setCleared(true)
  }

  return <div className={`app${reduced ? ' reduce-motion' : ''}`}>
    <a className="skip-link" href="#main">跳到會談內容</a>
    <header className="app-header">
      <button className="brand" onClick={() => selectMode(0)} aria-label="情緒牌卡，回到四色電量報到">
        <img className="brand-mark" src={`${import.meta.env.BASE_URL}favicon.png`} alt="" width={42} height={42} />
        <strong>情緒牌卡</strong>
      </button>
      <div className="header-actions">
        <div className="header-emergency" role="group" aria-label="緊急介入">
          {(['red', 'blue'] as const).map(zone => <button key={zone} className={`emergency-button zone-${zone}`} aria-label={palette[zone].name + '介入'} aria-pressed={emergency === zone} onClick={() => { setEmergency(zone); window.scrollTo(0, 0) }}>
            <span aria-hidden="true">{palette[zone].symbol}</span><span className="emergency-label">{palette[zone].name}介入</span>
          </button>)}
        </div>
        <button className="motion-button" type="button" role="switch" aria-checked={reduced} onClick={() => setReduced(!reduced)}><span className="switch-track" aria-hidden="true" />減少動態</button>
        <button className="clear-button" onClick={clear}><Trash2 size={17} aria-hidden="true" /> 清除紀錄</button>
        <button className="pause-button btn" onClick={() => setPaused(true)}><CirclePause size={19} aria-hidden="true" /> 安全暫停 5 分鐘</button>
      </div>
    </header>
    <div className="workspace">
      <aside className="sidebar">
        <div className="nav-group">
          <p className="nav-label">會談模式</p>
          <nav aria-label="會談模式">
            {modes.map(({ short, label, icon: Icon }, index) => <button className="nav-button" key={label} aria-current={!emergency && mode === index ? 'page' : undefined} aria-label={label} onClick={() => selectMode(index)}>
              <Icon size={19} strokeWidth={1.75} aria-hidden="true" /><span>{short}</span>
              {!emergency && mode === index && <span className="nav-indicator" aria-hidden="true" />}
            </button>)}
          </nav>
        </div>
        <div className="privacy-note">
          <span aria-hidden="true"><LockKeyhole size={16} /></span><div><strong>會談只存在此頁</strong><small>重新整理即可清除</small></div>
        </div>
      </aside>
      <main id="main" className="wrap" tabIndex={-1}>
        {emergency && <section className={`emergency-view zone-${emergency}`}>
          <button className="secondary btn back-button" onClick={() => { setEmergency(null); document.getElementById('main')?.focus() }}><ArrowLeft size={17} /> 返回會談</button>
          <header className="intro simple-intro emergency-intro">
            <div className="eyebrow"><span aria-hidden="true">{palette[emergency].symbol}</span> 緊急介入</div>
            <h1 ref={emergencyHeading} tabIndex={-1}>{palette[emergency].name}調節工具</h1>
            <p>可以選一張試試，或先安靜休息一下。</p>
          </header>
          <div className="panel tool-list">{toolsFor(emergency).map(card => <ToolRow key={card.id} card={card} onClick={() => openTool(card)} />)}</div>
        </section>}
        <div key={session} hidden={!!emergency}>
          <div hidden={mode !== 0}><CheckIn onTool={openTool} /></div>
          <div hidden={mode !== 1}><Timeline onTool={openTool} /></div>
          <div hidden={mode !== 2}><SortGame active={mode === 2 && !emergency && !tool && !paused} reduced={reduced} /></div>
          <div hidden={mode !== 3}><Kit /></div>
        </div>
      </main>
    </div>
    {tool && <Regulation key={tool.id} card={tool} onClose={() => setTool(null)} />}
    {paused && <SafePause onClose={() => setPaused(false)} />}
    <div className={cleared ? 'toast' : 'visually-hidden'} role="status">{cleared && <><Fingerprint size={18} aria-hidden="true" /> 已清除本次會談紀錄</>}</div>
  </div>
}
