import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const directory = fileURLToPath(new URL('.', import.meta.url))
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:5174/', { waitUntil: 'networkidle' })
  const poses = []
  const checks = []
  for (const name of ['Script', 'Shoot', 'Edit', 'Post', 'Reach']) {
    await page.getByRole('button', { name: 'Show ' + name, exact: true }).click()
    const wrists = await page.evaluate(() => ['left', 'right'].map(side => {
      const hand = document.querySelector('.sp-' + side + '-hand')
      const arm = document.querySelector('.sp-' + side + '-arm')
      const base = side === 'left' ? new DOMPoint(115, 217) : new DOMPoint(434, 180)
      const glovePosition = base.matrixTransform(hand.getScreenCTM())
      const wristPosition = arm.getPointAtLength(arm.getTotalLength()).matrixTransform(arm.getScreenCTM())
      return Math.hypot(glovePosition.x - wristPosition.x, glovePosition.y - wristPosition.y)
    }))
    if (Math.max(...wrists) > 1) throw new Error(name + ' wrist registration exceeds 1px: ' + wrists)
    checks.push({ name, wristErrorInPixels: wrists })
    poses.push({ name, svg: await page.locator('.spark-cel').innerHTML() })
  }
  const styles = `*{box-sizing:border-box}body{margin:0;padding:4vw;background:#f5f2eb;color:#171717;font-family:Arial,sans-serif}h1{font-size:clamp(36px,5.2vw,85px);letter-spacing:-.065em;margin:.2em 0}.intro{max-width:60ch;line-height:1.5}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:24px;margin:40px 0}figure{margin:0}svg{display:block;width:100%;height:auto}figcaption{border-bottom:1px solid;padding:10px 0;font-weight:700}small{letter-spacing:.08em}`
  const figures = poses.map(({name, svg}, i) => '<figure>' + svg.replace(/sp-(shell|side|boot|glass|dot|grid|spark)/g, 'pose'+i+'-$1')+'<figcaption>'+String(i+1).padStart(2,'0')+' / '+name+'</figcaption></figure>').join('')
  await writeFile(directory + 'character-action-studies.html', '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The Spark • Character action studies</title><style>'+styles+'</style><small>HYPERDRIVE X MEDIA / CHARACTER STUDY</small><h1>The Spark in action.</h1><p class="intro">A single casting, articulated rubber arms and a rotating optical eye carry five production gestures. Each cel is a still from the production rig.</p><div class="grid">'+figures+'</div></html>')
  await page.getByRole('button', {name:'Show Script'}).click()
  const layouts = []
  for (const [width,height] of [[1440,900],[390,844],[360,800]]) {
    await page.setViewportSize({width,height})
    await page.evaluate(()=>scrollTo(0,0))
    await page.waitForTimeout(150)
    layouts.push(await page.evaluate(()=>({
      viewport: innerWidth,
      docWidth: document.documentElement.scrollWidth,
      headingRight: Math.max(...Array.from(document.querySelectorAll('.playground-headline span'), n => n.getBoundingClientRect().right)),
      columnRight: document.querySelector('.playground-copy').getBoundingClientRect().right,
      transportFont: getComputedStyle(document.querySelector('.spark-stage')).fontSize,
    })))
    if (width!==360) await page.screenshot({path:directory+(width===390?'hero-mobile-proof.png':'hero-design-proof.png')})
  }
  await writeFile(directory + 'rig-check.json',JSON.stringify({checks,layouts},null,2))
  console.log(JSON.stringify({checks,layouts}))
} finally { await browser.close() }