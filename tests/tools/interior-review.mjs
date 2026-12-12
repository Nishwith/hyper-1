import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
const browser = await chromium.launch()
const origin = 'http://127.0.0.1:5174'
const sections = ['about','services','feed','brands','founders','process','enquire','footer']
try {
  for (const [width,height] of [[1440,900],[390,844]]) {
    const context = await browser.newContext({ viewport: {width,height}, reducedMotion: 'reduce', isMobile: width < 500 })
    const page = await context.newPage()
    await page.goto(origin)
    await page.evaluate(() => document.fonts.ready)
    const images = []
    const output = 'artifacts/production/independent-review/'+width+'x'+height
    await mkdir(output, { recursive: true })
    for (const name of sections) {
      await page.locator(name === 'footer' ? 'footer' : '#' + name).evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'start' }))
      await page.waitForTimeout(120)
      const png = await page.screenshot({ path:join(output,name+'.png') })
      images.push({ name, data:png.toString('base64') })
    }
    const sheet = await page.evaluate(async ({images,width,height}) => {
      const tile = width < 500 ? 220 : 500
      const tileHeight = tile*height/width
      const cols = width < 500 ? 4 : 2
      const canvas = document.createElement('canvas')
      canvas.width=tile*cols
      canvas.height=(tileHeight+25)*Math.ceil(images.length/cols)
      const c=canvas.getContext('2d')
      c.fillStyle='#242424'; c.fillRect(0,0,canvas.width,canvas.height)
      for (const [i,pic] of images.entries()) {
        const img=new Image()
        img.src='data:image/png;base64,'+pic.data
        await img.decode()
        const x=i%cols*tile, y=Math.floor(i/cols)*(tileHeight+25)
        c.drawImage(img,x,y,tile,tileHeight)
        c.fillStyle='white'; c.font='14px monospace'; c.fillText(pic.name,x+10,y+tileHeight+17)
      }
      return canvas.toDataURL('image/png').split(',')[1]
    },{images,width,height})
    await writeFile(join(output,'overview.png'),Buffer.from(sheet,'base64'))
    await context.close()
  }
} finally {
  await browser.close()
}

