import { useState } from 'react'
import projects from '../../shared/content/portfolio.json'

const works = projects.entries
const formatDate = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
})
const printColours = ['persimmon', 'paper', 'lime'] as const

function PrintMark({ variation }: { variation: number }) {
  return <svg className="ed-printmark" viewBox="0 0 500 300" fill="none" aria-hidden="true">
    {variation === 0 && <g transform="rotate(-22 310 140)" stroke="currentColor" strokeWidth="4">
      {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={304 + i * 6} cy="135" rx={173 - i * 7} ry={108 - i * 5} />)}
    </g>}
    {variation === 1 && <g transform="rotate(28 270 150)" fill="currentColor">
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={145 + i * 19} y={-25 + i * 7} width={5 + (i % 4) * 2} height="325"/>)}
    </g>}
    {variation === 2 && <g transform="rotate(-14 300 145)" stroke="currentColor" strokeWidth="3">
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={101 + 10 * i} y={-23 + 9 * i} width={304 - 16 * i} height={268 - 14 * i} />)}
    </g>}
  </svg>
}

export default function WorkArchive() {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState<Record<string, true>>({})
  const work = works[selected]
  const date = formatDate.format(new Date(work.date + 'T12:00:00Z'))
  const variation = selected % printColours.length
  const showImage = !!work.thumbnail && !failed[work.code]
  function turnPage(direction: number) {
    setSelected(current => (current + direction + works.length) % works.length)
  }

  return <section className="ed-section ed-work" id="feed" aria-labelledby="ed-work-heading">
    <div className="ed-shell">
      <div className="ed-mast"><p className="ed-kicker">Portfolio</p><h2 className="ed-title" id="ed-work-heading">Selected <em>work.</em></h2></div>
      <div className="ed-work-layout">
        <div className="ed-preview">
          <a className={`ed-cover ed-cover--${printColours[variation]}`} href={work.url} target="_blank" rel="noopener noreferrer">
            <span className="ed-cover-meta"><span>HXM / {work.type}</span><time dateTime={work.date}>{date}</time></span>
            <span className={`ed-cover-stage${showImage ? ' ed-cover-stage--media' : ''}`}>
              <PrintMark variation={variation} />
              {showImage && <span className={`ed-cover-media${work.width > work.height ? ' ed-cover-media--landscape' : ''}`}>
                <img key={work.code} src={work.thumbnail} width={work.width} height={work.height} alt="" loading="lazy" decoding="async"
                  onError={() => setFailed(current => ({ ...current, [work.code]: true }))} />
              </span>}
              <span key={work.code} className={`ed-cover-title ${work.title.length > 24 ? 'ed-long-title' : ''}`}>{work.title}</span>
            </span>
            <span className="ed-cover-foot"><span>View on Instagram</span><span aria-hidden="true">↗</span></span>
            <span className="sr-only">Opens in a new tab</span>
          </a>
          <div className="ed-preview-controls">
            <span className="ed-count">{String(selected + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')}</span>
            <div>
              <button aria-label="Previous project" type="button" onClick={() => turnPage(-1)}>←</button>
              <button aria-label="Next project" type="button" onClick={() => turnPage(1)}>→</button>
            </div>
          </div>
          <span className="sr-only" aria-live="polite" aria-atomic="true">{work.title}, {date}</span>
        </div>
        <ol className="ed-archive" aria-label="All projects">
          {works.map((project, index) => <li key={project.code}>
            <a href={project.url} target="_blank" rel="noopener noreferrer"
              className={index === selected ? 'ed-current' : undefined}
              onFocus={() => setSelected(index)} onPointerEnter={event => { if (event.pointerType === 'mouse') setSelected(index) }}>
              <span className="ed-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>{project.title}<span className="sr-only"> on Instagram (opens in a new tab)</span></span>
              <span className="ed-ext" aria-hidden="true">↗</span>
            </a>
          </li>)}
        </ol>
      </div>
    </div>
  </section>
}
