import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
const dir='artifacts/production'
const sizes=['1920x1080','1440x900','1366x768','1280x720','1024x768','768x1024','430x932','390x844','360x800']
const json=file=>readFile(join(dir,file),'utf8').then(text=>JSON.parse(text.replace(/^\uFEFF/,'')))
const viewports=await Promise.all(sizes.map(async size=>{
  const [layout,home,enquiry]=await Promise.all(['layout.json','home-axe.json','enquiry-axe.json'].map(name=>json(size+'/'+name)))
  return {size, documentWidth:layout.layout.documentWidth, viewportWidth:layout.layout.viewportWidth, outOfBoundsHeadings:layout.layout.headingProblems,
    externalRequests:layout.traffic.external, uncaughtPageErrors:layout.traffic.errors, sourcedCopyChecks:layout.contentAssertions, portfolioLinks:layout.originalPortfolioLinks,
    axeVersion:home.engine, homeViolations:home.violations.length,enquiryViolations:enquiry.violations.length}
}))
const assets=await json('original-assets.json')
const summary={viewports,assets}
await writeFile(join(dir,'summary.json'),JSON.stringify(summary,null,2))
console.log(viewports)

