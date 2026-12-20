import { useEffect, useRef } from 'react'
import type { ShowcasePalette, ShowcaseVfxStyle } from '../game/showcaseVfx'

export type ShowcaseVfxKind = 'relic' | 'mount' | 'bow'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  tone: number
  seed: number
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

function bloom(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size)
  g.addColorStop(0, rgba(color, Math.min(1, alpha)))
  g.addColorStop(0.35, rgba(color, alpha * 0.45))
  g.addColorStop(1, rgba(color, 0))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, size, 0, Math.PI * 2)
  ctx.fill()
}

function spawn(style: ShowcaseVfxStyle, w: number, h: number): Particle {
  const seed = Math.random()
  const base: Particle = {
    x: Math.random() * w,
    y: Math.random() * h,
    vx: 0,
    vy: 0,
    life: 0.8 + Math.random() * 1.4,
    max: 1.8,
    size: 2 + Math.random() * 4,
    tone: Math.floor(Math.random() * 5),
    seed,
  }
  switch (style) {
    case 'sword_dragon_pillar':
    case 'solar_roar_flame':
    case 'qilin_inferno':
      return { ...base, x: w * (0.28 + Math.random() * 0.44), y: h * (0.72 + Math.random() * 0.24), vy: -(40 + Math.random() * 70), vx: (Math.random() - 0.5) * 18 }
    case 'imperial_seal_quake':
      return { ...base, x: w * (0.3 + Math.random() * 0.4), y: h * 0.2, vy: 28 + Math.random() * 36, vx: (Math.random() - 0.5) * 12 }
    case 'bell_sonic_ripples':
      return { ...base, x: w * (0.35 + Math.random() * 0.3), y: h * (0.55 + Math.random() * 0.2), vy: -(18 + Math.random() * 28), vx: (Math.random() - 0.5) * 10 }
    case 'gourd_spirit_vortex':
      return { ...base, x: w * 0.5, y: h * 0.42, vx: Math.cos(seed * 12) * 30, vy: Math.sin(seed * 12) * 18 }
    case 'frost_mirror_prism':
    case 'moon_frost':
    case 'icicle_chill_mist':
      return { ...base, x: Math.random() * w, y: -8, vy: 18 + Math.random() * 28, vx: (Math.random() - 0.5) * 12 }
    case 'needle_fan_barrage':
      return { ...base, x: w * 0.5, y: h * 0.5, vx: 0, vy: 0, life: 0.35 + Math.random() * 0.35, max: 0.7 }
    case 'peacock_iridescent_fan':
      return { ...base, x: w * 0.5, y: h * 0.58, life: 1.1 + Math.random(), max: 2.1 }
    case 'crimson_flash_slash':
      return { ...base, x: Math.random() * w, y: Math.random() * h, vx: 40, vy: 18, life: 0.4 + Math.random() * 0.4, max: 0.8 }
    case 'golden_serpent_arc':
      return { ...base, x: w * 0.5, y: h * 0.5, life: 1.2 + Math.random(), max: 2.2 }
    case 'wind_gallop':
    case 'gale_volley':
      return { ...base, x: -10, y: h * (0.18 + Math.random() * 0.64), vx: 90 + Math.random() * 80, vy: (Math.random() - 0.5) * 10, life: 0.5 + Math.random() * 0.5, max: 1 }
    case 'earth_thunder':
      return { ...base, x: w * (0.2 + Math.random() * 0.6), y: h * 0.78, vy: -(10 + Math.random() * 20), vx: (Math.random() - 0.5) * 30 }
    case 'dragon_tempest':
    case 'sky_thunder_string':
      return { ...base, x: Math.random() * w, y: Math.random() * h * 0.7, life: 0.25 + Math.random() * 0.3, max: 0.55 }
    case 'jade_lotus_aura':
      return { ...base, x: w * (0.25 + Math.random() * 0.5), y: h * 0.82, vy: -(16 + Math.random() * 22), vx: (Math.random() - 0.5) * 16 }
    case 'cosmic_starlight':
      return { ...base, x: Math.random() * w, y: Math.random() * h, life: 0.8 + Math.random() * 1.4, max: 2.2 }
    case 'wind_converge':
      return { ...base, x: Math.random() * w, y: Math.random() * h, vx: (w * 0.5 - base.x) * 0.4, vy: (h * 0.42 - base.y) * 0.4 }
    case 'sun_flare':
    case 'sovereign_beam':
      return { ...base, x: w * (0.3 + Math.random() * 0.4), y: h * (0.3 + Math.random() * 0.4), vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 50, life: 0.5 + Math.random() * 0.6, max: 1.1 }
    default:
      return base
  }
}

