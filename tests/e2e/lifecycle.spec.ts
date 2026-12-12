import { expect, test } from '@playwright/test'
import { localOnly } from '../helpers/evidence'

test('hero pauses when scrolled outside the viewport and on a visibility change', async ({ page, baseURL }, info) => {
  test.skip(info.project.name !== '1440x900', 'Test timeline lifecycle on a desktop reference frame.')
  await localOnly(page, baseURL!)
  await page.goto('/')
  const art = page.locator('.spark-cel svg')
  await expect(page.locator('.playground-intro')).toBeHidden({timeout: 12000})
  const pose = () => art.evaluate(node => node.innerHTML)
  const expectMovement = async () => {
    const initial = await pose()
    await expect.poll(async () => await pose() !== initial, { timeout: 5000 }).toBe(true)
  }
  const expectHold = async () => {
    await page.waitForTimeout(160)
    const initial = await pose()
    await page.waitForTimeout(1500)
    expect(await pose()).toBe(initial)
  }
  await expectMovement()
  await page.locator('#founders').evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect(art).not.toBeInViewport()
  await expectHold()
  await art.scrollIntoViewIfNeeded()
  await expectMovement()
  // Chromium's headless renderer keeps every tab visible. Exercise the browser event
  // handler with the same hidden flag and signal delivered by the visibility API.
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expectHold()
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expectMovement()
})

