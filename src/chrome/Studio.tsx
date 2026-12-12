import { useEffect, useRef, useState } from 'react'
import contactData from '../../shared/content/contact.json'
import './studio.css'

const contact = contactData.entries[0]
const links = [['Work','feed'],['Services','services'],['About','about']]
export function StudioBrand() {
  return <a className="studio-brand" href="/"><img width="43" height="43" alt="" src="/assets/branding/hxm-mark.svg"/><span><b>HYPERDRIVE</b>{' '}<small>X MEDIA</small><i className="sr-only"> home</i></span></a>
}
export function Header({enquiry=false}:{enquiry?:boolean}) {
  const [open,setOpen]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  const header=useRef<HTMLElement>(null)
  useEffect(()=>{
    if(!open)return
    const original=document.body.style.overflow
    document.body.style.overflow='hidden'
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){setOpen(false);toggle.current?.focus()}}
    const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!header.current?.contains(e.target))setOpen(false)}
    const wide=matchMedia('(min-width:721px)')
    const resize=()=>{if(wide.matches)setOpen(false)}
    document.addEventListener('keydown',onKey);document.addEventListener('pointerdown',outside);wide.addEventListener('change',resize)
    return ()=>{document.body.style.overflow=original;document.removeEventListener('keydown',onKey);document.removeEventListener('pointerdown',outside);wide.removeEventListener('change',resize)}
  },[open])
  return <><a className="studio-skip" href="#main-content">Skip to content</a><header className={'studio-header'+(open?' menu-open':'')} ref={header} onBlur={e=>{if(open&&!e.currentTarget.contains(e.relatedTarget))setOpen(false)}}>
    <div className="studio-mast"><StudioBrand/>
    <div className="studio-navwrap">
    <a className="studio-pill studio-nav-enquire" href={enquiry?'#project-enquiry':'/enquire/'}>{enquiry?'Start brief':'Enquire now'} <span aria-hidden="true">↗</span></a>
    <button className="studio-toggle" type="button" ref={toggle} aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="studio-nav" onClick={()=>setOpen(!open)}><span/><span/></button>
    <nav id="studio-nav" aria-label="Main navigation">{links.map(([label,id])=><a key={id} onClick={()=>setOpen(false)} href={(enquiry?'/':'')+'#'+id}>{label}</a>)}</nav></div></div>
  </header></>
}

export function Footer() {
  return <footer className="studio-footer">
    <div className="studio-footgrid">
      <div><StudioBrand/><p>Creative marketing and content production.</p></div>
      <div>
        <small>STUDIO</small>
        <a href="/#founders">Our founders</a>
        <a href="/#process">Our process</a>
      </div>
      <div>
        <small>CONTACT</small>
        <a href={'mailto:' + contact.email}>{contact.email}</a>
        <a href={contact.tel}>{contact.phone}</a>
      </div>
      <div>
        <small>FIND US</small>
        <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>
        <a href={contact.whatsapp} target="_blank" rel="noreferrer">WhatsApp ↗</a>
        <a href="https://hyperdrivexmedia.com/" target="_blank" rel="noreferrer">hyperdrivexmedia.com ↗</a>
      </div>
    </div>
    <div className="studio-colophon"><span>© 2026 Hyperdrive X Media</span><a href="#top">Back to top ↑</a></div>
  </footer>
}

const contactCollisionTargets = 'a, button, input, select, textarea, .form-panel, .studio-footer, .spark-transport'
const readingElements = 'h1, h2, h3, h4, p, li, dt, dd, small, figcaption, label, legend'

function overlapsReadingArea(link: HTMLAnchorElement) {
  const box = link.getBoundingClientRect()
  const candidates = new Set<Element>()
  const xs = [box.left + 2, box.left + box.width / 2, box.right - 2]
  const ys = [box.top + 2, box.top + box.height / 2, box.bottom - 2]
  for (const x of xs) {
    for (const y of ys) {
      for (const element of document.elementsFromPoint(x, y)) {
        if (link.contains(element)) continue
        if (element.closest(contactCollisionTargets)) return true
        const text = element.closest(readingElements)
        if (text) candidates.add(text)
      }
    }
  }
  const range = document.createRange()
  for (const element of candidates) {
    range.selectNodeContents(element)
    for (const line of range.getClientRects()) {
      if (line.width && line.height && line.left < box.right && line.right > box.left &&
          line.top < box.bottom && line.bottom > box.top) return true
    }
  }
  return false
}

export function FloatingContact() {
  const anchor = useRef<HTMLAnchorElement>(null)
  const [obscures, setObscures] = useState(false)
  useEffect(() => {
    let frame = 0
    let mounted = true
    function check() {
      frame = 0
      const link = anchor.current
      if (!link) return
      const editing = document.activeElement?.matches('input, select, textarea')
      setObscures(!!editing || overlapsReadingArea(link))
    }
    function queue() {
      if (mounted && !frame) frame = requestAnimationFrame(check)
    }
    queue()
    document.fonts.ready.then(queue)
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    document.addEventListener('focusin', queue)
    document.addEventListener('focusout', queue)
    const observer = new ResizeObserver(queue)
    observer.observe(document.body)
    return () => {
      mounted = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', queue)
      window.removeEventListener('resize', queue)
      document.removeEventListener('focusin', queue)
      document.removeEventListener('focusout', queue)
    }
  }, [])
  return <a className={'studio-whatsapp' + (obscures ? ' contact-hidden' : '')}
    ref={anchor} href={contact.whatsapp} target="_blank" rel="noreferrer">
    <img width="18" height="18" alt="" src="/assets/interface/whatsapp.svg"/> WhatsApp
  </a>
}
