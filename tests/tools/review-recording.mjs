import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
const folder = 'artifacts/production/recordings'
const browser = await chromium.launch()
try {
  for (const name of ['1440x900','390x844']) {
    const page = await browser.newPage()
    const video = (await readFile(join(folder, name+'.webm'))).toString('base64')
    const { png, duration, seconds } = await page.evaluate(async ({video, name}) => {
      const player = document.createElement('video')
      player.muted = true
      const waitEvent = type => new Promise(resolve => player.addEventListener(type, resolve, {once: true}))
      const ready = waitEvent('loadedmetadata')
      player.src = 'data:video/webm;base64,' + video
      await ready
      if (!Number.isFinite(player.duration)) {
        const seek = waitEvent('seeked')
        player.currentTime = 10000000
        await seek
      }
      const duration = player.duration
      const count = 12
      const seconds = Array.from({length: count}, (_,i) => Math.max(0.04,(duration-.15) * i/(count-1)))
      const width = name.startsWith('390') ? 195 : 480
      const height = Math.round(width * player.videoHeight / player.videoWidth)
      const cols = name.startsWith('390') ? 6 : 3
      const canvas = document.createElement('canvas')
      canvas.width = cols * width
      canvas.height = Math.ceil(count/cols)*(height+24)
      const ctx = canvas.getContext('2d')
      ctx.fillStyle = '#171717'
      ctx.fillRect(0,0,canvas.width,canvas.height)
      for (let index = 0; index < count; index++) {
        const seek = waitEvent('seeked')
        player.currentTime = seconds[index]
        await seek
        const x = index%cols*width, y = Math.floor(index/cols)*(height+24)
        ctx.drawImage(player,x,y,width,height)
        ctx.fillStyle = '#fff'
        ctx.font = '14px monospace'
        ctx.fillText(seconds[index].toFixed(2)+' s',x+8,y+height+17)
      }
      return { png:canvas.toDataURL('image/png').split(',')[1], duration, seconds }
    }, {video,name})
    await writeFile(join(folder,name+'-contact-sheet.png'), Buffer.from(png,'base64'))
    await writeFile(join(folder,name+'-video-timing.json'), JSON.stringify({duration,seconds},null,2))
    await page.close()
  }
} finally {
  await browser.close()
}

