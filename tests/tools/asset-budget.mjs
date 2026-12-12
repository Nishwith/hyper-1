import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
const dir = 'dist/assets'
const chunks = []
for (const name of await readdir(dir)) {
  if (!/\.(js|css)$/.test(name)) continue
  const content = await readFile(join(dir, name))
  chunks.push({ name, bytes: content.length, gzipBytes: gzipSync(content).length })
}
const index = await readFile('dist/index.html', 'utf8')
const initialJsGzipBytes = chunks.filter(file => file.name.endsWith('.js') && index.includes(file.name)).reduce((sum, a) => sum + a.gzipBytes, 0)
const output = { chunks, initialJsGzipBytes, initialJsBudgetBytes: 250000, method: 'gzip over production files referenced by index.html. Delivery depends on server content encoding.' }
await mkdir('artifacts/production/performance', {recursive:true})
await writeFile('artifacts/production/performance/assets.json', JSON.stringify(output,null,2))
console.log(output)