function jagged(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segs: number,
  amp: number,
  t: number,
) {
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  for (let i = 1; i < segs; i += 1) {
    const p = i / segs
    const nx = x0 + (x1 - x0) * p + Math.sin(t * 17 + i * 2.1) * amp
    const ny = y0 + (y1 - y0) * p + Math.cos(t * 13 + i * 1.7) * amp * 0.6
    ctx.lineTo(nx, ny)
  }
  ctx.lineTo(x1, y1)
  ctx.stroke()
}

function hexagon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number) {
  ctx.beginPath()
  for (let i = 0; i < 6; i += 1) {
    const a = rot + (i / 6) * Math.PI * 2
    const px = x + Math.cos(a) * r
    const py = y + Math.sin(a) * r
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function drawStyle(
  ctx: CanvasRenderingContext2D,
  style: ShowcaseVfxStyle,
  w: number,
  h: number,
  t: number,
  pal: ShowcasePalette,
  inten: number,
) {
  const cx = w * 0.5
  const cy = h * 0.48
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  switch (style) {
    case 'sword_dragon_pillar': {
      for (let i = 0; i < 5; i += 1) {
        const x = cx + (i - 2) * w * 0.08
        const pulse = 0.45 + Math.sin(t * 3.2 + i) * 0.2
        const grd = ctx.createLinearGradient(x, h, x, h * 0.08)
        grd.addColorStop(0, rgba('#FFB23E', 0))
        grd.addColorStop(0.35, rgba(pal.primary, 0.18 + inten * 0.22 * pulse))
        grd.addColorStop(1, rgba('#FFF6D8', 0.08 + inten * 0.2))
        ctx.fillStyle = grd
        ctx.fillRect(x - 5 - inten * 4, h * 0.08, 10 + inten * 8, h * 0.86)
      }
      for (let i = 0; i < 3; i += 1) {
        const phase = (t * (0.7 + i * 0.18) + i * 0.33) % 1
        ctx.strokeStyle = rgba(i % 2 ? pal.accent : pal.secondary, 0.35 + inten * 0.4)
        ctx.lineWidth = 2.2 + inten * 2
        ctx.beginPath()
        ctx.moveTo(-20, h * (0.18 + i * 0.22) + phase * 40)
        ctx.lineTo(w + 20, h * (0.62 + i * 0.1) - phase * 50)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(w + 20, h * (0.2 + i * 0.18) + phase * 30)
        ctx.lineTo(-20, h * (0.7 - i * 0.08) - phase * 36)
        ctx.stroke()
      }
      break
    }
    case 'imperial_seal_quake': {
      for (let i = 0; i < 4; i += 1) {
        const pulse = ((t * 0.55 + i * 0.22) % 1)
        const s = 28 + pulse * Math.min(w, h) * 0.42
        ctx.save()
        ctx.translate(cx, cy + 8)
        ctx.rotate(Math.PI / 8)
        ctx.strokeStyle = rgba(pal.primary, (1 - pulse) * (0.35 + inten * 0.4))
        ctx.lineWidth = 2.4
        ctx.strokeRect(-s, -s, s * 2, s * 2)
        ctx.rotate(Math.PI / 4)
        ctx.strokeStyle = rgba(pal.secondary, (1 - pulse) * 0.28)
        ctx.strokeRect(-s * 0.82, -s * 0.82, s * 1.64, s * 1.64)
        ctx.restore()
      }
      for (let i = 0; i < 7; i += 1) {
        const x = cx + (i - 3) * 16
        ctx.strokeStyle = rgba(pal.accent, 0.18 + inten * 0.22)
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, 8)
        ctx.lineTo(x + Math.sin(t + i) * 4, h * 0.72)
        ctx.stroke()
      }
      break
    }
    case 'bell_sonic_ripples': {
      for (let i = 0; i < 5; i += 1) {
        const pulse = (t * 0.7 + i * 0.18) % 1
        const rx = 24 + pulse * w * 0.46
        const ry = 10 + pulse * h * 0.2
        ctx.strokeStyle = rgba(pal.primary, (1 - pulse) * (0.4 + inten * 0.4))
        ctx.lineWidth = 2.6 - pulse
        ctx.beginPath()
        ctx.ellipse(cx, cy + 18, rx, ry, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.strokeStyle = rgba(pal.secondary, (1 - pulse) * 0.25)
        ctx.beginPath()
        ctx.ellipse(cx, cy + 18, rx * 0.92, ry * 1.18, 0.08, 0, Math.PI * 2)
        ctx.stroke()
      }
      break
    }
    case 'gourd_spirit_vortex': {
      for (let ribbon = 0; ribbon < 4; ribbon += 1) {
        ctx.beginPath()
        for (let i = 0; i <= 36; i += 1) {
          const p = i / 36
          const ang = t * (1.4 + ribbon * 0.25) + p * Math.PI * 4 + ribbon
          const rad = 10 + p * Math.min(w, h) * 0.34
          const x = cx + Math.cos(ang) * rad
          const y = cy + 10 + Math.sin(ang) * rad * 0.55 - p * 28
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = rgba(ribbon % 2 ? pal.primary : pal.accent, 0.35 + inten * 0.3)
        ctx.lineWidth = 2.4
        ctx.stroke()
      }
      for (let i = 0; i < 5; i += 1) {
        const a = t * 1.6 + i * 1.25
        const x = cx + Math.sin(a) * 46
        const y = cy + Math.sin(a * 2) * 22
        bloom(ctx, x, y, 10 + inten * 6, i % 2 ? pal.primary : '#C084FC', 0.45)
      }
      break
    }
    case 'frost_mirror_prism': {
      for (let i = 0; i < 6; i += 1) {
        const bloomT = (Math.sin(t * 1.4 + i) + 1) / 2
        const a = (i / 6) * Math.PI * 2 + t * 0.15
        const x = cx + Math.cos(a) * (38 + bloomT * 28)
        const y = cy + Math.sin(a) * (30 + bloomT * 22)
        ctx.strokeStyle = rgba(pal.secondary, 0.35 + bloomT * 0.45)
        ctx.lineWidth = 1.6
        hexagon(ctx, x, y, 10 + bloomT * 10, t * 0.4 + i)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(cx, cy)
        ctx.lineTo(x, y)
        ctx.strokeStyle = rgba(pal.accent, 0.18 + bloomT * 0.25)
        ctx.stroke()
      }
      for (let i = 0; i < 4; i += 1) {
        ctx.strokeStyle = rgba('#E0F7FF', 0.18 + inten * 0.2)
        ctx.lineWidth = 6
        ctx.beginPath()
        ctx.moveTo(cx - 80 + i * 18, 0)
        ctx.lineTo(cx + 40 + i * 10, h)
        ctx.stroke()
      }
      break
    }
    case 'needle_fan_barrage': {
      const burst = (t * 2.4) % 1
      for (let i = 0; i < 14; i += 1) {
        const a = -0.9 + (i / 13) * 1.8
        const len = 20 + burst * Math.min(w, h) * 0.46
        ctx.strokeStyle = rgba(i % 2 ? pal.secondary : pal.primary, (1 - burst) * 0.85)
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(cx, cy + 8)
        ctx.lineTo(cx + Math.cos(a) * len, cy + 8 + Math.sin(a) * len)
        ctx.stroke()
      }
      if (burst < 0.25) {
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2
          bloom(ctx, cx + Math.cos(a) * 18, cy + Math.sin(a) * 12, 8, '#F8FBFF', 0.7)
        }
      }
      break
    }
    case 'peacock_iridescent_fan': {
      const colors = ['#34D399', '#38BDF8', '#F5D76E', '#F43F5E', '#A78BFA']
      const open = 0.55 + Math.sin(t * 1.3) * 0.2
      for (let i = 0; i < 9; i += 1) {
        const a = -Math.PI * open + (i / 8) * Math.PI * open * 2 - Math.PI / 2
        ctx.strokeStyle = rgba(colors[i % colors.length]!, 0.45 + inten * 0.3)
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.moveTo(cx, cy + 30)
        ctx.quadraticCurveTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 20, cx + Math.cos(a) * 92, cy + 18 + Math.sin(a) * 70)
        ctx.stroke()
        bloom(ctx, cx + Math.cos(a) * 88, cy + 16 + Math.sin(a) * 66, 8, colors[i % colors.length]!, 0.55)
      }
      break
    }
    case 'crimson_flash_slash': {
      for (let i = 0; i < 3; i += 1) {
        const phase = (t * (1.6 + i * 0.3) + i * 0.27) % 1
        ctx.strokeStyle = rgba(i === 1 ? '#F8FAFC' : pal.primary, 0.15 + (1 - Math.abs(phase - 0.5) * 2) * 0.7)
        ctx.lineWidth = 3 + i
        ctx.beginPath()
        ctx.moveTo(-10, h * (0.2 + i * 0.18) + phase * 30)
        ctx.lineTo(w + 10, h * (0.72 - i * 0.12) - phase * 20)
        ctx.stroke()
      }
      break
    }
    case 'icicle_chill_mist': {
      const mist = ctx.createLinearGradient(0, h * 0.35, 0, h)
      mist.addColorStop(0, rgba(pal.primary, 0))
      mist.addColorStop(1, rgba('#A5F3FC', 0.22 + inten * 0.16))
      ctx.fillStyle = mist
      ctx.fillRect(0, h * 0.35, w, h * 0.65)
      for (let i = 0; i < 7; i += 1) {
        const x = w * (0.18 + i * 0.1)
        const flash = (Math.sin(t * 6 + i) + 1) / 2
        ctx.strokeStyle = rgba('#F0FDFF', 0.25 + flash * 0.55)
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(x, cy - 30)
        ctx.lineTo(x + 3, cy + 8 + flash * 10)
        ctx.stroke()
      }
      break
    }
    case 'golden_serpent_arc': {
      for (let s = 0; s < 3; s += 1) {
        ctx.beginPath()
        for (let i = 0; i <= 40; i += 1) {
          const p = i / 40
          const x = w * 0.12 + p * w * 0.76
          const y = cy + Math.sin(p * Math.PI * 4 + t * 3 + s) * (18 + s * 8)
          if (i === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = rgba(s === 1 ? '#34D399' : pal.primary, 0.4 + inten * 0.35)
        ctx.lineWidth = 2.4
        ctx.stroke()
      }
      break
    }
    case 'wind_gallop': {
      for (let i = 0; i < 9; i += 1) {
        const y = h * (0.18 + i * 0.08)
        const x = ((t * (80 + i * 12) + i * 40) % (w + 80)) - 40
        ctx.strokeStyle = rgba(pal.secondary, 0.2 + inten * 0.25)
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + 46, y + Math.sin(t + i) * 3)
        ctx.stroke()
      }
      break
    }
    case 'earth_thunder': {
      if (Math.sin(t * 8) > 0.15) {
        ctx.strokeStyle = rgba(pal.secondary, 0.7)
        ctx.lineWidth = 2.2
        jagged(ctx, cx - 40, 16, cx - 8, cy + 10, 6, 10, t)
        jagged(ctx, cx + 36, 20, cx + 10, cy + 18, 6, 11, t + 1.4)
        jagged(ctx, cx - 10, cy + 20, cx + 18, h - 18, 5, 8, t + 0.6)
      }
      ctx.fillStyle = rgba('#C9842A', 0.12 + Math.abs(Math.sin(t * 5)) * 0.1)
      ctx.fillRect(0, h * 0.78, w, h * 0.22)
      break
    }
    case 'moon_frost': {
      for (let i = 0; i < 5; i += 1) {
        ctx.strokeStyle = rgba(pal.accent, 0.12 + inten * 0.16)
        ctx.lineWidth = 10 - i
        ctx.beginPath()
        ctx.moveTo(w * 0.72 + i * 8, 0)
        ctx.lineTo(w * 0.28 + i * 10, h)
        ctx.stroke()
      }
      const mist = ctx.createLinearGradient(0, h * 0.55, 0, h)
      mist.addColorStop(0, rgba('#BAE6FD', 0))
      mist.addColorStop(1, rgba('#E0F2FE', 0.2))
      ctx.fillStyle = mist
      ctx.fillRect(0, h * 0.55, w, h * 0.45)
      break
    }
    case 'solar_roar_flame': {
      for (let i = 0; i < 8; i += 1) {
        const x = w * (0.12 + i * 0.1)
        const flame = 40 + Math.sin(t * 6 + i) * 18 + inten * 20
        const grd = ctx.createLinearGradient(x, h, x, h - flame)
        grd.addColorStop(0, rgba('#FF7A18', 0.55))
        grd.addColorStop(0.6, rgba(pal.primary, 0.35))
        grd.addColorStop(1, rgba('#FFF3C4', 0))
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.moveTo(x - 10, h)
        ctx.quadraticCurveTo(x, h - flame, x + 10, h)
        ctx.fill()
      }
      break
    }
    case 'qilin_inferno': {
      for (let i = 0; i < 6; i += 1) {
        const a = t * 1.4 + i
        const x = cx + Math.cos(a) * 50
        const y = cy + Math.sin(a * 1.3) * 28
        bloom(ctx, x, y, 16, i % 2 ? pal.primary : pal.secondary, 0.4)
      }
      for (let i = 0; i < 5; i += 1) {
        ctx.fillStyle = rgba(pal.accent, 0.25)
        ctx.beginPath()
        ctx.ellipse(cx + Math.sin(t + i) * 30, h * 0.7 - ((t * 30 + i * 20) % 80), 6, 14, 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'dragon_tempest': {
      for (let i = 0; i < 4; i += 1) {
        bloom(ctx, cx + Math.sin(t * 0.7 + i) * 50, cy + 20 + Math.cos(t + i) * 16, 28, '#7DD3FC', 0.18)
      }
      if (Math.sin(t * 7.5) > -0.1) {
        ctx.strokeStyle = rgba(pal.secondary, 0.8)
        ctx.lineWidth = 2
        jagged(ctx, 20, 24, w - 30, cy + 10, 8, 14, t)
        jagged(ctx, w - 24, 40, 30, h - 30, 8, 12, t + 2)
      }
      break
    }
    case 'jade_lotus_aura': {
      for (let i = 0; i < 4; i += 1) {
        const x = cx + (i - 1.5) * 28
        const grd = ctx.createLinearGradient(x, h, x, 10)
        grd.addColorStop(0, rgba(pal.primary, 0))
        grd.addColorStop(0.5, rgba(pal.secondary, 0.18 + inten * 0.16))
        grd.addColorStop(1, rgba('#ECFDF5', 0.08))
        ctx.fillStyle = grd
        ctx.fillRect(x - 8, 8, 16, h - 16)
      }
      break
    }
    case 'cosmic_starlight': {
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath()
        for (let p = 0; p <= 30; p += 1) {
          const u = p / 30
          const x = u * w
          const y = cy + Math.sin(u * 5 + t * 0.8 + i) * 26 + i * 10 - 16
          if (p === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle = rgba(i === 1 ? pal.secondary : pal.primary, 0.35)
        ctx.lineWidth = 3
        ctx.stroke()
      }
      if (Math.sin(t * 6) > 0.3) {
        ctx.strokeStyle = rgba('#FDE68A', 0.75)
        ctx.lineWidth = 1.8
        jagged(ctx, 24, 18, w - 40, h * 0.55, 7, 10, t)
        ctx.strokeStyle = rgba('#C4B5FD', 0.75)
        jagged(ctx, w - 20, 30, 36, h * 0.62, 7, 10, t + 1.2)
      }
      break
    }
    case 'wind_converge': {
      for (let i = 0; i < 6; i += 1) {
        const a = t * 1.5 + i
        ctx.strokeStyle = rgba(pal.primary, 0.28 + inten * 0.25)
        ctx.lineWidth = 2.2
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * 90, cy + Math.sin(a) * 60)
        ctx.quadraticCurveTo(cx + Math.cos(a + 0.6) * 40, cy + Math.sin(a + 0.6) * 24, cx + 18, cy - 8)
        ctx.stroke()
      }
      break
    }
    case 'gale_volley': {
      for (let i = 0; i < 7; i += 1) {
        const phase = (t * 1.8 + i * 0.14) % 1
        const x = -20 + phase * (w + 40)
        const y = h * (0.18 + i * 0.1)
        ctx.strokeStyle = rgba(pal.secondary, 0.55)
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + 34, y + 12)
        ctx.stroke()
      }
      break
    }
    case 'sun_flare': {
      bloom(ctx, cx, cy, 70 + Math.sin(t * 2) * 10, pal.secondary, 0.28 + inten * 0.2)
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2 + t * 0.25
        const len = 50 + Math.sin(t * 3 + i) * 16
        ctx.strokeStyle = rgba(pal.primary, 0.28 + inten * 0.25)
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18)
        ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len)
        ctx.stroke()
      }
      break
    }
    case 'sky_thunder_string': {
      ctx.strokeStyle = rgba(pal.secondary, 0.35)
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(cx - 8, 16)
      ctx.lineTo(cx + 10, h - 18)
      ctx.stroke()
      if (Math.sin(t * 9) > 0) {
        ctx.strokeStyle = rgba(pal.primary, 0.85)
        ctx.lineWidth = 2.2
        jagged(ctx, cx - 6, 20, cx + 12, h - 24, 9, 12, t)
        jagged(ctx, cx + 18, 28, cx - 16, h - 30, 8, 10, t + 0.8)
      }
      break
    }
    case 'sovereign_beam': {
      const grd = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0)
      grd.addColorStop(0, rgba(pal.primary, 0))
      grd.addColorStop(0.5, rgba('#FFFBE6', 0.35 + inten * 0.3))
      grd.addColorStop(1, rgba(pal.primary, 0))
      ctx.fillStyle = grd
      ctx.fillRect(cx - 22, 0, 44, h)
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(-0.7)
      ctx.fillStyle = rgba(pal.secondary, 0.22 + inten * 0.2)
      ctx.fillRect(-10, -h, 20, h * 2)
      ctx.restore()
      break
    }
  }
}

function paintParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  style: ShowcaseVfxStyle,
  pal: ShowcasePalette,
  fade: number,
) {
  const peacock = ['#34D399', '#38BDF8', '#F5D76E', '#F43F5E', '#A78BFA']
  let color = pal.primary
  if (style === 'peacock_iridescent_fan') color = peacock[p.tone % peacock.length]!
  else if (p.tone === 1) color = pal.secondary
  else if (p.tone === 2) color = pal.accent
  else if (style === 'golden_serpent_arc' && p.tone === 3) color = '#34D399'
  else if (style === 'crimson_flash_slash') color = p.tone % 2 ? '#FB7185' : '#F8FAFC'
  else if (style === 'frost_mirror_prism' || style === 'icicle_chill_mist') color = p.tone % 2 ? '#E0F2FE' : pal.primary

  if (style === 'frost_mirror_prism' || style === 'icicle_chill_mist' || style === 'moon_frost') {
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.seed * 6)
    ctx.strokeStyle = rgba(color, 0.7 * fade)
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(-p.size, 0)
    ctx.lineTo(p.size, 0)
    ctx.moveTo(0, -p.size)
    ctx.lineTo(0, p.size)
    ctx.stroke()
    ctx.restore()
    return
  }
  if (style === 'jade_lotus_aura') {
    ctx.fillStyle = rgba(color, 0.7 * fade)
    ctx.beginPath()
    ctx.ellipse(p.x, p.y, p.size * 1.4, p.size * 0.7, p.seed * 4, 0, Math.PI * 2)
    ctx.fill()
    return
  }
  bloom(ctx, p.x, p.y, p.size * 2.2, color, 0.28 * fade)
  bloom(ctx, p.x, p.y, p.size * 0.7, '#fff8e8', 0.4 * fade)
}

