import { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import agency from '../../shared/content/agency.json'
import brands from '../../shared/content/brands.json'
import founders from '../../shared/content/founders.json'
import process from '../../shared/content/process.json'
import services from '../../shared/content/services.json'
import statistics from '../../shared/content/statistics.json'
import WorkArchive from './WorkArchive'
import pencil from './studio-pencil.svg'
import sparkDrawing from './spark-drawing.svg'
import sparkMarker from './spark-marker.svg'
import './editorial.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function Services() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)
  useEffect(() => { ScrollTrigger.refresh() }, [openIndex])
  return <section id="services" className="ed-section ed-services" aria-labelledby="ed-services-heading">
    <div className="ed-shell ed-service-layout">
      <div>
        <p className="ed-kicker">Capabilities</p>
        <h2 className="ed-title" id="ed-services-heading">What we <em>do.</em></h2>
        <img className="ed-pencil" src={pencil} alt="" width="400" height="295" loading="lazy"/>
      </div>
      <ol className="ed-service-list">
        {services.entries.map((service, index) => <li key={service.name} className={openIndex === index ? 'ed-open' : undefined}>
          <h3><button type="button" id={'ed-service-' + index} aria-expanded={openIndex === index}
            aria-controls={'ed-description-' + index} onClick={() => setOpenIndex(current => current === index ? null : index)}>
            <span className="ed-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <span>{service.name}</span><span className="ed-plus" aria-hidden="true"/>
          </button></h3>
          <div role="region" id={'ed-description-' + index} aria-labelledby={'ed-service-' + index} hidden={openIndex !== index}>
            <p>{service.description}</p>
          </div>
        </li>)}
      </ol>
    </div>
  </section>
}

function Proof() {
  return <section className="ed-section ed-proof" id="brands" aria-labelledby="ed-brands-heading">
    <div className="ed-shell">
      <div className="ed-proof-head">
        <div><p className="ed-kicker">Behind the lens</p><h2 className="ed-title" id="ed-brands-heading">Brands we’ve <em>shot for.</em></h2></div>
        <p className="ed-proof-note">Automotive and corporate campaigns photographed by co-founder Akhil Shaik.</p>
      </div>
      <ul className="ed-brands">
        {brands.entries.map((brand, index) => <li key={brand.name} className={`ed-brand-cell${index % 2 === 1 ? ' ed-brand-cell--serif' : ''}`}>
          <span className="ed-brand-meta" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span><i/></span>
          <span className="ed-brand-name">{brand.name}</span>
        </li>)}
        <li className="ed-brand-cell ed-brand-cell--cta">
          <a href="/enquire/">
            <span className="ed-brand-meta" aria-hidden="true"><span>12 / NEXT</span><span>↗</span></span>
            <span className="ed-brand-name">Your brand <em>next.</em></span>
          </a>
        </li>
      </ul>
      <dl className="ed-stats">{statistics.entries.map(stat => <div key={stat.value}><dt>{stat.description}</dt><dd>{stat.value}</dd></div>)}</dl>
    </div>
  </section>
}

function FounderSpread() {
  return <section id="founders" className="ed-section ed-founders" aria-labelledby="ed-founders-heading">
    <div className="ed-shell">
      <div className="ed-mast"><p className="ed-kicker">The founders</p><h2 className="ed-title" id="ed-founders-heading">Two minds. <em>One engine.</em></h2></div>
      <div className="ed-founders-grid">{founders.entries.map(founder => <article key={founder.name} className="ed-founder">
        <div className="ed-portrait"><img src={founder.asset} alt={founder.name + ', co-founder of Hyperdrive X Media'} width={founder.width} height={founder.height} loading="lazy" decoding="async"/></div>
        <div className="ed-founder-copy"><p className="ed-role">{founder.role}</p><h3>{founder.name}</h3><p>{founder.bio}</p></div>
      </article>)}</div>
    </div>
  </section>
}

