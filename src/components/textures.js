import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

function finish(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

/** Generic hook: draws on a canvas, redraws once web fonts are ready. */
export function useCanvasTexture(w, h, draw, deps = []) {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    draw(canvas.getContext('2d'), w, h)
    return { canvas, texture: finish(canvas) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => {
    let alive = true
    document.fonts?.ready.then(() => {
      if (!alive) return
      const g = canvas.getContext('2d')
      g.clearRect(0, 0, w, h)
      draw(g, w, h)
      texture.needsUpdate = true
    })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canvas])
  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

export function useGlowText(text, color = '#22d3ee', size = 150) {
  return useCanvasTexture(
    512,
    256,
    (g, w, h) => {
      g.font = `800 ${size}px Unbounded, system-ui, sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.shadowColor = color
      g.shadowBlur = 34
      g.fillStyle = '#ffffff'
      g.fillText(text, w / 2, h / 2)
      g.shadowBlur = 0
      g.globalAlpha = 0.55
      g.strokeStyle = color
      g.lineWidth = 3
      g.strokeText(text, w / 2, h / 2)
    },
    [text, color, size],
  )
}

export function usePillTexture(text, color) {
  return useCanvasTexture(
    512,
    128,
    (g, w, h) => {
      g.fillStyle = 'rgba(8,8,16,0.82)'
      roundRect(g, 6, 6, w - 12, h - 12, 56)
      g.fill()
      g.strokeStyle = color
      g.lineWidth = 4
      g.shadowColor = color
      g.shadowBlur = 14
      g.stroke()
      g.shadowBlur = 0
      g.fillStyle = color
      g.beginPath()
      g.arc(54, h / 2, 11, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#f4f4ff'
      g.font = '600 44px Figtree, system-ui, sans-serif'
      g.textAlign = 'left'
      g.textBaseline = 'middle'
      g.fillText(text, 84, h / 2 + 2)
    },
    [text, color],
  )
}

export function useCodePanelTexture() {
  return useCanvasTexture(640, 420, (g, w, h) => {
    g.fillStyle = 'rgba(10,12,28,0.88)'
    roundRect(g, 4, 4, w - 8, h - 8, 26)
    g.fill()
    g.strokeStyle = '#22d3ee'
    g.lineWidth = 3
    g.stroke()
    ;['#8b5cf6', '#22d3ee', '#3b82f6'].forEach((c, i) => {
      g.fillStyle = c
      g.beginPath()
      g.arc(40 + i * 28, 40, 8, 0, Math.PI * 2)
      g.fill()
    })
    const lines = [
      [['<section ', '#8b5cf6'], ['class="hero">', '#22d3ee']],
      [['  <h1>', '#8b5cf6'], ['Fast. Mobile-first.', '#e9e9ff'], ['</h1>', '#8b5cf6']],
      [['  <a ', '#8b5cf6'], ['class="btn">', '#22d3ee'], ['Book now', '#e9e9ff']],
      [['</section>', '#8b5cf6']],
      [['', '#fff']],
      [['.hero ', '#22d3ee'], ['{ display: grid;', '#e9e9ff']],
      [['  gap: ', '#e9e9ff'], ['clamp(1rem, 4vw, 3rem);', '#3b82f6']],
      [['  min-height: ', '#e9e9ff'], ['100svh; }', '#3b82f6']],
      [['', '#fff']],
      [['@media ', '#8b5cf6'], ['(max-width: 768px)', '#22d3ee'], [' { ... }', '#e9e9ff']],
    ]
    g.font = '500 25px ui-monospace, SFMono-Regular, Menlo, monospace'
    g.textBaseline = 'middle'
    lines.forEach((segs, i) => {
      let x = 34
      segs.forEach(([t, c]) => {
        g.fillStyle = c
        g.fillText(t, x, 92 + i * 31)
        x += g.measureText(t).width
      })
    })
  })
}

export function useStorePanelTexture() {
  return useCanvasTexture(480, 520, (g, w, h) => {
    g.fillStyle = 'rgba(10,12,28,0.88)'
    roundRect(g, 4, 4, w - 8, h - 8, 26)
    g.fill()
    g.strokeStyle = '#8b5cf6'
    g.lineWidth = 3
    g.stroke()
    g.fillStyle = '#8b5cf6'
    roundRect(g, 28, 28, w - 56, 36, 10)
    g.fill()
    for (let i = 0; i < 4; i++) {
      const x = 28 + (i % 2) * 218
      const y = 92 + Math.floor(i / 2) * 170
      g.fillStyle = 'rgba(34,211,238,0.14)'
      roundRect(g, x, y, 206, 120, 14)
      g.fill()
      g.fillStyle = 'rgba(255,255,255,0.7)'
      roundRect(g, x + 14, y + 134 - 24, 90, 10, 5)
      g.fill()
    }
    g.fillStyle = '#22d3ee'
    roundRect(g, 28, h - 92, w - 56, 58, 16)
    g.fill()
    g.fillStyle = '#050507'
    g.font = '700 26px Figtree, system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('Checkout ready', w / 2, h - 62)
  })
}

export function useKeyboardTexture() {
  return useCanvasTexture(512, 192, (g, w, h) => {
    g.strokeStyle = '#22d3ee'
    g.lineWidth = 3
    g.shadowColor = '#22d3ee'
    g.shadowBlur = 10
    const rows = 4
    for (let r = 0; r < rows; r++) {
      const cols = 11 - (r === 3 ? 4 : 0)
      const offset = r === 3 ? 100 : 12
      for (let c = 0; c < cols; c++) {
        roundRect(g, offset + c * 44, 14 + r * 44, 36, 36, 8)
        g.stroke()
      }
    }
  })
}
