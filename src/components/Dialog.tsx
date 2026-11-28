import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function Dialog({ title, onClose, children, variant = 'normal' }: {
  title: string
  onClose: () => void
  children: ReactNode
  variant?: 'normal' | 'wide' | 'pause' | 'drawer'
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return <dialog ref={ref} className={`dialog dialog-${variant}`} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); onClose() }}>
    <div className="dialog-header">
      <h2 id={titleId}>{title}</h2>
      {variant !== 'pause' && <button className="icon-button" aria-label="關閉" onClick={onClose}><X size={21} /></button>}
    </div>
    {children}
  </dialog>
}
