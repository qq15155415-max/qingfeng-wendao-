import { useEffect, useRef } from 'react'
import type { ShowcasePalette } from '../game/showcaseVfx'

export type ShowcaseVfxKind = 'relic' | 'mount' | 'bow'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  tone: 0 | 1 | 2
  orbit: boolean
  angle: number
  radius: number
  spin: number
}

function hexRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const n = Number.parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function rgba(hex: string, a: number): string {
  const [r, g, b] = hexRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}

function toneOf(palette: ShowcasePalette, tone: 0 | 1 | 2): string {
  if (tone === 1) return palette.secondary
  if (tone === 2) return palette.accent
  return palette.primary
}

function spawnParticle(w: number, h: number, intensity: number, orbit: boolean): Particle {
  const cx = w * 0.5
  const cy = h * 0.48
  if (orbit) {
    const angle = Math.random() * Math.PI * 2
    const radius = Math.min(w, h) * (0.22 + Math.random() * 0.2)
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius * 0.78,
      vx: 0,
      vy: 0,
      life: 1.4 + Math.random() * 1.8,
      max: 2.4,
      size: 3.2 + Math.random() * 4.4 + intensity * 2.2,
      tone: Math.floor(Math.random() * 3) as 0 | 1 | 2,
      orbit: true,
      angle,
      radius,
      spin: (0.55 + Math.random() * 0.7 + intensity * 0.35) * (Math.random() > 0.5 ? 1 : -1),
    }
  }
  return {
    x: w * (0.18 + Math.random() * 0.64),
    y: h * (0.62 + Math.random() * 0.32),
    vx: (Math.random() - 0.5) * (18 + intensity * 16),
    vy: -(28 + Math.random() * 42 + intensity * 28),
    life: 0.9 + Math.random() * 1.3,
    max: 1.8,
    size: 4 + Math.random() * 6 + intensity * 3.5,
    tone: Math.floor(Math.random() * 3) as 0 | 1 | 2,
    orbit: false,
    angle: 0,
    radius: 0,
    spin: 0,
  }
}

function drawBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size)
  g.addColorStop(0, rgba(color, Math.min(1, alpha)))
  g.addColorStop(0.28, rgba(color, alpha * 0.55))
  g.addColorStop(0.62, rgba(color, alpha * 0.18))
  g.addColorStop(1, rgba(color, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, size, 0, Math.PI * 2)
  ctx.fill()
}