export function ShowcaseVfxCanvas({
  palette,
  intensity,
  vfxStyle,
}: {
  palette: ShowcasePalette
  intensity: number
  kind?: ShowcaseVfxKind
  vfxStyle: ShowcaseVfxStyle
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteRef = useRef(palette)
  const intensityRef = useRef(intensity)
  const styleRef = useRef(vfxStyle)

  useEffect(() => {
    paletteRef.current = palette
    intensityRef.current = intensity
    styleRef.current = vfxStyle
  }, [palette, intensity, vfxStyle])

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
    let lastStyle = styleRef.current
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
      const style = styleRef.current
      const w = canvas.clientWidth || 1
      const h = canvas.clientHeight || 1
      if (style !== lastStyle) {
        particles.length = 0
        lastStyle = style
      }
      const target = Math.round(16 + inten * 22)
      while (particles.length < target) particles.push(spawn(style, w, h))

      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      drawStyle(ctx, style, w, h, t, pal, inten)

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i]!
        p.life -= dt
        if (p.life <= 0) {
          particles[i] = spawn(style, w, h)
          continue
        }
        p.x += p.vx * dt
        p.y += p.vy * dt
        if (style === 'gourd_spirit_vortex' || style === 'golden_serpent_arc') {
          p.vx += Math.sin(t * 3 + p.seed * 8) * 20 * dt
          p.vy += Math.cos(t * 2.4 + p.seed * 6) * 16 * dt
        }
        const fade = Math.max(0, p.life / p.max)
        paintParticle(ctx, p, style, pal, fade)
      }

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

  return <canvas ref={canvasRef} className="showcase-vfx-canvas" data-vfx-style={vfxStyle} aria-hidden="true" />
}
