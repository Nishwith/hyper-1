import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import portfolio from '../../shared/content/portfolio.json' with { type: 'json' }

const allowedPortfolioMedia = new Set(portfolio.entries.map(item => item.thumbnail))

export const evidence = 'artifacts/production'

export function viewportFolder(page: Page) {
  const viewport = page.viewportSize()!
  return join(evidence, viewport.width + 'x' + viewport.height)
}

export async function storeJson(file: string, value: unknown) {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(value, null, 2))
}

export async function accessibility(page: Page, state: string) {
  const result = await new AxeBuilder({ page }).analyze()
  const violations = result.violations.map(({ id, impact, description, nodes }) => ({
    id, impact, description, nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
  }))
  await storeJson(join(viewportFolder(page), state + '-axe.json'), {
    engine: result.testEngine.version, violations, passes: result.passes.length, incomplete: result.incomplete.map(item => item.id),
  })
  expect(violations, state + ' accessibility audit').toEqual([])
}

export async function measureLayout(page: Page) {
  const layout = await page.evaluate(() => {
    const root = document.documentElement
    const headingProblems: string[] = []
    for (const el of document.querySelectorAll<HTMLElement>('h1,h2,h3,h4')) {
      if (!el.getClientRects().length) continue
      const range = document.createRange()
      range.selectNodeContents(el)
      for (const line of range.getClientRects()) {
        if (line.width < 1) continue
        if (line.left < -2 || line.right > root.clientWidth + 2) {
          headingProblems.push(el.innerText)
          break
        }
      }
    }
    const brand = document.querySelector<HTMLElement>('.studio-brand')?.getBoundingClientRect()
    const pill = document.querySelector<HTMLElement>('.studio-pill')?.getBoundingClientRect()
    const headerOverlap = !!(brand && pill && brand.right > pill.left + 1 && brand.bottom > pill.top && brand.top < pill.bottom)
    return { documentWidth: root.scrollWidth, viewportWidth: root.clientWidth, headingProblems, headerOverlap }
  })
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1)
  expect(layout.headingProblems).toEqual([])
  expect(layout.headerOverlap).toBe(false)
  return layout
}

export async function localOnly(page: Page, baseURL: string) {
  const external: string[] = []
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === baseURL || ['data:', 'blob:'].includes(url.protocol) || allowedPortfolioMedia.has(url.href)) return route.continue()
    external.push(url.origin + url.pathname)
    return route.abort()
  })
  return { external, errors }
}
