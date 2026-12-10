import { expect, test } from '@playwright/test'

test('all 66 cards have distinct playable tracks and the four zones keep their alternatives', async ({ page }) => {
  await page.goto('./')
  const result = await page.evaluate(async () => {
    const catalog = await import('/tic-emotion-cards/src/data/auditions.ts')
    const { cards, checkInBodyCards } = await import('/tic-emotion-cards/src/data/cards.ts')
    const cardIds = [...new Set([...cards, ...checkInBodyCards].map(card => card.id))]
    return {
      files: Object.values(catalog.auditions).map(item => item.file),
      zones: Object.values(catalog.zoneAuditions).map(ids => ids.length),
      tracks: cardIds.map(id => catalog.auditionsForCard?.(id)[0] ?? null),
      knownHeartbeats: catalog.auditionsForCard?.(1) ?? null,
      missingTracks: cardIds.filter(id => !catalog.auditionsForCard?.(id).every(track => !!catalog.auditions[track])),
    }
  })
  expect(result.missingTracks).toEqual([])
  expect(result.tracks).toHaveLength(66)
  expect(new Set(result.tracks).size).toBe(66)
  expect(new Set(result.files).size).toBe(71)
  expect(result.zones).toEqual([2, 2, 2, 2])
  expect(result.knownHeartbeats).toEqual(['red-dense', 'anticipation'])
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
  expect(clips).toHaveLength(71)
  for (const clip of clips) {
    expect(clip.duration).toBeGreaterThanOrEqual(5)
    expect(clip.duration).toBeLessThanOrEqual(8)
    expect(clip.edge).toBeLessThan(.035)
    expect(clip.audible).toBeTruthy()
  }
})
