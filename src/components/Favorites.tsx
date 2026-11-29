import { useState } from 'react'
import { Clipboard, Download, Heart, NotebookPen } from 'lucide-react'
import { checkInBodyCards, cardNumber, palette, type Zone } from '../data/cards'
import { copyText } from '../lib/download'
import { useLibrary, type Favorite } from '../lib/library'
import { CardActions, CardCode, CoverArt } from './Cards'
import { Dialog } from './Dialog'

const posterFilename = 'SIGNAL-FM-我的精選歌單.png'

export function Favorites({ zone, bodyIds, timelineBodyIds, onNote, onClose }: {
  zone: Zone | null
  bodyIds: number[]
  timelineBodyIds: number[]
  onNote: (id: number, note: string) => void
  onClose: () => void
}) {
  const { favorites, exportPoster, exporting, exportNotice, posterDownload } = useLibrary()
  const [posterFavorites, setPosterFavorites] = useState<Favorite[] | null>(null)
  const [copyStatus, setCopyStatus] = useState('')
  const [manualCopy, setManualCopy] = useState('')
  const showIds = (ids: number[]) => ids.flatMap(id => {
    const card = checkInBodyCards.find(item => item.id === id)
    return card ? [`#${cardNumber(card)} ${card.title}`] : []
  }).join('、') || '未選擇'
  const list = (category: 'emotion' | 'tool') => favorites
    .filter(item => item.card.category === category)
    .map(({ card }) => `#${cardNumber(card)} ${card.title}`).join('、') || '無'
  const notes = favorites.filter(item => item.note.trim())
    .map(({ card, note }) => `- #${cardNumber(card)} ${note.trim()}`).join('\n')
  const record = [
    '# 本次會談紀錄',
    `- 進場電量：${zone ? `${palette[zone].name}・${palette[zone].metaphor}` : '未選擇'}`,
    `- 身體雷達卡：${showIds(bodyIds)}`,
    ...(timelineBodyIds.length ? [`- 時間軸身體卡：${showIds(timelineBodyIds)}`] : []),
    `- 收藏情緒卡：${list('emotion')}`,
    `- 收藏調節卡：${list('tool')}`,
    '',
    '## 自訂筆記',
    notes || '無',
  ].join('\n')

  async function copyRecord() {
    const copied = await copyText(record)
    setCopyStatus(copied ? '已複製本次會談紀錄。' : '剪貼簿無法使用，可直接選取下方文字。')
    setManualCopy(copied ? '' : record)
  }

  function exportFavorites() {
    setPosterFavorites(favorites)
    exportPoster(<div className="png-poster favorite-poster">
      <p className="poster-brand">SIGNAL FM</p>
      <h2>我的精選歌單</h2>
      <p className="poster-count">{favorites.length} 張收藏</p>
      <div className="poster-covers" aria-hidden="true">
        {favorites.slice(0, 4).map(({ card }) => <div className={`zone-${card.color}`} key={card.id}><CoverArt card={card} eager /></div>)}
      </div>
      {favorites.map(({ card, note }) => <section className={`poster-track zone-${card.color}`} key={card.id}>
        <CardCode card={card} />
        <h3>{card.title}</h3>
        {note.trim() && <p>{note.trim()}</p>}
      </section>)}
    </div>, posterFilename)
  }

  return <Dialog title="我的收藏與紀錄" onClose={onClose} variant="drawer">
    {favorites.length ? <ul className="favorite-drawer-list">
      {favorites.map(({ card, note }) => <li className={`drawer-track zone-${card.color}`} key={card.id}>
        <div className="drawer-track-info"><CoverArt card={card} />
          <div><CardCode card={card} /><strong>{card.title}</strong></div>
          <CardActions card={card} />
        </div>
        <label className="note-field"><NotebookPen size={16} aria-hidden="true" /><span className="visually-hidden">{card.title}的筆記</span>
          <input placeholder="寫一句給自己的話，或留白..." maxLength={180} value={note} onChange={event => onNote(card.id, event.target.value)} />
        </label>
      </li>)}
    </ul> : <div className="empty-favorites"><Heart size={24} aria-hidden="true" /><p>按下唱片上的愛心，就能把它留在這裡。</p></div>}
    <div className="drawer-actions">
      <button className="primary" disabled={exporting || !favorites.length} onClick={exportFavorites}><Download size={18} /> 下載精選歌單海報</button>
      {posterFavorites === favorites && posterDownload?.filename === posterFilename &&
        <a className="secondary poster-save-link" href={posterDownload.url} download={posterFilename}><Download size={18} /> 儲存 PNG</a>}
      <button className="secondary" onClick={() => { void copyRecord() }}><Clipboard size={18} /> 複製本次會談紀錄</button>
      {(exporting || exportNotice) && <p className="export-status" role="status">{exporting ? '正在產生 PNG…' : exportNotice}</p>}
      {copyStatus && <p role="status">{copyStatus}</p>}
      {manualCopy && <textarea aria-label="本次會談紀錄" readOnly value={manualCopy} rows={8} onFocus={event => event.target.select()} />}
    </div>
  </Dialog>
}
