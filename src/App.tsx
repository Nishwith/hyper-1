import { lazy, Suspense, useEffect } from 'react'
import Hero from './hero/Hero'
import Editorial from './editorial/Editorial'
import { Header, Footer, FloatingContact } from './chrome/Studio'

const EnquiryPage = lazy(() => import('./pages/EnquiryPage'))

export function App() {
  const path = location.pathname.replace(/\/$/, '')
  const enquiry = path === '/enquire'
  useEffect(() => {
    document.title = enquiry ? 'Project enquiry | Hyperdrive X Media' : 'Creativity in Motion | Hyperdrive X Media'
  }, [enquiry])

  return <div id="top">
    <Header enquiry={path !== ''} />
    {enquiry ? <Suspense fallback={<main id="main-content" tabIndex={-1} className="route-status" role="status">Opening the project brief…</main>}><EnquiryPage /></Suspense>
      : path ? <main id="main-content" tabIndex={-1} className="route-status"><h1>Page unavailable</h1><a href="/">Return to the studio</a></main>
      : <main id="main-content" tabIndex={-1}><Hero /><Editorial /></main>}
    <Footer />
    <aside aria-label="Studio contact"><FloatingContact /></aside>
  </div>
}
