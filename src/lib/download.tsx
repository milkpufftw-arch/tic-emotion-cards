import { type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'

function waitForExport<T>(operation: Promise<T>, signal: AbortSignal) {
  return new Promise<T>((resolve, reject) => {
    const abort = () => reject(signal.reason)
    if (signal.aborted) abort()
    else signal.addEventListener('abort', abort, { once: true })
    void operation.finally(() => signal.removeEventListener('abort', abort)).then(resolve, reject)
  })
}

async function preparePosterImages(poster: HTMLElement, signal: AbortSignal) {
  const images = Array.from(poster.querySelectorAll('img'))
  if (!images.length) return
  const decoded = new Set<HTMLImageElement>()
  const loading = Promise.all(images.map(async image => {
    try {
      await image.decode()
      decoded.add(image)
    } catch { /* Use the geometric cover. */ }
  }))
  let timeout = 0
  try {
    const cutoff = new Promise<void>(resolve => { timeout = window.setTimeout(resolve, 3500) })
    await waitForExport(Promise.race([loading, cutoff]), signal)
    for (const image of images) image.hidden = !decoded.has(image)
  } finally {
    window.clearTimeout(timeout)
  }
}

export async function renderPoster(content: ReactNode, signal: AbortSignal) {
  const { default: html2canvas } = await waitForExport(import('html2canvas'), signal)
  const host = document.createElement('div')
  host.className = 'export-host'
  host.setAttribute('aria-hidden', 'true')
  document.body.append(host)
  const root = createRoot(host)
  let cloneFrame: Element | null = null
  try {
    flushSync(() => root.render(content))
    const element = host.firstElementChild as HTMLElement
    await Promise.all([
      waitForExport(document.fonts.ready, signal),
      preparePosterImages(element, signal),
    ])
    signal.throwIfAborted()
    const { width, height } = element.getBoundingClientRect()
    const scale = Math.min(2.5, Math.sqrt(12_000_000 / (width * height)), 15_000 / height)
    const rendering = html2canvas(element, {
      backgroundColor: '#121316',
      scale,
      windowWidth: 640,
      imageTimeout: 3500,
      ignoreElements: node => (node.parentElement === document.body && node !== host)
        || (node instanceof HTMLImageElement && node.hasAttribute('hidden')),
      onclone: (_document, poster) => {
        if (poster.parentElement) poster.parentElement.style.left = '0'
      },
    })
    // html2canvas creates its iframe before awaiting external resources.
    const lastChild = document.body.lastElementChild
    if (lastChild?.matches('iframe.html2canvas-container')) cloneFrame = lastChild
    const canvas = await waitForExport(rendering, signal)
    const encoding = new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG encoding failed')), 'image/png')
    })
    return await waitForExport(encoding, signal)
  } finally {
    cloneFrame?.remove()
    root.unmount()
    host.remove()
  }
}

export interface PosterDownload { url: string; filename: string }

export function startPosterDownload({ url, filename }: PosterDownload) {
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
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