function drawHalo(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: ShowcasePalette,
  intensity: number,
  kind: ShowcaseVfxKind,
  dualRing: boolean,
) {
  const cx = w * 0.5
  const cy = h * 0.48
  const base = Math.min(w, h) * (kind === 'relic' ? 0.34 : 0.38)
  const pulse = 0.86 + Math.sin(t * (1.6 + intensity)) * 0.14
  const speed = 0.35 + intensity * 0.55

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(t * speed)
  ctx.strokeStyle = rgba(palette.primary, 0.28 + intensity * 0.42)
  ctx.lineWidth = 2.2 + intensity * 2.4
  ctx.beginPath()
  ctx.arc(0, 0, base * pulse, 0, Math.PI * 2)
  ctx.stroke()

  const ticks = kind === 'relic' ? 8 : 12
  for (let i = 0; i < ticks; i += 1) {
    const a = (i / ticks) * Math.PI * 2
    const inner = base * 0.9
    const outer = base * (kind === 'relic' ? 1.12 : 1.08)
    ctx.strokeStyle = rgba(i % 2 === 0 ? palette.secondary : palette.accent, 0.35 + intensity * 0.4)
    ctx.lineWidth = kind === 'relic' ? 2.4 : 1.6
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner)
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer)
    ctx.stroke()
  }
  ctx.restore()

  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(-t * (speed * 0.72 + 0.18))
  ctx.strokeStyle = rgba(palette.secondary, 0.22 + intensity * 0.38)
  ctx.lineWidth = 1.4 + intensity * 1.6
  ctx.setLineDash(kind === 'relic' ? [10, 8] : [6, 10])
  ctx.beginPath()
  ctx.arc(0, 0, base * (dualRing || kind === 'relic' ? 1.18 : 1.12) * pulse, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  if (dualRing) {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(t * (speed * 0.45))
    ctx.strokeStyle = rgba(palette.accent, 0.2 + intensity * 0.35)
    ctx.lineWidth = 3 + intensity * 2
    ctx.beginPath()
    ctx.arc(0, 0, base * 1.28 * pulse, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  drawBloom(ctx, cx, cy, base * (1.15 + intensity * 0.25), palette.primary, 0.16 + intensity * 0.22)
}

function drawSheen(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, palette: ShowcasePalette, intensity: number) {
  const cycle = 2.4
  const phase = (t % cycle) / cycle
  const x = -w * 0.35 + phase * w * 1.7
  ctx.save()
  ctx.translate(x, 0)
  ctx.rotate(-0.55)
  const band = ctx.createLinearGradient(0, 0, w * 0.22, 0)
  band.addColorStop(0, 'rgba(255,255,255,0)')
  band.addColorStop(0.45, rgba('#fff8e0', 0.08 + intensity * 0.16))
  band.addColorStop(0.5, rgba(palette.accent, 0.28 + intensity * 0.32))
  band.addColorStop(0.55, rgba('#ffffff', 0.18 + intensity * 0.2))
  band.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = band
  ctx.fillRect(0, -h, w * 0.22, h * 3)
  ctx.restore()
}

function drawLightning(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  palette: ShowcasePalette,
  intensity: number,
) {
  if (intensity < 0.62) return
  const flash = Math.sin(t * 9.5)
  if (flash < 0.72) return
  const cx = w * 0.5
  const cy = h * 0.48
  ctx.strokeStyle = rgba(palette.secondary, 0.35 + intensity * 0.4)
  ctx.lineWidth = 1.4 + intensity
  ctx.beginPath()
  let x = cx - w * 0.18
  let y = cy - h * 0.16
  ctx.moveTo(x, y)
  for (let i = 0; i < 5; i += 1) {
    x += w * 0.07 + Math.sin(t * 13 + i) * 8
    y += (i % 2 === 0 ? 1 : -1) * h * 0.05
    ctx.lineTo(x, y)
  }
  ctx.stroke()
}

export function ShowcaseVfxCanvas({
  palette,
  intensity,
  kind,
  dualRing = false,
}: {
  palette: ShowcasePalette
  intensity: number
  kind: ShowcaseVfxKind
  dualRing?: boolean
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteRef = useRef(palette)
  const intensityRef = useRef(intensity)
  const kindRef = useRef(kind)
  const dualRef = useRef(dualRing)

  useEffect(() => {
    paletteRef.current = palette
    intensityRef.current = intensity
    kindRef.current = kind
    dualRef.current = dualRing
  }, [palette, intensity, kind, dualRing])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let raf = 0
    let running = true
    let last = performance.now()
    const particles: Particle[] = []
    const dprCap = 1.5

    const resize = () => {
      const rect = parent.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const w = Math.max(1, Math.floor(rect.width))
      const h = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(parent)
    resize()

    const tick = (now: number) => {
      if (!running) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      const pal = paletteRef.current
      const inten = Math.max(0.2, Math.min(1, intensityRef.current))
      const mode = kindRef.current
      const dual = dualRef.current
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      const riseTarget = Math.round(14 + inten * 26)
      const orbitTarget = Math.round(6 + inten * 10)

      let rise = 0
      let orbit = 0
      for (const p of particles) {
        if (p.orbit) orbit += 1
        else rise += 1
      }
      while (rise < riseTarget) {
        particles.push(spawnParticle(w, h, inten, false))
        rise += 1
      }
      while (orbit < orbitTarget) {
        particles.push(spawnParticle(w, h, inten, true))
        orbit += 1
      }

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      drawHalo(ctx, w, h, t, pal, inten, mode, dual)
      drawLightning(ctx, w, h, t, pal, inten)

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i]!
        p.life -= dt
        if (p.life <= 0) {
          particles[i] = spawnParticle(w, h, inten, p.orbit)
          continue
        }
        if (p.orbit) {
          p.angle += p.spin * dt
          const cx = w * 0.5
          const cy = h * 0.48
          p.x = cx + Math.cos(p.angle) * p.radius
          p.y = cy + Math.sin(p.angle) * p.radius * 0.78
        } else {
          p.x += p.vx * dt
          p.y += p.vy * dt
          p.vx += Math.sin(t * 2 + p.y * 0.02) * 8 * dt
        }
        const fade = Math.max(0, p.life / p.max)
        const color = toneOf(pal, p.tone)
        const bloom = p.size * (2.4 + inten * 1.4)
        drawBloom(ctx, p.x, p.y, bloom, color, 0.22 + inten * 0.28 * fade)
        drawBloom(ctx, p.x, p.y, p.size * 0.7, '#fff8e8', 0.35 * fade)
        if (!p.orbit) {
          drawBloom(ctx, p.x - p.vx * 0.03, p.y - p.vy * 0.03, bloom * 0.7, color, 0.12 * fade)
        }
      }

      drawSheen(ctx, w, h, t, pal, inten)
      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      running = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      particles.length = 0
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
  }, [])

  return <canvas ref={canvasRef} className="showcase-vfx-canvas" aria-hidden="true" />
}
