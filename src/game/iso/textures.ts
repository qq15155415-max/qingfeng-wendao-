import * as THREE from 'three'

function canvas(size: number): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('無法建立程序貼圖')
  return { c, ctx }
}

function toTexture(c: HTMLCanvasElement, repeat = 1): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function noise(ctx: CanvasRenderingContext2D, size: number, alpha: number, tint: string): void {
  const img = ctx.getImageData(0, 0, size, size)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 40
    d[i] = Math.max(0, Math.min(255, d[i]! + n))
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1]! + n))
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2]! + n))
  }
  ctx.putImageData(img, 0, 0)
  ctx.fillStyle = tint
  ctx.globalAlpha = alpha
  ctx.fillRect(0, 0, size, size)
  ctx.globalAlpha = 1
}

export function stoneTileTexture(base = '#c8c0b0', grout = '#8a8274', accent = '#d8d0c0'): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = grout
  ctx.fillRect(0, 0, size, size)
  const tile = 64
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const ox = x * tile + 3
      const oy = y * tile + 3
      ctx.fillStyle = (x + y) % 2 === 0 ? base : accent
      ctx.fillRect(ox, oy, tile - 6, tile - 6)
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'
      ctx.strokeRect(ox + 2, oy + 2, tile - 10, tile - 10)
      ctx.fillStyle = 'rgba(80,70,55,0.12)'
      ctx.fillRect(ox + 8, oy + 10, 18, 3)
    }
  }
  noise(ctx, size, 0.06, '#000')
  return toTexture(c, 8)
}

export function carvedStoneTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#b7b09f'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#8d8678'
  ctx.lineWidth = 3
  for (let i = 0; i < 4; i++) {
    ctx.strokeRect(8 + i * 4, 8 + i * 4, size - 16 - i * 8, size - 16 - i * 8)
  }
  ctx.strokeStyle = '#6f685c'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(128, 128, 54, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(128, 70)
  ctx.quadraticCurveTo(168, 128, 128, 186)
  ctx.quadraticCurveTo(88, 128, 128, 70)
  ctx.stroke()
  noise(ctx, size, 0.05, '#000')
  return toTexture(c, 2)
}

export function dragonReliefTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#c4b48a'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#8a6a32'
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(30, 180)
  ctx.bezierCurveTo(70, 40, 120, 220, 170, 80)
  ctx.bezierCurveTo(200, 20, 230, 90, 220, 150)
  ctx.stroke()
  ctx.fillStyle = '#d4b06a'
  ctx.beginPath()
  ctx.arc(214, 78, 10, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#6a4a18'
  ctx.lineWidth = 2
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    ctx.arc(50 + i * 22, 140 + Math.sin(i) * 28, 8, 0, Math.PI * 2)
    ctx.stroke()
  }
  noise(ctx, size, 0.05, '#000')
  return toTexture(c, 1)
}

export function lotusWaterTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  const g = ctx.createLinearGradient(0, 0, size, size)
  g.addColorStop(0, '#3ec6c0')
  g.addColorStop(0.5, '#2aa8b8')
  g.addColorStop(1, '#1f8ea8')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(220,255,250,0.35)'
  ctx.lineWidth = 2
  for (let i = 0; i < 18; i++) {
    ctx.beginPath()
    const y = 12 + i * 14
    ctx.moveTo(0, y)
    for (let x = 0; x <= size; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.08 + i) * 4)
    ctx.stroke()
  }
  for (let i = 0; i < 10; i++) {
    const x = 20 + ((i * 47) % 220)
    const y = 24 + ((i * 73) % 210)
    ctx.fillStyle = '#3f8a4a'
    ctx.beginPath()
    ctx.ellipse(x, y, 16, 10, i, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f4b6d2'
    ctx.beginPath()
    ctx.arc(x + 4, y - 2, 4, 0, Math.PI * 2)
    ctx.fill()
  }
  return toTexture(c, 3)
}

export function desertSandTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#e2c07a'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(168, 122, 52, 0.28)'
  ctx.lineWidth = 3
  for (let i = 0; i < 16; i++) {
    ctx.beginPath()
    ctx.moveTo(0, i * 16)
    for (let x = 0; x <= size; x += 12) ctx.lineTo(x, i * 16 + Math.sin(x * 0.05 + i) * 5)
    ctx.stroke()
  }
  noise(ctx, size, 0.08, '#c4924a')
  return toTexture(c, 10)
}

export function timberTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#8a3a22'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(60, 20, 10, 0.35)'
  for (let x = 0; x < size; x += 8) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 6, size)
    ctx.stroke()
  }
  ctx.fillStyle = 'rgba(255, 210, 140, 0.12)'
  ctx.fillRect(0, 0, size, 18)
  return toTexture(c, 2)
}

export function roofTileTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#8b2a22'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#5a1814'
  ctx.lineWidth = 2
  for (let y = 0; y < size; y += 16) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(size, y)
    ctx.stroke()
    for (let x = (y / 16) % 2 === 0 ? 0 : 10; x < size; x += 20) {
      ctx.beginPath()
      ctx.arc(x, y + 8, 8, Math.PI, 0)
      ctx.stroke()
    }
  }
  return toTexture(c, 2)
}

export function robeTexture(base: string, trim: string): THREE.CanvasTexture {
  const size = 128
  const { c, ctx } = canvas(size)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = trim
  ctx.fillRect(0, 0, 10, size)
  ctx.fillRect(size - 10, 0, 10, size)
  ctx.fillRect(0, 48, size, 8)
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.strokeRect(14, 14, size - 28, size - 28)
  noise(ctx, size, 0.05, '#000')
  return toTexture(c, 1)
}

export function iceTexture(): THREE.CanvasTexture {
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#d7eef8'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = 'rgba(120, 180, 210, 0.45)'
  for (let i = 0; i < 20; i++) {
    ctx.beginPath()
    ctx.moveTo(Math.random() * size, Math.random() * size)
    ctx.lineTo(Math.random() * size, Math.random() * size)
    ctx.stroke()
  }
  noise(ctx, size, 0.05, '#9fd0e8')
  return toTexture(c, 6)
}

export function dirtPathTexture(): THREE.CanvasTexture {
  const size = 128
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#b89a68'
  ctx.fillRect(0, 0, size, size)
  noise(ctx, size, 0.1, '#8a7040')
  return toTexture(c, 4)
}

export function toonGradient(): THREE.CanvasTexture {
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 1
  const ctx = c.getContext('2d')!
  const colors = ['#4a4a4a', '#8a8a8a', '#c8c8c8', '#ffffff']
  colors.forEach((col, i) => {
    ctx.fillStyle = col
    ctx.fillRect(i, 0, 1, 1)
  })
  const tex = new THREE.CanvasTexture(c)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  return tex
}

export function glowSprite(color: string): THREE.CanvasTexture {
  const size = 64
  const { c, ctx } = canvas(size)
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  g.addColorStop(0, color)
  g.addColorStop(0.4, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  return tex
}
