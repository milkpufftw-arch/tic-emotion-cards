import { type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

export async function downloadPoster(content: ReactNode, filename: string, signal: AbortSignal) {
  const { default: html2canvas } = await import('html2canvas')
  signal.throwIfAborted()
  const host = document.createElement('div')
  host.className = 'export-host'
  host.setAttribute('aria-hidden', 'true')
  document.body.append(host)
  const root = createRoot(host)
  try {
    flushSync(() => root.render(content))
    const element = host.firstElementChild as HTMLElement
    await Promise.all([
      document.fonts.ready,
      ...Array.from(element.querySelectorAll('img'), image => image.decode().catch(() => {
        image.hidden = true
      })),
    ])
    signal.throwIfAborted()
    const { width, height } = element.getBoundingClientRect()
    const scale = Math.min(2.5, Math.sqrt(12_000_000 / (width * height)), 15_000 / height)
    const canvas = await html2canvas(element, {
      backgroundColor: '#121316',
      scale,
      windowWidth: 640,
      onclone: (_document, poster) => {
        if (poster.parentElement) poster.parentElement.style.left = '0'
      },
    })
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG encoding failed')), 'image/png')
    })
    signal.throwIfAborted()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
  } finally {
    root.unmount()
    host.remove()
  }
}

export async function copyText(content: string) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(content)
      return true
    } catch { /* Fall back for browsers with a restricted clipboard. */ }
  }
  const focus = document.activeElement
  const field = document.createElement('textarea')
  field.className = 'visually-hidden'
  field.value = content
  field.readOnly = true
  const parent = document.querySelector('dialog[open]') ?? document.body
  parent.append(field)
  field.select()
  let copied = false
  try { copied = document.execCommand('copy') } catch { /* Show the text for manual copying. */ }
  field.remove()
  if (focus instanceof HTMLElement) focus.focus()
  return copied
}
