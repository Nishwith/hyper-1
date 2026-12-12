import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const output = 'artifacts/production/recordings'
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
try {
  for (const [width, height] of [[1440,900],[390,844]]) {
    const viewport = { width, height }
    const context = await browser.newContext({ viewport, isMobile: width < 500, hasTouch: width < 500,
      recordVideo: { dir: join(output,'raw'), size: viewport }, serviceWorkers: 'block' })
    const page = await context.newPage()
    const origin = 'http://127.0.0.1:4174'
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    await page.goto(origin)
    await page.locator('.spark-art').waitFor()
    const sequence = await page.evaluate(() => new Promise((resolve, reject) => {
      const start = performance.now()
      const events = []
      let last = ''
      const label = document.querySelector('.spark-counter')
      if (!label) return reject(Error('The stage counter is missing.'))
      const timer = setTimeout(() => { observer.disconnect(); reject(Error('A full loop did not complete.')) }, 90000)
      const sample = () => {
        const text = label.textContent.trim()
        if (text !== last) {
          events.push({ ms: Math.round(performance.now() - start), stage: text })
          last = text
          if (events.length > 5 && text.startsWith('01')) {
            clearTimeout(timer)
            observer.disconnect()
            resolve(events)
          }
        }
      }
      const observer = new MutationObserver(sample)
      observer.observe(label, { subtree: true, childList: true, characterData: true })
      sample()
    }))
    await page.waitForTimeout(500)
    const file = width + 'x' + height
    const video = page.video()
    await context.close()
    await video.saveAs(join(output, file + '.webm'))
    await video.delete()
    await writeFile(join(output,file+'-stages.json'), JSON.stringify(sequence,null,2))
    console.log(file, sequence)
  }
} finally {
  await browser.close()
}

