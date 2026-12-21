import { img, type AssetPath } from './assets'
import { clamp } from './formulas'
import type { SlashVfx } from './types'

export const SLASH_SHEETS: {
  path: AssetPath
  frames: number
  frameWidth: number
  frameHeight: number
  fps: number
}[] = [
  { path: 'polish/vfx/slash_vfx_0.webp', frames: 3, frameWidth: 196, frameHeight: 183, fps: 14 },
  { path: 'polish/vfx/slash_vfx_1.webp', frames: 5, frameWidth: 108, frameHeight: 114, fps: 18 },
  { path: 'polish/vfx/slash_vfx_2.webp', frames: 6, frameWidth: 157, frameHeight: 133, fps: 18 },
  { path: 'polish/vfx/slash_vfx_3.webp', frames: 4, frameWidth: 90, frameHeight: 132, fps: 16 },
]

const tintCache = new Map<string, HTMLCanvasElement>()

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const raw = hex.replace('#', '')
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  const n = Number.parseInt(full, 16)
  if (!Number.isFinite(n)) return { r: 232, g: 244, b: 255 }
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

function tintedFrame(sheet: HTMLImageElement, index: number, fw: number, fh: number, tint: string): HTMLCanvasElement {
  const key = `${sheet.src}:${index}:${tint}`
  const hit = tintCache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = fw
  canvas.height = fh
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.drawImage(sheet, index * fw, 0, fw, fh, 0, 0, fw, fh)
  const { r, g, b } = hexToRgb(tint)
  ctx.globalCompositeOperation = 'source-atop'
  ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.38)`
  ctx.fillRect(0, 0, fw, fh)
  tintCache.set(key, canvas)
  return canvas
}

export function slashLife(sheet: number): number {
  const def = SLASH_SHEETS[Math.max(0, Math.min(SLASH_SHEETS.length - 1, sheet))]!
  return def.frames / def.fps + 0.04
}

export function drawSlashVfx(ctx: CanvasRenderingContext2D, fx: SlashVfx): void {
  const def = SLASH_SHEETS[Math.max(0, Math.min(SLASH_SHEETS.length - 1, fx.sheet))]
  if (!def) return
  let sheet: HTMLImageElement
  try {
    sheet = img(def.path)
  } catch {
    return
  }
  if (!sheet.width) return
  const t = 1 - fx.life / Math.max(0.001, fx.max)
  const frame = Math.max(0, Math.min(def.frames - 1, Math.floor(t * def.frames)))
  const fade = clamp(fx.life / Math.max(0.08, fx.max * 0.35), 0, 1)
  const sprite = tintedFrame(sheet, frame, def.frameWidth, def.frameHeight, fx.tint)
  const scale = fx.scale
  const dw = def.frameWidth * scale
  const dh = def.frameHeight * scale
  ctx.save()
  ctx.translate(fx.x, fx.y)
  ctx.rotate(fx.facing)
  if (fx.flip) ctx.scale(1, -1)
  ctx.globalCompositeOperation = 'lighter'
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.globalAlpha = 0.72 + fade * 0.28
  ctx.drawImage(sheet, frame * def.frameWidth, 0, def.frameWidth, def.frameHeight, -dw * 0.5, -dh * 0.5, dw, dh)
  ctx.globalAlpha = 0.55 + fade * 0.35
  ctx.drawImage(sprite, -dw * 0.5, -dh * 0.5, dw, dh)
  ctx.restore()
}
