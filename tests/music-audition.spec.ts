import { expect, test, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const starts: { loop: boolean; offset: number }[] = []
    Object.assign(window, { audioStarts: starts })
    const nativeStart = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (when = 0, offset = 0, duration?: number) {
      starts.push({ loop: this.loop, offset })
      return nativeStart.call(this, when, offset, duration)
    }
  })
  await page.goto('./')
})

const red = (page: Page) => page.locator('.zone-grid').getByRole('button', { name: /高分貝過載/ })
const green = (page: Page) => page.locator('.zone-grid').getByRole('button', { name: /順暢播放中/ })
const trial = (page: Page) => page.getByRole('switch', { name: '聲音試聽' })
const started = (page: Page) => page.evaluate(() =>
  (window as unknown as { audioStarts: { loop: boolean; offset: number }[] }).audioStarts)
const clips = (page: Page) => {
  const requests: string[] = []
  page.on('request', request => {
    if (request.url().includes('/audio/auditions/')) requests.push(request.url().split('/').at(-1)!)
  })
  return requests
}

test('auditions start only after opt-in and a card selection', async ({ page }) => {
  const requests = clips(page)
  await red(page).click()
  await page.getByRole('button', { name: /^TRACK 61/ }).click()
  expect(requests).toEqual([])
  await trial(page).click({ timeout: 3000 })
  expect(requests).toEqual([])
  await red(page).click()
  await expect.poll(() => requests).toEqual(['red-dense.mp3'])
  await expect.poll(async () => (await started(page)).length).toBe(1)
  await expect(page.getByRole('button', { name: '重聽 急密鼓點' })).toBeVisible({ timeout: 9000 })
})

test('compare a second zone or body clip without adding a third body selection', async ({ page }) => {
  const requests = clips(page)
  await trial(page).click()
  await red(page).click()
  await page.getByRole('button', { name: '試聽 低重脈動' }).click()
  await expect.poll(() => requests).toContain('red-heavy.mp3')
  await page.getByRole('button', { name: '看全部' }).click()
  await page.getByRole('button', { name: /^TRACK 01/ }).click()
  await page.getByRole('button', { name: '試聽 明快短音' }).click()
  await expect.poll(() => requests.at(-1)).toBe('anticipation.mp3')
  await page.getByRole('button', { name: /^TRACK 61/ }).click()
  await expect(page.getByRole('button', { name: /^TRACK 02/ })).toBeDisabled()
  await page.getByRole('button', { name: /^TRACK 01/ }).click()
  await expect(page.getByRole('group', { name: '這張牌的聲音' }).getByRole('button', { name: /落地木音/ })).toBeVisible()
})

test('the latest card wins even when the previous file is late', async ({ page }) => {
  let release!: () => void
  const held = new Promise<void>(resolve => { release = resolve })
  await page.route('**/red-dense.mp3', async route => {
    await held
    await route.continue().catch(() => {})
  })
  await trial(page).click()
  const request = page.waitForRequest('**/red-dense.mp3')
  await red(page).click()
  await request
  await green(page).click()
  await expect.poll(async () => (await started(page)).length).toBe(1)
  release()
  await expect(page.getByRole('button', { name: '停止試聽' })).toBeVisible()
  expect(await started(page)).toHaveLength(1)
})

for (const action of ['切換分頁', '退到背景', '休息', '關閉試聽', '留白', '重置'] as const) {
  test(`cancel a pending preview on ${action}`, async ({ page }) => {
    let release!: () => void
    const held = new Promise<void>(resolve => { release = resolve })
    await page.route('**/red-dense.mp3', async route => {
      await held
      await route.continue().catch(() => {})
    })
    await trial(page).click()
    const request = page.waitForRequest('**/red-dense.mp3')
    await red(page).click()
    await request
    const failed = page.waitForEvent('requestfailed', request => request.url().endsWith('/red-dense.mp3'))
    if (action === '切換分頁') await page.getByRole('button', { name: '單曲時間軸', exact: true }).click()
    if (action === '退到背景') {
      await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    if (action === '休息') await page.getByRole('button', { name: '暫停休息 5 分鐘', exact: true }).click()
    if (action === '關閉試聽') await trial(page).click()
    if (action === '留白') await page.getByRole('button', { name: '先留白', exact: true }).click()
    if (action === '重置') await page.getByRole('button', { name: '清空重置', exact: true }).click()
    release()
    await failed
    expect(await started(page)).toEqual([])
  })
}

test('an audition leaves the radio paused at a resumable position', async ({ page }) => {
  const player = page.locator('.player')
  await player.getByRole('combobox').selectOption('green')
  await player.getByRole('button', { name: '播放音樂', exact: true }).click()
  await expect.poll(async () => (await started(page)).length).toBe(1)
  await trial(page).click()
  await red(page).click()
  await expect.poll(async () => (await started(page)).map(item => item.loop)).toEqual([true, false])
  await expect(player.getByRole('button', { name: '播放音樂', exact: true })).toBeVisible()
  await page.getByRole('button', { name: '停止試聽' }).click()
  await player.getByRole('button', { name: '播放音樂', exact: true }).click()
  await expect.poll(async () => (await started(page)).map(item => item.loop)).toEqual([true, false, true])
  expect((await started(page))[2].offset).toBeGreaterThan(0)
})
