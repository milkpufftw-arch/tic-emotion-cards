import { expect, test } from '@playwright/test'

test('round-trip only validated track IDs', async ({ page }) => {
  await page.goto('./')
  const result = await page.evaluate(async () => {
    const codec = await import('/tic-emotion-cards/src/lib/listening-link.ts').catch(() => null)
    if (!codec) return null
    const { parseListeningHash, createListeningUrl, parseExternalTrack, externalTrackUrl } = codec
    const base = new URL('https://example.test/tic-emotion-cards/?note=private#atmospheres')
    const red = { kind: 'audition', id: 'red-dense' } as const
    const green = { kind: 'radio', id: 'green' } as const
    const rejected = [[], [red, green, { kind: 'youtube', id: 'dQw4w9WgXcQ' }], [{ kind: 'spotify', id: '<bad>' }]]
      .map(input => {
        try { createListeningUrl(base, input); return null } catch (error) { return (error as Error).name }
      })
    const spotify = parseExternalTrack('https://open.spotify.com/intl-zh/track/0123456789abcdefghijkl?si=tracking')
    return {
      single: parseListeningHash('#listen=v1&t=audition%3Ared-dense'),
      two: parseListeningHash(new URL(createListeningUrl(base, [red, green])).hash),
      repeated: createListeningUrl(base, [red, red]),
      invalid: [
        '#listen=v2&t=radio%3Ared', '#listen=v1&t=radio%3Aorange', '#listen=v1&t=radio%3Ared&note=x',
        '#listen=v1&t=radio%3Ared&t=radio%3Ablue&t=radio%3Agreen', '#listen=v1',
      ].map(hash => parseListeningHash(hash).kind),
      normal: parseListeningHash('#atmospheres'),
      rejected,
      spotify: spotify && externalTrackUrl(spotify),
      refusedUrls: [
        'https://open.spotify.com.example.com/track/0123456789abcdefghijkl',
        'https://open.spotify.com/playlist/0123456789abcdefghijkl',
        'https://wrong@youtu.be/dQw4w9WgXcQ', 'javascript:alert(1)',
        'https://www.youtube.com/watch/other?v=dQw4w9WgXcQ',
        'https://youtu.be/dQw4w9WgXcQ/other',
        'https://www.youtube.com/shorts/dQw4w9WgXcQ/other',
      ].map(input => parseExternalTrack(input)),
    }
  })
  expect(result).not.toBeNull()
  expect(result?.single).toEqual({ kind: 'ready', tracks: [{ kind: 'audition', id: 'red-dense' }] })
  expect(result?.two).toEqual({ kind: 'ready', tracks: [{ kind: 'audition', id: 'red-dense' }, { kind: 'radio', id: 'green' }] })
  expect(result?.repeated).toBe('https://example.test/tic-emotion-cards/#listen=v1&t=audition%3Ared-dense')
  expect(result?.invalid).toEqual(['invalid', 'invalid', 'invalid', 'invalid', 'invalid'])
  expect(result?.normal).toEqual({ kind: 'none' })
  expect(result?.rejected).toEqual(['RangeError', 'RangeError', 'TypeError'])
  expect(result?.spotify).toBe('https://open.spotify.com/track/0123456789abcdefghijkl')
  expect(result?.refusedUrls).toEqual([null, null, null, null, null, null, null])
})

test('the teen can edit independent choices, keep one, and copy manually', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('blocked') } } })
    document.execCommand = () => false
  })
  await page.goto('./')
  const before = page.getByRole('group', { name: '會談前的感覺' })
  const after = page.getByRole('group', { name: '會談後的感覺' })
  const copy = page.getByRole('button', { name: '複製回聽連結' })
  await expect(copy).toBeDisabled({ timeout: 2500 })
  await before.getByRole('combobox').selectOption('audition:red-dense')
  await after.getByRole('combobox').selectOption('radio:green')
  await page.getByRole('button', { name: '單曲時間軸', exact: true }).click()
  await page.getByRole('button', { name: '今日氛圍', exact: true }).click()
  await expect(before.getByRole('combobox')).toHaveValue('audition:red-dense')
  await after.getByRole('checkbox', { name: '帶走這首' }).uncheck()
  await copy.click()
  await expect(page.getByRole('textbox', { name: '回聽網址' })).toHaveValue(/\/tic-emotion-cards\/#listen=v1&t=audition%3Ared-dense$/)
  await after.getByRole('button', { name: '貼上歌曲連結' }).click()
  await after.getByRole('textbox', { name: 'YouTube 或 Spotify 網址' }).fill('https://youtu.be/dQw4w9WgXcQ?si=private')
  await after.getByRole('button', { name: '加入曲目' }).click()
  await copy.click()
  await expect(page.getByRole('textbox', { name: '回聽網址' })).toHaveValue(/#listen=v1&t=audition%3Ared-dense&t=youtube%3AdQw4w9WgXcQ$/)
  await page.getByRole('button', { name: '清空重置', exact: true }).click()
  await expect(before.getByRole('combobox')).toHaveValue('')
  await expect(after.getByRole('combobox')).toHaveValue('')
  await expect(copy).toBeDisabled()
})
