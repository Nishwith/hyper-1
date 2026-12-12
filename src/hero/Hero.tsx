import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import agency from '../../shared/content/agency.json'
import artwork from './spark-studio.svg?raw'
import { buildSparkTimeline, motion, stages, stillTimes } from './sparkMotion'
import './hero.css'

gsap.registerPlugin(useGSAP)

const introKey = 'hxm-playground-intro-v1'
const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function showOpening() {
  if (prefersStill() || window.location.hash) return false
  try { return !sessionStorage.getItem(introKey) } catch { return false }
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const timeline = useRef<gsap.core.Timeline | null>(null)
  const [intro, setIntro] = useState(showOpening)
  const [stage, setStage] = useState(0)
  const [paused, setPaused] = useState(prefersStill)
  const [visible, setVisible] = useState(true)
  const [tabActive, setTabActive] = useState(() => !document.hidden)
  const finishOpening = useCallback(() => {
    try { sessionStorage.setItem(introKey, 'seen') } catch { /* Storage can be disabled. */ }
    setIntro(false)
  }, [])

  useGSAP(() => {
    const master = buildSparkTimeline(setStage)
    timeline.current = master
    if (prefersStill()) master.time(stillTimes[0])
    return () => { timeline.current = null }
  }, { scope: root })

  useGSAP(() => {
    if (!intro) return
    const opening = gsap.timeline({ onComplete: finishOpening })
    opening.fromTo('.playground-intro img', { scale: 0.94 }, { scale: 1, duration: 0.35, ease: motion.settle })
      .fromTo('.intro-register', { scale: 0.78, opacity: 0 }, { scale: 1.25, opacity: 1, duration: 0.53 }, 0.29)
      .to('.playground-intro', { yPercent: -100, duration: 0.74, ease: 'power3.inOut' }, 0.85)
      .from('.playground-headline span', { yPercent: 22, opacity: 0.01, stagger: 0.07, duration: 0.36, ease: motion.settle }, 1.12)
      .from('.sp-casing', { y: -8, duration: 0.4, ease: motion.settle }, 1.24)
    const skip = () => finishOpening()
    window.addEventListener('keydown', skip, { once: true })
    return () => { window.removeEventListener('keydown', skip) }
  }, { dependencies: [intro], scope: root, revertOnUpdate: true })

  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onPreference = () => {
      if (reduced.matches) {
        finishOpening()
        setPaused(true)
        timeline.current?.pause().time(stillTimes[0])
      }
    }
    const onVisibility = () => setTabActive(!document.hidden)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    if (scene.current) observer.observe(scene.current)
    reduced.addEventListener('change', onPreference)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      reduced.removeEventListener('change', onPreference)
      document.removeEventListener('visibilitychange', onVisibility)
      observer.disconnect()
    }
  }, [finishOpening])

  useLayoutEffect(() => {
    timeline.current?.paused(intro || paused || !visible || !tabActive)
  }, [intro, paused, visible, tabActive])

  function selectStage(index: number) {
    timeline.current?.pause().time(stillTimes[index], false)
    setStage(index)
    setPaused(true)
  }

  return <section className="playground-hero" ref={root} aria-labelledby="playground-headline">
    {intro && <div className="playground-intro" aria-hidden="true">
      <div className="intro-register"/><img alt="" width="110" height="110" src="/assets/branding/hxm-mark.svg"/>
    </div>}
    <div className="playground-copy">
      <p className="playground-kicker"><i aria-hidden="true"/>The creative playground</p>
      <h1 id="playground-headline" className="playground-headline"><span>Create.</span>{' '}<span>Connect.</span>{' '}<span>Captivate.</span></h1>
      <p className="playground-summary"><strong>{agency.entries[0].hero}</strong> A creative marketing and content production agency.</p>
      <div className="playground-actions"><a className="playground-primary" href="/enquire/">Start a project <span aria-hidden="true">↗</span></a><a className="playground-secondary" href="#feed">Explore work <span aria-hidden="true">↓</span></a></div>
    </div>
    <figure className="spark-figure" aria-label="The Spark in the creative playground">
      <div className="spark-art" ref={scene}>
        <div className="spark-cel" role="img" aria-label={`The Spark, an orange camera character, demonstrating ${stages[stage].toLowerCase()}.`} dangerouslySetInnerHTML={{ __html: artwork }}/>
        <span className="spark-figlabel" aria-hidden="true">Fig. 01 <b>/</b> The Spark</span>
        <span className="spark-counter" aria-hidden="true">0{stage+1} / 05</span>
      </div>
      <figcaption className="spark-transport" aria-label="Animation controls">
        <button type="button" className="spark-play" aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => setPaused(!paused)}>{paused ? <svg viewBox="0 0 12 14" aria-hidden="true"><path d="m2 1 9 6-9 6Z"/></svg> : <svg viewBox="0 0 12 14" aria-hidden="true"><path d="M2 1h3v12H2zm6 0h3v12H8z"/></svg>}</button>
        {stages.map((name, i) => <button type="button" key={name} aria-label={'Show '+name} aria-pressed={stage===i} className="spark-stage" onClick={() => selectStage(i)}>{name}</button>)}
      </figcaption>
    </figure>
  </section>
}