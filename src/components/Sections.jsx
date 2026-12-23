import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { profile, typedRoles, skillGroups, jobs, projects, services, strengths } from '../data'
import { useInView } from './useInView'
import Mascot from './Mascot'

gsap.registerPlugin(ScrollTrigger)

const HeroScene = lazy(() => import('./HeroScene'))
const SkillsScene = lazy(() => import('./SkillsScene'))

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <div className="scene-fallback">{this.props.fallback}</div> : this.props.children
  }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------- small helpers ---------- */
function Words({ text, className, as: Tag = 'h2', delay = 0 }) {
  const words = text.split(' ')
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span className="word-mask" key={i} aria-hidden="true">
          <motion.span
            className="word"
            initial={{ y: '110%' }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: delay + i * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

function Rise({ children, delay = 0, className, ...rest }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

function Typed() {
  const [i, setI] = useState(0)
  const [txt, setTxt] = useState('')
  const [del, setDel] = useState(false)
  useEffect(() => {
    if (reducedMotion()) {
      setTxt(typedRoles[0])
      return
    }
    const full = typedRoles[i]
    const id = setTimeout(
      () => {
        if (!del) {
          setTxt(full.slice(0, txt.length + 1))
          if (txt.length + 1 === full.length) setTimeout(() => setDel(true), 1400)
        } else {
          setTxt(full.slice(0, txt.length - 1))
          if (txt.length - 1 === 0) {
            setDel(false)
            setI((i + 1) % typedRoles.length)
          }
        }
      },
      del ? 32 : 70,
    )
    return () => clearTimeout(id)
  }, [txt, del, i])
  return (
    <span className="typed" aria-hidden="true">
      {txt}
      <i className="caret" />
    </span>
  )
}

function CountUp({ to, suffix = '' }) {
  const ref = useRef(null)
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (reducedMotion()) return setV(to)
      const t0 = performance.now()
      const step = (t) => {
        const p = Math.min(1, (t - t0) / 1400)
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return (
    <strong ref={ref}>
      {v}
      {suffix}
    </strong>
  )
}

const ICONS = [
  <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.6 12h11l2-8H6" /></>,
  <><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></>,
  <><path d="M4 16a8 8 0 1 1 16 0" /><path d="M12 16l4-5" /></>,
  <path d="M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.4 2.4-2.6-.6-.6-2.6z" />,
]

export function Marquee() {
  const items = ['WordPress', 'WooCommerce', 'Elementor Pro', 'Gutenberg', 'HTML5', 'CSS3', 'Figma to WordPress', 'Mobile-First', '80+ websites built']
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[...items, ...items].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  )
}

/* ---------- 01 hero ---------- */
export function Hero({ goTo, ready }) {
  const { ref, seen, active } = useInView('0px')
  const copy = useRef(null)
  const stage = useRef(null)

  useEffect(() => {
    if (reducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.to(stage.current, {
        yPercent: 12,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true },
      })
      gsap.to(copy.current, {
        yPercent: -14,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: '20% top', end: 'bottom top', scrub: true },
      })
    })
    return () => ctx.revert()
  }, [ref])

  return (
    <section id="home" className="hero" ref={ref} aria-label="Introduction">
      <div className="hero-glow" aria-hidden="true" />
      <div className="hero-stage" ref={stage}>
        {seen && (
          <SceneBoundary fallback="3D scene unavailable on this device.">
            <Suspense fallback={<div className="scene-fallback">Loading 3D scene…</div>}>
              <HeroScene active={active} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      <div className="hero-copy" ref={copy}>
        <motion.p className="hero-hello" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.1 }}>
          Hi, I&apos;m
        </motion.p>
        <motion.h1
          className="hero-name"
          initial={{ opacity: 0, y: 40 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1], delay: 0.2 }}
        >
          Prajakta
          <br />
          Kulkarni
        </motion.h1>
        <motion.p className="hero-role" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.5 }}>
          <span className="sr-only">{profile.role}</span>
          <Typed />
        </motion.p>
        <motion.p
          className="hero-headline"
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.7, duration: 0.7 }}
        >
          WordPress websites and WooCommerce stores that turn visitors into leads, bookings and sales.
        </motion.p>
        <motion.div
          className="hero-cta"
          initial={{ opacity: 0, y: 24 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.9, duration: 0.7 }}
        >
          <button className="btn btn-primary" data-magnetic onClick={() => goTo('projects')}>
            View Projects
          </button>
          <button className="btn btn-ghost" data-magnetic onClick={() => goTo('contact')}>
            Contact Me
          </button>
        </motion.div>
        <motion.ul className="hero-chips" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 1.1 }}>
          <li><b>80+</b> websites built</li>
          <li><b>3+</b> years</li>
          <li><b>Full</b> WooCommerce stores</li>
        </motion.ul>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span />
      </div>
    </section>
  )
}

