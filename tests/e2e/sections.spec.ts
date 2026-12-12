import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import services from '../../shared/content/services.json' with { type: 'json' }
import portfolio from '../../shared/content/portfolio.json' with { type: 'json' }
import { localOnly, viewportFolder } from '../helpers/evidence'

test('service disclosures and magazine archive work with keyboard and touch controls', async ({ page, baseURL }, info) => {
  test.skip(!['1440x900','390x844'].includes(info.project.name), 'Keyboard desktop and touch reference devices.')
  await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const service of services.entries) {
    const button = page.getByRole('button', { name: service.name, exact: true })
    if ((await button.getAttribute('aria-expanded')) !== 'true') {
      await button.focus()
      await page.keyboard.press('Space')
    }
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(page.getByText(service.description, { exact: true })).toBeVisible()
  }
  const cover = page.locator('#feed .ed-cover')
  const coverImg = page.locator('#feed .ed-cover-media img')
  const next = page.getByRole('button', { name: 'Next project' })
  await cover.scrollIntoViewIfNeeded()
  await expect(cover).toHaveAttribute('href', portfolio.entries[0].url)
  await expect(coverImg).toHaveAttribute('src', portfolio.entries[0].thumbnail)
  for (let i = 1; i <= portfolio.entries.length; i++) {
    const item = portfolio.entries[i % portfolio.entries.length]
    await next.click()
    await expect(cover).toHaveAttribute('href', item.url)
    await expect(coverImg).toHaveAttribute('src', item.thumbnail)
  }
  await page.getByRole('button', { name: 'Previous project' }).click()
  const last = portfolio.entries.at(-1)!
  await expect(cover).toHaveAttribute('href', last.url)
  await expect(coverImg).toHaveAttribute('src', last.thumbnail)
  await expect.poll(() => coverImg.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(last.width)
  await coverImg.evaluate(el => (el as HTMLImageElement).decode())
  await cover.screenshot({ path: join(viewportFolder(page), 'portfolio-long-title.png') })
})