function Process() {
  return <section id="process" className="ed-section ed-process" aria-labelledby="ed-process-heading">
    <div className="ed-shell">
      <div className="ed-mast"><p className="ed-kicker">The process</p><h2 className="ed-title" id="ed-process-heading">From brief to <em>breakthrough.</em></h2></div>
      <div className="ed-process-board">
        <div className="ed-process-track" aria-hidden="true"><img src={sparkMarker} alt="" width="60" height="52" className="ed-travel"/></div>
        <ol className="ed-steps">{process.entries.map((step, i) => <li key={step.name}>
          <span className="ed-index" aria-hidden="true">{String(i + 1).padStart(2,'0')}</span><h3>{step.name}</h3><p>{step.description}</p>
        </li>)}</ol>
      </div>
    </div>
  </section>
}

function Closing() {
  return <section className="ed-section ed-closing" id="enquire" aria-labelledby="ed-closing-heading">
    <div className="ed-shell ed-closing-grid">
      <div><p className="ed-kicker">Have a brief?</p><h2 className="ed-title" id="ed-closing-heading">Let’s make something <em>impossible</em> to ignore.</h2>
        <a className="ed-cta" href="/enquire/">Start a project <span aria-hidden="true">↗</span></a>
      </div>
      <svg className="ed-signoff" viewBox="45 15 500 406" aria-hidden="true" fill="none">
        <path className="ed-arrow" pathLength="1" d="M473 101C457 44 395 36 356 48c-31 10-48 35-32 49 20 19 52-10 27-31-33-27-94-25-149 9m3-23-9 27 32-1" stroke="#c9fa64" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        <image href={sparkDrawing} x="80" y="62" width="470" height="352"/>
      </svg>
    </div>
  </section>
}

export default function Editorial() {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add({ fullMotion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 761px)', small: '(max-width: 760px)' }, context => {
      if (!context.conditions?.fullMotion || !root.current) return
      const find = gsap.utils.selector(root)
      gsap.from(find('.ed-underline'), {
        scaleX: 0, transformOrigin: 'left', duration: 0.65, ease: 'power2.out',
        scrollTrigger: { trigger: find('.ed-quote')[0], start: 'top 85%', once: true },
      })
      for (const element of find('.ed-portrait')) {
        gsap.from(element, { y: 16, duration: 0.65, ease: 'power2.out', scrollTrigger: { trigger: element, start: 'top 85%', once: true } })
      }
      gsap.from(find('.ed-brand-cell'), {
        y: 12, stagger: 0.03, duration: 0.48, ease: 'power2.out',
        scrollTrigger: { trigger: find('.ed-brands')[0], start: 'top 86%', once: true },
      })
      const track = find('.ed-process-track')[0] as HTMLElement
      const marker = find('.ed-travel')[0] as HTMLElement
      const wide = context.conditions.wide
      gsap.to(marker, {
        [wide ? 'x' : 'y']: () => wide ? track.clientWidth - marker.clientWidth : track.clientHeight - marker.clientHeight,
        ease: 'none', scrollTrigger: { trigger: find('.ed-process-board')[0], start: 'top 78%', end: 'bottom 30%', scrub: true, invalidateOnRefresh: true },
      })
      gsap.fromTo(find('.ed-arrow'), { strokeDasharray: 1, strokeDashoffset: 1 }, {
        strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut',
        scrollTrigger: { trigger: find('.ed-signoff')[0], start: 'top 80%', once: true },
      })
    })
    return () => media.revert()
  }, { scope: root })

  return <div className="editorial" ref={root}>
    <section id="about" className="ed-section ed-manifesto" aria-labelledby="ed-manifesto-heading">
      <div className="ed-shell ed-manifesto-grid">
        <p className="ed-kicker">The HXM way</p>
        <div><h2 className="ed-quote" id="ed-manifesto-heading">Most brands don’t have a visibility problem. They have a <em>sameness<svg className="ed-underline" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 10Q90-1 197 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3"/></svg></em> problem.</h2>
          <p className="ed-about-copy">We build brands through strategy and storytelling, then put them on hyperdrive.</p>
          <p className="ed-about-capabilities">{agency.entries[0].description.split('. ').slice(1).join('. ')}</p>
        </div>
      </div>
    </section>
    <Services/><WorkArchive/><Proof/><FounderSpread/><Process/><Closing/>
  </div>
}
