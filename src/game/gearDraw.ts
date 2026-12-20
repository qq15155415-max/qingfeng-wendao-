import { ARTIFACT_ART, ARTIFACT_PALETTE } from './relics'
import { img } from './assets'
import type { GearVisualProfile } from './gearVisual'

export interface GearPose {
  x: number
  y: number
  scale: number
  time: number
  faceRight: boolean
  mounted: boolean
  flash: number
}

function dirOf(pose: GearPose): number {
  return pose.faceRight ? 1 : -1
}

function px(pose: GearPose, n: number): number {
  return n * pose.scale
}

export function drawMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  time: number,
): void {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(1, ry / rx)
  ctx.rotate(time * 0.28)
  const grd = ctx.createRadialGradient(-rx * 0.18, -rx * 0.22, rx * 0.08, 0, 0, rx)
  grd.addColorStop(0, '#6a7c78')
  grd.addColorStop(0.35, '#3a4c50')
  grd.addColorStop(0.72, '#243438')
  grd.addColorStop(1, '#121a1c')
  ctx.fillStyle = grd
  ctx.beginPath()
  ctx.arc(0, 0, rx, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#8b6d35'
  ctx.lineWidth = 2.2
  ctx.stroke()
  ctx.strokeStyle = '#c59b4e'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(0, 0, rx * 0.86, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(90, 140, 128, 0.55)'
  ctx.lineWidth = 1
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * rx * 0.28, Math.sin(a) * rx * 0.28)
    ctx.lineTo(Math.cos(a) * rx * 0.78, Math.sin(a) * rx * 0.78)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(197, 155, 78, 0.55)'
  ctx.beginPath()
  ctx.arc(0, 0, rx * 0.22, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.38)'
  ctx.beginPath()
  ctx.ellipse(cx, cy + ry * 0.18, rx * 0.72, ry * 0.42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

export function drawCape(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (!look.cape) return
  const d = dirOf(pose)
  const sway = Math.sin(pose.time * 2.1) * px(pose, 4)
  const lift = pose.mounted ? px(pose, 18) : 0
  ctx.save()
  ctx.fillStyle = look.capeColor
  ctx.strokeStyle = look.sashEdge
  ctx.lineWidth = Math.max(1, pose.scale * 0.8)
  ctx.beginPath()
  ctx.moveTo(pose.x - d * px(pose, 6), pose.y - px(pose, 86) - lift)
  ctx.quadraticCurveTo(
    pose.x - d * px(pose, 22) + sway,
    pose.y - px(pose, 52) - lift,
    pose.x - d * px(pose, 16) + sway * 1.1,
    pose.y - px(pose, 10) - lift,
  )
  ctx.quadraticCurveTo(pose.x - d * px(pose, 4), pose.y - px(pose, 28) - lift, pose.x + d * px(pose, 2), pose.y - px(pose, 78) - lift)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
}

export function drawPauldrons(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (look.pauldrons === 'none') return
  const lift = pose.mounted ? px(pose, 22) : 0
  const y = pose.y - px(pose, 82) - lift
  const metal =
    look.pauldrons === 'dragon' ? '#e0b84a' : look.pauldrons === 'silver' ? '#c5d0d6' : '#b8893e'
  const edge = look.pauldrons === 'dragon' ? '#fff1c2' : look.pauldrons === 'silver' ? '#eef4f6' : '#e8c878'
  const w = look.pauldrons === 'dragon' ? 13 : look.pauldrons === 'silver' ? 11 : 9
  ctx.save()
  for (const side of [-1, 1]) {
    const x = pose.x + side * px(pose, 16)
    ctx.fillStyle = metal
    ctx.strokeStyle = '#2a2218'
    ctx.lineWidth = Math.max(1, pose.scale * 0.9)
    ctx.beginPath()
    ctx.ellipse(x, y, px(pose, w), px(pose, 5.4), side * 0.35, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.strokeStyle = edge
    ctx.lineWidth = Math.max(0.8, pose.scale * 0.7)
    ctx.beginPath()
    ctx.ellipse(x, y - px(pose, 1), px(pose, w * 0.62), px(pose, 2.4), side * 0.35, 0, Math.PI * 2)
    ctx.stroke()
    if (look.pauldrons === 'dragon') {
      ctx.fillStyle = '#8a2428'
      ctx.beginPath()
      ctx.arc(x, y, px(pose, 2.2), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
}

export function drawHelm(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  const lift = pose.mounted ? px(pose, 28) : 0
  const hx = pose.x
  const hy = pose.y - px(pose, 108) - lift
  ctx.save()
  if (look.helmKind === 'topknot') {
    ctx.fillStyle = '#1a1612'
    ctx.beginPath()
    ctx.ellipse(hx, hy - px(pose, 8), px(pose, 4.2), px(pose, 6.5), 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#3a3028'
    ctx.fillRect(hx - px(pose, 1.2), hy - px(pose, 14), px(pose, 2.4), px(pose, 6))
    ctx.restore()
    return
  }
  if (look.helmKind === 'band') {
    ctx.fillStyle = look.helmMetal
    ctx.fillRect(hx - px(pose, 11), hy - px(pose, 2), px(pose, 22), px(pose, 4.2))
    ctx.fillStyle = look.sashEdge
    ctx.fillRect(hx - px(pose, 11), hy - px(pose, 2), px(pose, 22), px(pose, 1.2))
    ctx.fillStyle = look.helmMetal
    ctx.beginPath()
    ctx.moveTo(hx + px(pose, 10), hy)
    ctx.quadraticCurveTo(hx + px(pose, 18), hy + px(pose, 8) + Math.sin(pose.time * 3) * 2, hx + px(pose, 12), hy + px(pose, 16))
    ctx.lineTo(hx + px(pose, 8), hy + px(pose, 4))
    ctx.fill()
    ctx.restore()
    return
  }
  ctx.fillStyle = look.helmMetal
  ctx.strokeStyle = '#2a2218'
  ctx.lineWidth = Math.max(1, pose.scale)
  ctx.beginPath()
  ctx.ellipse(hx, hy + px(pose, 1), px(pose, 12), px(pose, 8), 0, Math.PI, Math.PI * 2)
  ctx.lineTo(hx + px(pose, 12), hy + px(pose, 4))
  ctx.quadraticCurveTo(hx, hy + px(pose, 8), hx - px(pose, 12), hy + px(pose, 4))
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = look.pauldrons === 'dragon' || look.helmKind === 'crown' ? '#fff1c2' : '#e8eef0'
  ctx.fillRect(hx - px(pose, 10), hy + px(pose, 1), px(pose, 20), px(pose, 1.6))
  if (look.helmKind === 'crown') {
    ctx.fillStyle = look.helmMetal
    for (const ox of [-8, 0, 8]) {
      ctx.beginPath()
      ctx.moveTo(hx + px(pose, ox - 3), hy - px(pose, 4))
      ctx.lineTo(hx + px(pose, ox), hy - px(pose, 12))
      ctx.lineTo(hx + px(pose, ox + 3), hy - px(pose, 4))
      ctx.closePath()
      ctx.fill()
    }
  }
  if (look.helmPlume) {
    const sway = Math.sin(pose.time * 2.6) * px(pose, 4)
    ctx.strokeStyle = look.helmPlume
    ctx.lineWidth = px(pose, 2.2)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(hx, hy - px(pose, 10))
    ctx.quadraticCurveTo(hx + px(pose, 8) + sway, hy - px(pose, 22), hx + px(pose, 4) + sway, hy - px(pose, 32))
    ctx.stroke()
  }
  ctx.restore()
}

export function drawBoots(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (look.bootsRank < 0) return
  const lift = pose.mounted ? px(pose, 10) : 0
  ctx.save()
  ctx.fillStyle = look.bootsMetal
  ctx.strokeStyle = look.bootsTrim
  ctx.lineWidth = Math.max(1, pose.scale)
  for (const side of [-1, 1]) {
    const x = pose.x + side * px(pose, 7)
    ctx.beginPath()
    ctx.rect(x - px(pose, 5), pose.y - px(pose, 16) - lift, px(pose, 10), px(pose, 12))
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = look.bootsTrim
    ctx.fillRect(x - px(pose, 5), pose.y - px(pose, 16) - lift, px(pose, 10), px(pose, 2))
    ctx.fillStyle = look.bootsMetal
  }
  ctx.restore()
}

export function drawBracers(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (look.bracerRank < 0) return
  const d = dirOf(pose)
  const lift = pose.mounted ? px(pose, 16) : 0
  ctx.save()
  ctx.fillStyle = look.bracerMetal
  ctx.strokeStyle = '#2a2218'
  ctx.lineWidth = Math.max(0.8, pose.scale * 0.8)
  const pts = [
    { x: pose.x - d * px(pose, 16), y: pose.y - px(pose, 52) - lift },
    { x: pose.x + d * px(pose, 18), y: pose.y - px(pose, 50) - lift },
  ]
  for (const p of pts) {
    ctx.beginPath()
    ctx.rect(p.x - px(pose, 4), p.y, px(pose, 8), px(pose, 7))
    ctx.fill()
    ctx.stroke()
  }
  if (look.bracerRank >= 2) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = look.bracerGlow
    ctx.lineWidth = px(pose, 1.6)
    for (const p of pts) {
      ctx.beginPath()
      ctx.rect(p.x - px(pose, 4.4), p.y - px(pose, 0.4), px(pose, 8.8), px(pose, 7.8))
      ctx.stroke()
    }
  }
  ctx.restore()
}

export function drawJadePendant(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (look.jadeRank < 0) return
  const lift = pose.mounted ? px(pose, 16) : 0
  const sway = Math.sin(pose.time * 2.4) * px(pose, 2)
  const x = pose.x + px(pose, 2) + sway
  const y = pose.y - px(pose, 48) - lift
  ctx.save()
  ctx.strokeStyle = '#c59b4e'
  ctx.lineWidth = Math.max(0.8, pose.scale * 0.7)
  ctx.beginPath()
  ctx.moveTo(pose.x, pose.y - px(pose, 58) - lift)
  ctx.lineTo(x, y)
  ctx.stroke()
  ctx.fillStyle = look.jadeColor
  ctx.strokeStyle = '#2a2218'
  ctx.beginPath()
  ctx.ellipse(x, y + px(pose, 5), px(pose, 3.4), px(pose, 4.6), 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.45 + Math.sin(pose.time * 3.2) * 0.12
  ctx.fillStyle = look.jadeGlow
  for (let i = 0; i < 3; i++) {
    const a = pose.time * 1.8 + i * 2.1
    ctx.beginPath()
    ctx.ellipse(x + Math.cos(a) * px(pose, 6), y + px(pose, 4) + Math.sin(a) * px(pose, 4), px(pose, 1.6), px(pose, 2.4), a, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawBlade(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  width: number,
  angle: number,
  look: GearVisualProfile,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  ctx.fillStyle = look.weaponBlade
  ctx.strokeStyle = '#1a1612'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, -width)
  ctx.lineTo(len * 0.82, -width * 0.55)
  ctx.lineTo(len, 0)
  ctx.lineTo(len * 0.82, width * 0.55)
  ctx.lineTo(0, width)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.strokeStyle = look.weaponEdge
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(2, 0)
  ctx.lineTo(len - 2, 0)
  ctx.stroke()
  ctx.restore()
}

export function drawWeapon(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  const d = dirOf(pose)
  const idle = Math.sin(pose.time * 2.2) * 0.06
  const lift = pose.mounted ? px(pose, 18) : 0
  const hx = pose.x + d * px(pose, 16)
  const hy = pose.y - px(pose, 50) - lift
  ctx.save()
  if (look.weaponKind === 'fists') {
    ctx.fillStyle = '#e0b890'
    ctx.strokeStyle = '#2a2218'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.ellipse(pose.x - d * px(pose, 16), pose.y - px(pose, 46) - lift, px(pose, 4.2), px(pose, 3.4), 0, 0, Math.PI * 2)
    ctx.ellipse(pose.x + d * px(pose, 18), pose.y - px(pose, 44) - lift, px(pose, 4.2), px(pose, 3.4), 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
    return
  }

  const angle = d > 0 ? -0.95 + idle : Math.PI + 0.95 - idle
  if (look.weaponKind === 'dual') {
    drawBlade(ctx, hx, hy, px(pose, 28), px(pose, 2.2), angle, look)
    drawBlade(ctx, pose.x - d * px(pose, 14), hy + px(pose, 4), px(pose, 24), px(pose, 2), -angle * 0.7, look)
  } else if (look.weaponKind === 'staff') {
    ctx.save()
    ctx.translate(hx, hy)
    ctx.rotate(angle + 0.2)
    ctx.fillStyle = look.weaponHilt
    ctx.fillRect(0, -px(pose, 1.6), px(pose, 46), px(pose, 3.2))
    ctx.fillStyle = look.weaponBlade
    ctx.beginPath()
    ctx.arc(px(pose, 46), 0, px(pose, 4.2), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  } else if (look.weaponKind === 'sabre') {
    ctx.save()
    ctx.translate(hx, hy)
    ctx.rotate(angle)
    ctx.fillStyle = look.weaponBlade
    ctx.strokeStyle = '#1a1612'
    ctx.beginPath()
    ctx.moveTo(0, -px(pose, 2.4))
    ctx.quadraticCurveTo(px(pose, 22), -px(pose, 10), px(pose, 40), -px(pose, 2))
    ctx.quadraticCurveTo(px(pose, 22), px(pose, 3), 0, px(pose, 2.6))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  } else {
    const len = look.weaponKind === 'divine' ? 46 : look.weaponKind === 'jade' ? 42 : look.weaponKind === 'wood' ? 32 : 38
    const wid = look.weaponKind === 'divine' ? 3.4 : look.weaponKind === 'wood' ? 2.2 : 2.6
    drawBlade(ctx, hx, hy, px(pose, len), px(pose, wid), angle, look)
  }

  ctx.save()
  ctx.translate(hx, hy)
  ctx.rotate(angle)
  ctx.fillStyle = look.weaponGuard
  ctx.fillRect(-px(pose, 1), -px(pose, 6), px(pose, 3.2), px(pose, 12))
  ctx.fillStyle = look.weaponHilt
  ctx.fillRect(-px(pose, 8), -px(pose, 1.6), px(pose, 8), px(pose, 3.2))
  ctx.fillStyle = look.weaponGuard
  ctx.beginPath()
  ctx.arc(-px(pose, 9), 0, px(pose, 2.1), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  drawEnhanceVfx(ctx, pose, look, hx, hy, angle)
  ctx.restore()
}

export function drawEnhanceVfx(
  ctx: CanvasRenderingContext2D,
  pose: GearPose,
  look: GearVisualProfile,
  hx: number,
  hy: number,
  angle: number,
): void {
  if (look.weaponKind === 'fists' || look.enhanceTier <= 0) return
  const len = px(pose, look.weaponKind === 'divine' ? 46 : 38)
  ctx.save()
  ctx.translate(hx, hy)
  ctx.rotate(angle)
  ctx.globalCompositeOperation = 'lighter'
  if (look.enhanceTier >= 1) {
    ctx.strokeStyle = 'rgba(120, 230, 255, 0.85)'
    ctx.lineWidth = px(pose, 1.4)
    ctx.beginPath()
    ctx.moveTo(px(pose, 4), -px(pose, 1.2))
    ctx.lineTo(len - px(pose, 2), 0)
    ctx.stroke()
  }
  if (look.enhanceTier >= 2) {
    for (let i = 0; i < 7; i++) {
      const t = (pose.time * 0.7 + i * 0.14) % 1
      const x = px(pose, 6) + t * (len - px(pose, 8))
      const y = Math.sin(pose.time * 6 + i) * px(pose, 3.2)
      ctx.fillStyle = i % 2 ? '#ffe08a' : '#ffb347'
      ctx.globalAlpha = 0.75
      ctx.beginPath()
      ctx.arc(x, y, px(pose, 1.5), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  if (look.enhanceTier >= 3) {
    ctx.strokeStyle = 'rgba(220, 90, 255, 0.9)'
    ctx.lineWidth = px(pose, 1.3)
    ctx.beginPath()
    let x = px(pose, 4)
    ctx.moveTo(x, 0)
    for (let i = 0; i < 6; i++) {
      x += (len - px(pose, 8)) / 6
      const y = (i % 2 === 0 ? -1 : 1) * px(pose, 4 + Math.sin(pose.time * 14 + i) * 1.4)
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255, 80, 70, 0.75)'
    ctx.beginPath()
    x = px(pose, 4)
    ctx.moveTo(x, 0)
    for (let i = 0; i < 6; i++) {
      x += (len - px(pose, 8)) / 6
      const y = (i % 2 === 0 ? 1 : -1) * px(pose, 3.4 + Math.cos(pose.time * 16 + i) * 1.2)
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.restore()
}

export function drawArtifactOrbiter(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (!look.artifactId || !look.artifactAwakened) return
  const pal = ARTIFACT_PALETTE[look.artifactId]
  const ang = pose.time * 1.6
  const orbit = px(pose, pose.mounted ? 42 : 36)
  const ox = pose.x + Math.cos(ang) * orbit
  const oy = pose.y - px(pose, pose.mounted ? 78 : 62) + Math.sin(ang) * px(pose, 10)
  const size = px(pose, 18)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = 0.4
  ctx.fillStyle = pal.glow
  ctx.beginPath()
  ctx.arc(ox, oy, size * 0.9, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  try {
    const sprite = img(ARTIFACT_ART[look.artifactId])
    ctx.save()
    ctx.beginPath()
    ctx.arc(ox, oy, size / 2, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(sprite, ox - size / 2, oy - size / 2, size, size)
    ctx.restore()
  } catch {
    ctx.fillStyle = pal.accent
    ctx.beginPath()
    ctx.arc(ox, oy, size / 2, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function drawGearFlash(ctx: CanvasRenderingContext2D, pose: GearPose): void {
  if (pose.flash <= 0) return
  const p = 1 - pose.flash
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = `rgba(255, 226, 140, ${0.9 * (1 - p)})`
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.ellipse(pose.x, pose.y - px(pose, 48), px(pose, 18 + p * 28), px(pose, 28 + p * 22), 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = `rgba(255, 244, 210, ${0.85 * (1 - p)})`
  ctx.font = `700 ${Math.round(13 * Math.max(1, pose.scale))}px "Noto Serif TC", serif`
  ctx.textAlign = 'center'
  ctx.fillText('換裝成功', pose.x, pose.y - px(pose, 118) - p * 10)
  ctx.restore()
}

export function drawVisibleGear(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  drawCape(ctx, pose, look)
  drawPauldrons(ctx, pose, look)
  drawHelm(ctx, pose, look)
  drawBoots(ctx, pose, look)
  drawBracers(ctx, pose, look)
  drawJadePendant(ctx, pose, look)
  drawWeapon(ctx, pose, look)
  drawArtifactOrbiter(ctx, pose, look)
  drawGearFlash(ctx, pose)
}
