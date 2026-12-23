import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Cursor from './components/Cursor'
import { Hero, Marquee, About, Skills, Experience, Projects, Services, Why, Contact, Footer } from './components/Sections'

const NAV = [
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['services', 'Services'],
  ['contact', 'Contact'],
]
const IDS = ['home', ...NAV.map((n) => n[0]), 'why']

function Loader({ onDone }) {
  // Short, real wait: fonts ready (max 1.2s) with a 600ms floor, so it never feels slow.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fonts = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
    const floor = new Promise((r) => setTimeout(r, reduced ? 0 : 600))
    Promise.all([fonts, floor]).then(onDone)
  }, [onDone])
  return (
    <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.35 }} role="status" aria-label="Loading portfolio">
      <p className="loader-name">PK</p>
      <div className="loader-bar">
        <span className="loader-fill" />
      </div>
    </motion.div>
  )
}

export default function App() {
  const [loading, setLoading] = useState(true)
  const [wipe, setWipe] = useState(false)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')

  const done = useCallback(() => setLoading(false), [])

  const goTo = useCallback((id) => {
    setOpen(false)
    const el = document.getElementById(id)
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      el.scrollIntoView()
      return
    }
    setWipe(true)
    setTimeout(() => {
      el.scrollIntoView({ behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' })
      el.setAttribute('tabindex', '-1')
      el.focus({ preventScroll: true })
      setTimeout(() => setWipe(false), 120)
    }, 380)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    IDS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [loading])

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>
      <Cursor />
      <AnimatePresence>{loading && <Loader key="loader" onDone={done} />}</AnimatePresence>
      <motion.div
        className="wipe"
        aria-hidden="true"
        initial={false}
        animate={{ scaleY: wipe ? 1 : 0, originY: wipe ? 0 : 1 }}
        transition={{ duration: 0.38, ease: [0.7, 0, 0.2, 1] }}
      />

      <header className="nav">
        <button className="brand" data-magnetic onClick={() => goTo('home')} aria-label="Prajakta Kulkarni, back to top">
          PK
        </button>
        <nav className={open ? 'open' : ''} aria-label="Primary">
          {NAV.map(([id, label]) => (
            <button key={id} data-magnetic className={current === id ? 'on' : ''} onClick={() => goTo(id)} aria-current={current === id ? 'true' : undefined}>
              {label}
            </button>
          ))}
        </nav>
        <button className="menu-btn" aria-expanded={open} aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </header>

      <aside className="hud" aria-hidden="true">
        {IDS.map((id) => (
          <i key={id} className={current === id ? 'on' : ''} />
        ))}
      </aside>

      <main>
        <Hero goTo={goTo} ready={!loading} />
        <Marquee />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Services />
        <Why />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
