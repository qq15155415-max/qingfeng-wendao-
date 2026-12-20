import type { SpriteSource } from './gearLook'

const FLASH_FILTER = 'brightness(2.8) saturate(0.12)'
const flashCache = new Map<string, HTMLCanvasElement>()
const glowCache = new Map<string, HTMLCanvasElement>()

export function flashSprite(image: SpriteSource, key: string): HTMLCanvasElement {
  const cacheKey = `flash:${key}:${image.width}x${image.height}`
  const hit = flashCache.get(cacheKey)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, image.width)
  canvas.height = Math.max(1, image.height)
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  ctx.filter = FLASH_FILTER
  ctx.drawImage(image, 0, 0)
  ctx.filter = 'none'
  flashCache.set(cacheKey, canvas)
  return canvas
}

export function maybeFlash(image: SpriteSource, key: string, flash: boolean): SpriteSource {
  return flash ? flashSprite(image, key) : image
}

export function glowSprite(color: string, radius = 48): HTMLCanvasElement {
  const key = `${color}|${radius}`
  const hit = glowCache.get(key)
  if (hit) return hit
  const size = radius * 2
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const grd = ctx.createRadialGradient(radius, radius, 2, radius, radius, radius)
  grd.addColorStop(0, color)
  grd.addColorStop(0.45, color)
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.globalAlpha = 0.9
  ctx.fillStyle = grd
  ctx.beginPath()
  ctx.arc(radius, radius, radius, 0, Math.PI * 2)
  ctx.fill()
  glowCache.set(key, canvas)
  return canvas
}

export function lanternGlow(): HTMLCanvasElement {
  return glowSprite('rgba(255, 196, 90, 0.72)', 36)
}

export function portalGlow(): HTMLCanvasElement {
  return glowSprite('rgba(150, 220, 255, 0.7)', 56)
}
