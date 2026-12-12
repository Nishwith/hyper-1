import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { localOnly, measureLayout, storeJson, evidence } from '../helpers/evidence'

test('desktop reflows at the CSS viewport equivalent of 200% browser zoom', async ({ browser, baseURL }, info) => {
  test.skip(info.project.name !== '1440x900', 'One desktop 1440×900 at 200% equivalent.')
  const context = await browser.newContext({ viewport: { width: 720, height: 450 }, deviceScaleFactor: 2 })
  const page = await context.newPage()
  await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const layouts = []
  for (const route of ['/', '/enquire/']) {
    await page.goto(route)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    layouts.push({ route, ...await measureLayout(page) })
    await page.screenshot({ path: join(evidence, 'reflow', (route === '/' ? 'home' : 'enquiry') + '.png') })
  }
  await storeJson(join(evidence, 'reflow', 'measurements.json'), layouts)
  await context.close()
})

