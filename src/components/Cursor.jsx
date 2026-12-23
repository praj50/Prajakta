import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const LABELS = { card: 'View', drag: 'Drag' }

export default function Cursor() {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const ring = useRef(null)
  const dot = useRef(null)
  const label = useRef(null)
  const trail = useRef(null)

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add('has-custom-cursor')
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const m = { x: -100, y: -100 }
    const r = { x: -100, y: -100 }
    let target = { x: -100, y: -100 }
    let magnet = null
    let visible = false
    let raf
    const parts = []
    const ctx = trail.current.getContext('2d')
    const resize = () => {
      trail.current.width = window.innerWidth
      trail.current.height = window.innerHeight
    }
    resize()

    const setState = (state) => {
      ring.current.dataset.state = state
      label.current.textContent = LABELS[state] || ''
    }

    const onMove = (e) => {
      m.x = e.clientX
      m.y = e.clientY
      if (!visible) {
        visible = true
        r.x = m.x
        r.y = m.y
        ring.current.style.opacity = 1
        dot.current.style.opacity = 1
      }
      const el = e.target instanceof Element ? e.target : null
      const hit = el?.closest('[data-cursor], a, button, input, textarea, [role="button"]')
      let state = 'default'
      if (hit) {
        state = hit.dataset.cursor || (hit.matches('input, textarea') ? 'text' : hit.matches('a') ? 'link' : 'button')
      }
      setState(state)

      const mag = el?.closest('[data-magnetic]') || null
      if (mag !== magnet) {
        if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
        magnet = mag
      }
      if (mag) {
        const b = mag.getBoundingClientRect()
        const cx = b.left + b.width / 2
        const cy = b.top + b.height / 2
        gsap.to(mag, { x: (m.x - cx) * 0.3, y: (m.y - cy) * 0.3, duration: 0.3, ease: 'power3.out' })
        target = { x: m.x + (cx - m.x) * 0.35, y: m.y + (cy - m.y) * 0.35 }
      } else {
        target = { x: m.x, y: m.y }
      }
    }
    const onDown = () => ring.current.classList.add('is-down')
    const onUp = () => ring.current.classList.remove('is-down')
    const onLeave = () => {
      visible = false
      ring.current.style.opacity = 0
      dot.current.style.opacity = 0
    }

    let lastX = 0
    let lastY = 0
    const tick = () => {
      r.x += (target.x - r.x) * 0.17
      r.y += (target.y - r.y) * 0.17
      ring.current.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`
      dot.current.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`

      if (!reduced) {
        const speed = Math.hypot(m.x - lastX, m.y - lastY)
        lastX = m.x
        lastY = m.y
        if (visible && speed > 2 && parts.length < 90) {
          for (let i = 0; i < 2; i++) {
            parts.push({
              x: m.x + (Math.random() - 0.5) * 6,
              y: m.y + (Math.random() - 0.5) * 6,
              vx: (Math.random() - 0.5) * 0.8,
              vy: (Math.random() - 0.5) * 0.8,
              life: 1,
              c: Math.random() > 0.5 ? '139,92,246' : '34,211,238',
            })
          }
        }
        ctx.clearRect(0, 0, trail.current.width, trail.current.height)
        ctx.globalCompositeOperation = 'lighter'
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]
          p.life -= 0.035
          if (p.life <= 0) {
            parts.splice(i, 1)
            continue
          }
          p.x += p.vx
          p.y += p.vy
          ctx.fillStyle = `rgba(${p.c},${p.life * 0.8})`
          ctx.beginPath()
          ctx.arc(p.x, p.y, 2.4 * p.life + 0.4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.documentElement.addEventListener('mouseleave', onLeave)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      root.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.removeEventListener('mouseleave', onLeave)
      window.removeEventListener('resize', resize)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <div aria-hidden="true">
      <canvas ref={trail} className="cursor-trail" />
      <div ref={ring} className="cursor-ring" data-state="default" style={{ opacity: 0 }}>
        <span ref={label} className="cursor-label" />
      </div>
      <div ref={dot} className="cursor-dot" style={{ opacity: 0 }} />
    </div>
  )
}
