import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { localOnly, viewportFolder } from '../helpers/evidence'

const stages = ['Script', 'Shoot', 'Edit', 'Post', 'Reach']

test('reduced motion skips the intro and supports five keyboard poses', async ({ page, baseURL }) => {
  await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.playground-intro')).toBeHidden()
  const art = page.locator('.spark-art')
  await expect(art).toBeVisible()
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeVisible()
  for (const name of stages) {
    const button = page.getByRole('button', { name: 'Show ' + name })
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(button).toBeFocused()
  }
  const before = await art.screenshot()
  await page.waitForTimeout(250)
  expect(Buffer.compare(await art.screenshot(), before)).toBe(0)
})

test('opening and complete creative loop @capture', async ({ page, baseURL }, info) => {
  test.skip(!['1440x900','390x844'].includes(info.project.name), 'Two full-resolution reference formats.')
  test.setTimeout(120000)
  await localOnly(page, baseURL!)
  await page.goto('/', {waitUntil: 'domcontentloaded'})
  await expect(page.locator('.playground-intro')).toBeHidden({timeout: 12000})
  const art = page.locator('.spark-art')
  await art.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible()
  const out = join(viewportFolder(page), 'motion')
  await page.waitForTimeout(16200)
  for (const name of stages) {
    await page.getByRole('button', { name: 'Show ' + name }).click()
    await page.waitForTimeout(300)
    await art.screenshot({ path: join(out, name.toLowerCase() + '.png') })
  }
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect(page.getByRole('button', { name: 'Pause animation' })).toBeVisible()
})

test('opening at 0, 0.5, 1.0 and 1.8 seconds under a controlled clock', async ({ page, baseURL }, info) => {
  test.skip(!['1440x900','390x844'].includes(info.project.name), 'Two full-resolution reference formats.')
  await localOnly(page, baseURL!)
  const start = new Date('2026-01-01T00:00:00Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(start.getTime() + 5000))
  await page.goto('/', { waitUntil: 'load' })
  await expect(page.locator('.playground-intro')).toBeVisible()
  const out = join(viewportFolder(page), 'motion')
  let previous = 0
  for (const ms of [0, 500, 1000, 1800]) {
    if (ms !== 0) await page.clock.runFor(ms - previous)
    await page.screenshot({ path: join(out, 'intro-' + ms + 'ms.png'), timeout: 10000 })
    previous = ms
  }
})