/* ---------- 02 about ---------- */
export function About() {
  return (
    <section id="about" className="section">
      <div className="wrap about-grid">
        <div>
          <Words text="Developer who owns the whole build." className="h2" />
          <Rise delay={0.1}>
            <p className="lead">{profile.summary}</p>
            <p className="body">{profile.solo}</p>
          </Rise>
        </div>
        <div className="about-side">
          <Mascot pose="wave" say="Hi! I build every site myself." inline />
          <Rise className="glass stats" delay={0.15}>
            <div>
              <CountUp to={80} suffix="+" />
              <span>websites built and launched</span>
            </div>
            <div>
              <CountUp to={3} suffix="+" />
              <span>years building WordPress websites</span>
            </div>
            <div>
              <CountUp to={1} />
              <span>developer handling each project from planning to launch</span>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  )
}

/* ---------- 03 skills universe ---------- */
export function Skills() {
  const { ref, seen, active } = useInView('100px')
  const [hover, setHover] = useState(null)
  return (
    <section id="skills" className="section" ref={ref}>
      <div className="wrap">
        <Mascot pose="point" say="WordPress is my home base." />
        <Words text="Skills universe" className="h2" />
        <Rise delay={0.1}>
          <p className="lead narrow">WordPress sits at the center. Drag the orbit to spin it, hover a skill to light it up.</p>
        </Rise>
        <div className="universe glass">
          {seen && (
            <SceneBoundary fallback="Interactive skills view unavailable. The full list is below.">
              <Suspense fallback={<div className="scene-fallback">Loading skills universe…</div>}>
                <SkillsScene active={active} onHover={setHover} />
              </Suspense>
            </SceneBoundary>
          )}
          <div className="universe-tip" aria-hidden="true" style={hover ? { borderColor: hover.color } : undefined}>
            {hover ? hover.label : 'Hover a skill'}
          </div>
        </div>
        <div className="skill-groups">
          {[{ name: 'Platforms', color: '#8b5cf6', items: ['WordPress', ...skillGroups[0].items] }, ...skillGroups.slice(1)].map((g, i) => (
            <Rise key={g.name} delay={i * 0.07} className="glass skill-card" style={{ '--c': g.color }}>
              <h3>{g.name}</h3>
              <ul>
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 04 experience ---------- */
export function Experience() {
  const line = useRef(null)
  const wrap = useRef(null)
  useEffect(() => {
    if (reducedMotion()) {
      gsap.set(line.current, { scaleY: 1 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        line.current,
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: wrap.current, start: 'top 70%', end: 'bottom 60%', scrub: true } },
      )
    })
    return () => ctx.revert()
  }, [])
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <Mascot pose="flag" say="3+ years and counting." />
        <Words text="Experience" className="h2" />
        <div className="timeline" ref={wrap}>
          <div className="tl-rail" aria-hidden="true">
            <div className="tl-fill" ref={line} />
          </div>
          {jobs.map((j, i) => (
            <Rise key={j.company} className="tl-item" delay={0.05}>
              <span className="tl-dot" aria-hidden="true" />
              <div className="glass tl-card">
                <p className="tl-period">{j.period}</p>
                <h3>{j.role}</h3>
                <p className="tl-company">{j.company}</p>
                <ul>
                  {j.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 05 projects ---------- */
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function ProjectCard({ p, i }) {
  const card = useRef(null)
  const [img, setImg] = useState(true)
  const onMove = (e) => {
    if (reducedMotion()) return
    const b = card.current.getBoundingClientRect()
    const x = (e.clientX - b.left) / b.width - 0.5
    const y = (e.clientY - b.top) / b.height - 0.5
    gsap.to(card.current, { rotateY: x * 12, rotateX: -y * 12, duration: 0.4, ease: 'power2.out', transformPerspective: 900 })
    card.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    card.current.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = () => gsap.to(card.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' })
  return (
    <Rise delay={(i % 3) * 0.08}>
      <a
        ref={card}
        className="project glass"
        href={`https://${p.domain}`}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor="card"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        aria-label={`${p.name}, opens ${p.domain} in a new tab`}
        style={{ '--h': 255 + ((i * 23) % 80) }}
      >
        <div className="shot">
          <div className="bar">
            <i />
            <i />
            <i />
            <span>{p.domain}</span>
          </div>
          <div className="shot-body">
            <b>{p.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</b>
            {img && (
              <img
                src={`${import.meta.env.BASE_URL}projects/${slug(p.name)}.jpg`}
                alt=""
                loading="lazy"
                onError={() => setImg(false)}
              />
            )}
          </div>
        </div>
        <div className="project-meta">
          <h3>{p.name}</h3>
          <p>{p.domain}</p>
          <span className="tag">WordPress</span>
        </div>
      </a>
    </Rise>
  )
}

export function Projects() {
  return (
    <section id="projects" className="section">
      <div className="wrap">
        <Mascot pose="laptop" say="80+ sites and growing." />
        <Words text="Live projects" className="h2" />
        <Rise delay={0.1}>
          <p className="lead narrow">Ten featured sites from the 80+ I have built and launched. Each card opens the live site.</p>
        </Rise>
        <div className="project-grid">
          {projects.map((p, i) => (
            <ProjectCard key={p.domain} p={p} i={i} />
          ))}
          <Rise delay={0.1}>
            <a className="project more glass" href="#contact" data-cursor="card" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) }}>
              <b>+70</b>
              <h3>More websites</h3>
              <p>Ask me for examples that match your industry.</p>
            </a>
          </Rise>
        </div>
      </div>
    </section>
  )
}

/* ---------- 06 services ---------- */
export function Services() {
  return (
    <section id="services" className="section">
      <div className="wrap">
        <Mascot pose="wrench" say="Tell me what you need." />
        <Words text="What I can build for you" className="h2" />
        <div className="service-list">
          {services.map((s, i) => (
            <Rise key={s.title} delay={i * 0.06} className="service glass" data-cursor="card">
              <span className="ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{ICONS[i]}</svg>
              </span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- 07 why ---------- */
export function Why() {
  return (
    <section id="why" className="section">
      <div className="wrap why-grid">
        <div>
          <Words text="Why work with me" className="h2" />
          <Rise delay={0.1}>
            <p className="lead">A project with one owner moves faster and breaks less. These are the habits that make that true.</p>
          </Rise>
          <Mascot pose="thumb" say="One owner, fewer surprises." inline />
        </div>
        <ol className="why-list">
          {strengths.map((s, i) => (
            <motion.li
              key={s.title}
              className="why-item"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: i * 0.06, ease: 'easeOut' }}
            >
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* ---------- 08 contact ---------- */
export function Contact() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }
  return (
    <section id="contact" className="section contact">
      <div className="wrap contact-box glass">
        <Mascot pose="phone" say="Let's build yours!" />
        <Words text="Have a website to build? Let's talk." className="h2 big" />
        <Rise delay={0.1}>
          <p className="lead narrow">After 80+ websites, I know what makes a project run smoothly. Tell me what you need and when you need it.</p>
          <div className="hero-cta">
            <a
              className="btn btn-primary"
              data-magnetic
              href={`mailto:${profile.email}?subject=${encodeURIComponent('Website project enquiry')}`}
            >
              Email me
            </a>
            <a className="btn btn-ghost" data-magnetic href={profile.whatsapp} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <button className="btn btn-ghost" data-magnetic onClick={copy}>
              {copied ? 'Email copied' : 'Copy email'}
            </button>
          </div>
          <dl className="contact-list">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone / WhatsApp</dt>
              <dd>
                <a href={profile.phoneHref}>{profile.phone}</a>
              </dd>
            </div>
          </dl>
          <span className="sr-only" role="status">
            {copied ? 'Email address copied to clipboard' : ''}
          </span>
        </Rise>
      </div>
    </section>
  )
}

/* ---------- 09 footer ---------- */
export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <p>© {new Date().getFullYear()} Prajakta Kulkarni. WordPress Developer.</p>
        <nav aria-label="Footer">
          <a href={`mailto:${profile.email}`}>Email</a>
          <a href={profile.whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={profile.phoneHref}>Call</a>
        </nav>
      </div>
    </footer>
  )
}
