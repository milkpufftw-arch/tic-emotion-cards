import { expect, test } from '@playwright/test'

test('curated catalog matches the approved scope', async ({ page }) => {
  await page.goto('./')
  const result = await page.evaluate(async () => {
    const catalog = await import('/tic-emotion-cards/src/data/auditions.ts').catch(() => null)
    if (!catalog) return null
    return {
      files: Object.values(catalog.auditions).map(item => item.file),
      zones: Object.values(catalog.zoneAuditions).map(ids => ids.length),
      body: Object.keys(catalog.bodyAuditions).map(Number),
    }
  })
  expect(result).not.toBeNull()
  expect(new Set(result?.files).size).toBe(12)
  expect(result?.zones).toEqual([2, 2, 2, 2])
  expect(result?.body).toEqual([1, 2, 5, 16, 61, 63, 65])
})

test('every audition is a short decodable file with quiet ends', async ({ page }) => {
  await page.goto('./')
  const clips = await page.evaluate(async () => {
    const context = new AudioContext()
    const { auditions } = await import('/tic-emotion-cards/src/data/auditions.ts')
    try {
      return await Promise.all(Object.values(auditions).map(async ({ file }) => {
        const response = await fetch(new URL(`audio/auditions/${file}`, location.href))
        const decoded = await context.decodeAudioData(await response.arrayBuffer())
        const channel = decoded.getChannelData(0)
        const edge = Math.round(decoded.sampleRate * .01)
        const sides = [...channel.slice(0, edge), ...channel.slice(-edge)]
        return { duration: decoded.duration, edge: Math.max(...sides.map(Math.abs)), audible: channel.some(value => Math.abs(value) > .03) }
      }))
    } finally { await context.close() }
  })
  expect(clips).toHaveLength(12)
  for (const clip of clips) {
    expect(clip.duration).toBeGreaterThanOrEqual(5)
    expect(clip.duration).toBeLessThanOrEqual(8)
    expect(clip.edge).toBeLessThan(.035)
    expect(clip.audible).toBeTruthy()
  }
})
