import { createHash, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import agencyServices from '../../shared/content/services.json' with { type: 'json' }
import brands from '../../shared/content/brands.json' with { type: 'json' }
import contact from '../../shared/content/contact.json' with { type: 'json' }
import founders from '../../shared/content/founders.json' with { type: 'json' }
import portfolio from '../../shared/content/portfolio.json' with { type: 'json' }
import processSteps from '../../shared/content/process.json' with { type: 'json' }
import statistics from '../../shared/content/statistics.json' with { type: 'json' }
import { budgets, enquiryServices, industries } from '../../shared/enquiry.ts'
import { accessibility, localOnly, measureLayout, storeJson, viewportFolder } from '../helpers/evidence'

const details = contact.entries[0]
const normalize = (value: string) => value.toLocaleLowerCase().replace(/[‐‑–—-]/g, '-').replace(/\s+/g, ' ').trim()

test('home presents verified content and usable links at this viewport', async ({ page, baseURL, request }, info) => {
  test.setTimeout(120000)
  const traffic = await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const home = page.getByRole('main')
  await expect(home.getByRole('heading', { level: 1 })).toContainText(/create/i)
  const copy = normalize(await home.textContent() || '')
  const expectedCopy = [
    ...agencyServices.entries.flatMap(s => [s.name, s.description]),
    ...founders.entries.flatMap(f => [f.name, f.role, f.bio]),
    ...brands.entries.map(b => b.name),
    ...processSteps.entries.flatMap(s => [s.name, s.description]),
    ...statistics.entries.flatMap(s => [s.value, s.description]),
    ...portfolio.entries.map(p => p.title),
  ]
  for (const item of expectedCopy) expect.soft(copy, 'Sourced copy: ' + item).toContain(normalize(item))
  for (const item of portfolio.entries) await expect(page.locator('a[href="' + item.url + '"]').first()).toBeAttached()
  for (const url of [details.instagram, details.tel, 'mailto:' + details.email, details.whatsapp]) {
    await expect(page.locator('a[href="' + url + '"]').first()).toBeAttached()
  }
  const logo = await request.get('/assets/branding/hxm-mark.svg')
  expect(createHash('sha256').update(await logo.body()).digest('hex')).toBe('40ea47c6f54ef2697f049851550e2c61d09cddae495d1801ba956dedfa5893f7')
  await expect(page.locator('header img[src*="hxm-mark.svg"]').first()).toBeVisible()
  const out = viewportFolder(page)
  await page.screenshot({ path: join(out, 'hero.png') })
  const coverImg = page.locator('#feed .ed-cover-media img')
  await coverImg.scrollIntoViewIfNeeded()
  await expect(coverImg).toHaveAttribute('src', portfolio.entries[0].thumbnail)
  await expect.poll(() => coverImg.evaluate(el => (el as HTMLImageElement).naturalWidth), { timeout: 15000 }).toBe(portfolio.entries[0].width)
  await coverImg.evaluate(el => (el as HTMLImageElement).decode())
  for (const item of founders.entries) {
    const img = page.locator('img').filter({ visible: true }).and(page.locator('[src="' + item.asset + '"]'))
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(item.width)
    await img.evaluate(el => (el as HTMLImageElement).decode())
  }
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  const layout = await measureLayout(page)
  await page.screenshot({ path: join(out, 'home.png'), fullPage: true })
  if (['1440x900','390x844'].includes(info.project.name)) {
    for (const id of ['about','services','feed','brands','founders','process']) {
      const section = page.locator('#' + id)
      await section.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
      await page.screenshot({ path: join(out, id + '.png') })
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  }
  await accessibility(page, 'home')
  const anchorProblems = await page.locator('a[href^="#"]').evaluateAll(links => links
    .map(el => el.getAttribute('href')!.slice(1)).filter(value => value && !document.getElementById(decodeURIComponent(value))))
  expect(anchorProblems).toEqual([])
  const fixedWhatsApp = page.locator('a').filter({ hasText: /WhatsApp/i })
  expect(await fixedWhatsApp.evaluateAll(els => els.some(el => getComputedStyle(el).position === 'fixed' || (el.parentElement && getComputedStyle(el.parentElement).position === 'fixed')))).toBe(true)
  await storeJson(join(out, 'layout.json'), { layout, traffic, contentAssertions: expectedCopy.length, originalPortfolioLinks: portfolio.entries.length })
  expect(traffic).toEqual({ errors: [], external: [] })
})

test('keyboard navigation, menu dismissal and enquiry route', async ({ page, baseURL }) => {
  await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator(':focus')).toHaveText(/skip/i)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
  const toggle = page.locator('header button[aria-expanded]').first()
  if (await toggle.isVisible()) {
    await toggle.focus()
    await page.keyboard.press('Enter')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await page.screenshot({ path: join(viewportFolder(page), 'menu-open.png') })
    await page.keyboard.press('Escape')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(toggle).toBeFocused()
    await toggle.click()
    const menuLinks = page.locator('header a[href$="#services"]:visible')
    await menuLinks.last().click()
    await expect(page).toHaveURL(/#services$/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  }
  await page.locator('a[href="/enquire/"]:visible').first().click()
  await expect(page).toHaveURL(/\/enquire\/$/)
  await expect(page.locator('form')).toBeVisible()
})

test('demo endpoint validates the actual public API contract', async ({ request }) => {
  expect(await (await request.get('/api/enquiry')).json()).toEqual({ mode: 'demo' })
  const invalid = await request.post('/api/enquiry', { headers: { 'Idempotency-Key': randomUUID() }, data: { enquiry: {} } })
  expect(invalid.status()).toBe(422)
  const id = randomUUID()
  const valid = await request.post('/api/enquiry', {
    headers: { 'Idempotency-Key': id },
    data: { enquiry: { name: 'Demo Tester', brand: 'Example', phone: '+12025550101',
      email: 'tester@example.invalid', industry: industries[0], services: [enquiryServices[0]],
      challenge: 'Verify demo only', budget: budgets[0], consent: true } },
  })
  expect(valid.status()).toBe(200)
  expect(await valid.json()).toEqual({ ok: true, mode: 'demo', id })
})

