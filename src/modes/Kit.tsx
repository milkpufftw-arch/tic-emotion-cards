import { useRef, useState } from 'react'
import { Download, FileImage, Plus } from 'lucide-react'
import { CardChoice, CardCode } from '../components/Cards'
import { Dialog } from '../components/Dialog'
import { palette, toolsFor, type Zone, zones } from '../data/cards'

export function Kit() {
  const [selected, setSelected] = useState<Partial<Record<Zone, number[]>>>({})
  const [custom, setCustom] = useState<Partial<Record<Zone, string>>>({})
  const [preview, setPreview] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const image = useRef<HTMLDivElement>(null)

  const hasContent = zones.some(zone => selected[zone]?.length || custom[zone]?.trim())

  async function exportImage() {
    if (!image.current || exporting) return
    setError('')
    setExporting(true)
    try {
      const { default: html2canvas } = await import('html2canvas')
      await document.fonts.ready
      const canvas = await html2canvas(image.current, {
        backgroundColor: '#F7F5F0',
        scale: 2,
        windowWidth: 640,
        onclone: (_document, element) => {
          element.style.width = '460px'
          element.style.minHeight = '820px'
          element.style.maxWidth = 'none'
        },
      })
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG encoding failed')), 'image/png')
      })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = '我的四色急救包.png'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
    } catch {
      setError('圖片暫時無法匯出，請再試一次。')
    } finally {
      setExporting(false)
    }
  }

  return <>
    <header className="intro simple-intro kit-intro">
      <div className="eyebrow"><span /> 帶走有用的方法</div>
      <h1>專屬四色急救包</h1>
      <p>每個顏色可以放 1–2 張工具卡，也可以寫下自己的方法。</p>
    </header>
    <div className="kit-grid">
      {zones.map(zone => {
        const ids = selected[zone] ?? []
        return <section className={`panel kit-zone zone-${zone}`} key={zone}>
          <div className="kit-zone-heading"><span aria-hidden="true">{palette[zone].symbol}</span><h2>{palette[zone].label}</h2><span>{ids.length} / 2</span></div>
          <div className="kit-choices">{toolsFor(zone).map(card => <CardChoice key={card.id} card={card} selected={ids.includes(card.id)} disabled={ids.length === 2 && !ids.includes(card.id)} onClick={() => {
            setSelected({ ...selected, [zone]: ids.includes(card.id) ? ids.filter(id => id !== card.id) : [...ids, card.id] })
          }} />)}</div>
          <label className="custom-label"><span><Plus size={16} aria-hidden="true" /> 空白自訂卡</span>
            <textarea rows={2} maxLength={100} placeholder="寫下我的調節法" aria-label={palette[zone].name + '空白自訂卡'} value={custom[zone] ?? ''} onChange={event => setCustom({ ...custom, [zone]: event.target.value })} />
          </label>
        </section>
      })}
    </div>
    <div className="export-actions">
      <button className="primary" disabled={!hasContent} onClick={() => { setError(''); setPreview(true) }}><FileImage size={19} /> 預覽並匯出我的急救包</button>
      <p>PNG 圖片只會下載至目前裝置。</p>
    </div>
    {preview && <Dialog title="預覽我的急救包" onClose={() => { if (!exporting) setPreview(false) }}>
      <div className="kit-image" ref={image}>
        <div className="export-kicker">適合我的調節方法</div>
        <h2>我的四色急救包</h2>
        {zones.map(zone => {
          const items = toolsFor(zone).filter(card => selected[zone]?.includes(card.id))
          const note = custom[zone]?.trim()
          return <section className={`export-zone zone-${zone}`} key={zone}>
            <h3><span aria-hidden="true">{palette[zone].symbol}</span> {palette[zone].label}</h3>
            {items.map(card => <div className="export-item" key={card.id}><CardCode card={card} /><p>{card.title}</p></div>)}
            {note && <p className="export-note">{note}</p>}
          </section>
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="dialog-actions"><button className="primary" onClick={exportImage} disabled={exporting}><Download size={18} /> {exporting ? '正在產生圖片…' : '下載 PNG 圖片'}</button></div>
    </Dialog>}
  </>
}
