import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const origin = 'http://127.0.0.1:4174'
const output = 'artifacts/production/performance'
await mkdir(output, { recursive: true })
const browser = await chromium.launch()
const samples = []
try {
  for (let i = 0; i < 3; i++) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1,
      hasTouch: true, isMobile: true, serviceWorkers: 'block' })
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40,
      downloadThroughput: 9_000_000 / 8, uploadThroughput: 1_500_000 / 8 })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
    await page.addInitScript(() => {
      const vitals = { lcpMs: null, lcpElement: null, cls: 0, interactionMs: null }
      window.qaVitals = vitals
      new PerformanceObserver(list => {
        const entry = list.getEntries().at(-1)
        if (entry) {
          vitals.lcpMs = entry.startTime
          vitals.lcpElement = entry.element?.tagName || null
        }
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      let windowStart = 0, lastShift = 0, value = 0
      new PerformanceObserver(list => {
        for (const shift of list.getEntries()) {
          if (shift.hadRecentInput) continue
          if (!windowStart || shift.startTime - lastShift >= 1000 || shift.startTime - windowStart >= 5000) {
            windowStart = shift.startTime
            value = 0
          }
          value += shift.value
          lastShift = shift.startTime
          vitals.cls = Math.max(vitals.cls, value)
        }
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver(list => {
        for (const item of list.getEntries()) if (item.interactionId) {
          vitals.interactionMs = Math.max(vitals.interactionMs || 0, item.duration)
        }
      }).observe({ type: 'event', durationThreshold: 16, buffered: true })
    })
    await page.goto(origin, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2200)
    const critical = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      return resources.map(({ name, transferSize, encodedBodySize }) => ({ asset: new URL(name).pathname, transferSize, encodedBodySize }))
    })
    await page.locator('.spark-art').scrollIntoViewIfNeeded()
    const traceEvents = []
    if (i === 0) {
      cdp.on('Tracing.dataCollected', ({ value }) => traceEvents.push(...value))
      await cdp.send('Tracing.start', { categories: 'devtools.timeline,blink.user_timing,cc' })
    }
    const intervals = await page.evaluate(duration => new Promise(resolve => {
      const gaps = []
      let start = 0, last = 0
      function sample(t) {
        if (last) gaps.push(t - last)
        else start = t
        last = t
        if (t - start < duration) requestAnimationFrame(sample)
        else resolve(gaps)
      }
      requestAnimationFrame(sample)
    }), i === 0 ? 15500 : 3500)
    await page.getByRole('button', { name: 'Show Edit' }).click()
    await page.waitForTimeout(500)
    const vitals = await page.evaluate(() => window.qaVitals)
    if (i === 0) {
      const complete = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve))
      await cdp.send('Tracing.end')
      await complete
      const { gzipSync } = await import('node:zlib')
      await writeFile(join(output, 'mobile-render-trace.json.gz'), gzipSync(JSON.stringify({ traceEvents })))
    }
    const sorted = [...intervals].sort((a, b) => a - b)
    const frame = {
      samples: intervals.length, meanFps: 1000 * intervals.length / intervals.reduce((a, b) => a + b, 0),
      p95IntervalMs: sorted[Math.floor(sorted.length * .95)], framesOver25Ms: intervals.filter(ms => ms > 25).length,
      longestMs: Math.max(...intervals),
    }
    samples.push({ run: i + 1, ...vitals, frame, critical })
    await context.close()
  }
  const median = key => {
    const values = samples.map(s => s[key]).filter(v => typeof v === 'number').sort((a, b) => a - b)
    return values.length ? values[Math.floor(values.length / 2)] : null
  }
  const summary = { generatedAt: new Date().toISOString(), origin, chromium: browser.version(),
    conditions: 'Headless Chromium, cold isolated contexts, 390 × 844 DPR 1, 4× CPU slowdown, 9 Mbps down, 1.5 Mbps up, 40 ms RTT. Production Vite preview. The first animation sample includes CDP tracing. Synthetic event duration may be below the 16ms observer floor.',
    medianLcpMs: median('lcpMs'), medianCls: median('cls'), medianObservedInteractionMs: median('interactionMs'), samples }
  await writeFile(join(output, 'measurements.json'), JSON.stringify(summary, null, 2))
  console.log(JSON.stringify({ ...summary, samples: samples.map(({ critical, ...s }) => s) }, null, 2))
} finally {
  await browser.close()
}

