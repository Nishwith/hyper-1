import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const revision = process.argv[2] || 'initial'
if (!/^[a-z0-9-]+$/.test(revision)) throw new Error('Use a simple revision name.')
const browser = await chromium.launch()
try {
  for (const [width, height] of [[1440,900],[390,844],[1280,720]]) {
    const out = join('artifacts/production/hero-review', revision, width + 'x' + height)
    await mkdir(out, { recursive: true })
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 500, reducedMotion: 'reduce' })
    await page.goto('http://127.0.0.1:5174/')
    await page.evaluate(() => document.fonts.ready)
    const art = page.locator('.spark-art')
    await art.waitFor()
    await page.screenshot({ path: join(out, 'first-screen.png') })
    const bounds = await page.evaluate(() => Object.fromEntries(['.playground-hero','h1','.spark-art','.spark-transport','.studio-whatsapp'].map(s => [s, document.querySelector(s)?.getBoundingClientRect().toJSON()])))
    await writeFile(join(out,'bounds.json'), JSON.stringify(bounds,null,2))
    if (width === 390) {
      await art.scrollIntoViewIfNeeded()
      await page.screenshot({ path: join(out,'art-in-context.png') })
    }
    if (width === 1440) {
      for (const name of ['Script','Shoot','Edit','Post','Reach']) {
        await page.getByRole('button', {name:'Show ' + name}).click()
        await art.screenshot({ path: join(out,name.toLowerCase()+'.png') })
      }
    }
    await page.close()
    console.log(width + '×' + height + ' inspected')
  }
} finally {
  await browser.close()
}
