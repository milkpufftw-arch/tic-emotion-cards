import { expect, test } from '@playwright/test'

test('all cards in the wall can be heard without flipping or selecting them', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    if (request.url().includes('/audio/auditions/')) requests.push(request.url().split('/').at(-1)!)
  })
  await page.goto('./')
  await page.getByRole('button', { name: '唱片牆 (60)', exact: true }).click()
  for (let batch = 0; batch < 4; batch++) await page.getByRole('button', { name: '顯示更多唱片' }).click()
  const wall = page.locator('.wall-grid')
  await expect(wall.getByRole('button', { name: /^試聽 TRACK / })).toHaveCount(60, { timeout: 3000 })
  expect(requests).toEqual([])
  const flip = wall.getByRole('button', { name: '翻面 快爆炸／極度憤怒', exact: true })
  await wall.getByRole('button', { name: /^試聽 TRACK 17 / }).press('Enter')
  await expect.poll(() => requests).toEqual(['card-17.mp3'])
  await expect(flip).toHaveAttribute('aria-pressed', 'false')
  await wall.getByRole('button', { name: /^試聽 TRACK 60 / }).click()
  await expect.poll(() => requests).toEqual(['card-17.mp3', 'card-60.mp3'])
  await wall.getByRole('button', { name: /^停止試聽 TRACK 60 / }).click()
  await expect(wall.getByRole('button', { name: /^試聽 TRACK 60 / })).toBeVisible()
  await page.getByRole('button', { name: '今日氛圍', exact: true }).click()
  await page.getByRole('group', { name: '會談後的感覺' }).getByRole('button', { name: '選剛才的聲音' }).click()
  await page.getByRole('button', { name: '複製回聽連結' }).click()
  await expect(page.getByRole('textbox', { name: '回聽網址' })).toHaveValue(/#listen=v1&t=audition%3Acard-60$/)
})

test('new home card auditions remain opt-in for selection', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    if (request.url().includes('/audio/auditions/')) requests.push(request.url().split('/').at(-1)!)
  })
  await page.goto('./')
  await page.getByRole('button', { name: '看全部', exact: true }).click()
  const card = page.getByRole('button', { name: /^TRACK 64 / })
  await card.click()
  expect(requests).toEqual([])
  await page.getByRole('switch', { name: '聲音試聽' }).click()
  await card.click()
  await card.click()
  await expect.poll(() => requests).toEqual(['card-64.mp3'])
})

test('switching cards in quick sort stops the previous audition', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('button', { name: '切歌快選', exact: true }).click()
  await page.getByRole('button', { name: /情緒單曲.*24 張/ }).click()
  await page.getByRole('button', { name: /^試聽 TRACK 17 / }).click({ timeout: 3000 })
  await expect(page.getByRole('button', { name: /^停止試聽 TRACK 17 / })).toBeVisible()
  await page.getByRole('button', { name: '還好', exact: true }).click()
  await expect(page.getByRole('button', { name: /^試聽 TRACK 18 / })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: '正在試聽' })).toHaveCount(0)
})
