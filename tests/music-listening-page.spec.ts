import { expect, test } from '@playwright/test'

test('shared listening page starts silent on a new device', async ({ page, browser }) => {
  await page.goto('./')
  await page.getByRole('group', { name: '會談前的感覺' }).getByRole('combobox').selectOption('audition:red-dense')
  await page.getByRole('group', { name: '會談後的感覺' }).getByRole('combobox').selectOption('radio:green')
  await page.getByRole('button', { name: '單曲時間軸', exact: true }).click()
  await page.getByRole('textbox', { name: '當時發生的事' }).fill('僅測試私密會談文字')
  await page.getByRole('button', { name: '今日氛圍', exact: true }).click()
  await page.getByRole('button', { name: '複製回聽連結' }).click()
  const address = await page.getByRole('textbox', { name: '回聽網址' }).inputValue()
  const device = await browser.newContext({ viewport: { width: 320, height: 860 } })
  try {
    const visitor = await device.newPage()
    const audioRequests: string[] = []
    visitor.on('request', request => { if (request.url().includes('/audio/')) audioRequests.push(request.url()) })
    await visitor.goto(address)
    await expect(visitor.getByRole('heading', { name: '回聽今天的歌' })).toBeVisible({ timeout: 2500 })
    expect(audioRequests).toEqual([])
    expect(await visitor.getByText('僅測試私密會談文字').count()).toBe(0)
    expect(await visitor.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
    await visitor.getByRole('button', { name: '播放 急密鼓點' }).click()
    await expect.poll(() => audioRequests.map(url => url.split('/').at(-1))).toEqual(['red-dense.mp3'])
    await visitor.getByRole('button', { name: '播放 剛好的頻率' }).click()
    await expect(visitor.getByRole('button', { name: '暫停 剛好的頻率' })).toBeVisible()
    await visitor.getByRole('button', { name: '暫停 剛好的頻率' }).click()
    await expect(visitor.getByRole('button', { name: '播放 剛好的頻率' })).toBeVisible()
    await visitor.getByRole('link', { name: '回到 SIGNAL FM' }).click()
    await expect(visitor.getByRole('heading', { name: '今日氛圍' })).toBeVisible()
  } finally { await device.close() }
})

test('external tracks use a clean link and require a click to contact the provider', async ({ page, context }) => {
  const requests: string[] = []
  await context.route(url => ['youtu.be', 'open.spotify.com', 'www.youtube-nocookie.com'].includes(url.hostname), route => {
    requests.push(route.request().url())
    return route.fulfill({ status: 200, body: 'Provider fixture' })
  })
  await page.goto('./#listen=v1&t=youtube%3AdQw4w9WgXcQ&t=spotify%3A0123456789abcdefghijkl')
  await expect(page.getByRole('link', { name: '在 YouTube 開啟' })).toHaveAttribute('href', 'https://youtu.be/dQw4w9WgXcQ')
  await expect(page.getByRole('link', { name: '在 Spotify 開啟' })).toHaveAttribute('href', 'https://open.spotify.com/track/0123456789abcdefghijkl')
  expect(requests).toEqual([])
  const popupPromise = page.waitForEvent('popup')
  await page.getByRole('link', { name: '在 Spotify 開啟' }).click()
  const popup = await popupPromise
  await expect(popup.getByText('Provider fixture')).toBeVisible()
  expect(requests).toEqual(['https://open.spotify.com/track/0123456789abcdefghijkl'])
})

test('two links from the same service have distinct track labels', async ({ page }) => {
  await page.goto('./#listen=v1&t=youtube%3AdQw4w9WgXcQ&t=youtube%3AM7lc1UVf-VE')
  await expect(page.getByRole('link', { name: '在 YouTube 開啟 dQw4w9WgXcQ' })).toBeVisible({ timeout: 2500 })
  await expect(page.getByRole('link', { name: '在 YouTube 開啟 M7lc1UVf-VE' })).toBeVisible()
})

test('bad links and unavailable station tracks give a way back', async ({ page }) => {
  await page.goto('./#listen=v2&t=radio%3Ared')
  await expect(page.getByText('這個回聽連結無法讀取。')).toBeVisible()
  await expect(page.getByRole('link', { name: '回到 SIGNAL FM' })).toBeVisible()
  await page.route('**/red-dense.mp3', route => route.fulfill({ status: 404 }))
  await page.goto('./#listen=v1&t=audition%3Ared-dense')
  await page.getByRole('button', { name: '播放 急密鼓點' }).click()
  await expect(page.getByRole('status')).toContainText('暫時無法播放')
})

test('a radio error clears when the listener tries an audition', async ({ page }) => {
  await page.route('**/red-turn-it-down.mp3', route => route.fulfill({ status: 404 }))
  await page.goto('./#listen=v1&t=radio%3Ared&t=audition%3Ared-dense')
  await page.getByRole('button', { name: '播放 把音量轉小' }).click()
  await expect(page.getByRole('status')).toContainText('暫時無法播放')
  await page.getByRole('button', { name: '播放 急密鼓點' }).click()
  await expect(page.getByRole('status')).not.toContainText('暫時無法播放', { timeout: 2500 })
})

test('opening a link in the same tab preserves the studio when returning', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('group', { name: '會談前的感覺' }).getByRole('combobox').selectOption('radio:green')
  await page.getByRole('button', { name: '單曲時間軸', exact: true }).click()
  await page.getByRole('textbox', { name: '當時發生的事' }).fill('虛構的會談筆記')
  await page.getByRole('button', { name: '選擇身體訊號', exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.goto('./#listen=v1&t=audition%3Ared-dense')
  await expect(page.getByRole('heading', { name: '回聽今天的歌' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: '當時發生的事' })).toBeHidden()
  await page.getByRole('button', { name: '播放 急密鼓點' }).click()
  await page.goBack()
  await page.getByRole('dialog').getByRole('button', { name: '完成選擇' }).click({ timeout: 2500 })
  await expect(page.getByRole('textbox', { name: '當時發生的事' })).toHaveValue('虛構的會談筆記')
  await page.getByRole('button', { name: '今日氛圍', exact: true }).click()
  await expect(page.getByRole('group', { name: '會談前的感覺' }).getByRole('combobox')).toHaveValue('radio:green')
})
