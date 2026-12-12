import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { accessibility, localOnly, measureLayout, viewportFolder } from '../helpers/evidence'

test('three-step demo preserves answers, errors, pending state and safe retry', async ({ page, baseURL }) => {
  test.setTimeout(120000)
  const traffic = await localOnly(page, baseURL!)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const posts: string[] = []
  let release: () => void = () => {}
  const slowResponse = new Promise<void>(resolve => { release = resolve })
  await page.route('**/api/enquiry', async route => {
    if (route.request().method() !== 'POST') return route.continue()
    const id = route.request().headers()['idempotency-key']
    posts.push(id)
    if (posts.length === 1) {
      await slowResponse
      await route.fulfill({ status: 503, json: { code: 'temporary', message: 'Preview connection interrupted. Try again.' } })
    } else {
      await route.fulfill({ json: { ok: true, mode: 'demo', id } })
    }
  })
  await page.goto('/enquire/')
  const out = viewportFolder(page)
  await expect(page.getByText(/demo mode/i).first()).toBeVisible()
  await page.screenshot({ path: join(out, 'enquiry.png'), fullPage: true })
  await measureLayout(page)
  await accessibility(page, 'enquiry')
  const next = page.getByRole('button', { name: 'Next' })
  await next.click()
  await expect(page.locator('[name="name"]')).toBeFocused()
  await expect(page.locator('[name="name"]')).toHaveAttribute('aria-invalid', 'true')
  await page.locator('[name="name"]').fill('Demo Tester')
  await page.locator('[name="brand"]').fill('Example')
  await page.locator('[name="phone"]').fill('+12025550101')
  await page.locator('[name="email"]').fill('tester@example.invalid')
  await page.locator('[name="industry"]').selectOption({ index: 1 })
  await next.click()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.locator('[name="brand"]')).toHaveValue('Example')
  await next.click()
  await page.locator('[name="services"]').first().check()
  await page.locator('[name="challenge"]').fill('Testing the local preview.')
  await page.locator('[name="budget"]').selectOption({ index: 1 })
  await next.click()
  const send = page.getByRole('button', { name: 'Send my enquiry' })
  await send.click()
  await expect(page.locator('[name="consent"]')).toBeFocused()
  await page.locator('[name="consent"]').check()
  await send.click()
  await expect(page.getByRole('button', { name: /sending/i })).toBeDisabled()
  release()
  const alert = page.getByRole('alert')
  await expect(alert).toContainText('Preview connection interrupted')
  await expect(alert).toBeFocused()
  await send.click()
  await expect(page.getByRole('heading', { name: /completed the demo/i })).toBeFocused()
  await page.screenshot({ path: join(out, 'enquiry-complete.png') })
  expect(posts).toHaveLength(2)
  expect(posts[0]).toBeTruthy()
  expect(posts[0]).toBe(posts[1])
  expect(traffic).toEqual({ errors: [], external: [] })
})

