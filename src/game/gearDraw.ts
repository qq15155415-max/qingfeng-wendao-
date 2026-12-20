import { ARTIFACT_ART } from './relics'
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
}

export function drawCapeRibbon(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (look.armorRank < 1 && !look.cape) return
  const d = pose.faceRight ? 1 : -1
  const lift = pose.mounted ? 22 * pose.scale : 0
  const sway = Math.sin(pose.time * 2.05)
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const ribbons = look.armorRank >= 3 ? 3 : 2
  for (let i = 0; i < ribbons; i++) {
    const drift = sway * (6 + i * 2) * pose.scale
    ctx.strokeStyle = i === 0 ? look.capeColor : look.sash
    ctx.globalAlpha = 0.55 - i * 0.1
    ctx.lineWidth = (look.armorRank >= 4 ? 3.2 : 2.2) * pose.scale - i * 0.4
    ctx.beginPath()
    ctx.moveTo(pose.x - d * 8 * pose.scale, pose.y - 78 * pose.scale - lift)
    ctx.bezierCurveTo(
      pose.x - d * (22 + i * 4) * pose.scale + drift,
      pose.y - 58 * pose.scale - lift,
      pose.x - d * (28 + i * 5) * pose.scale + drift * 1.2,
      pose.y - 28 * pose.scale - lift,
      pose.x - d * (18 + i * 3) * pose.scale + drift,
      pose.y - 6 * pose.scale - lift,
    )
    ctx.stroke()
  }
  ctx.restore()
}

export function drawSwordQi(
  ctx: CanvasRenderingContext2D,
  hilt: { x: number; y: number },
  tip: { x: number; y: number },
  look: GearVisualProfile,
  time: number,
): void {
  if (look.weaponKind === 'fists') return
  const dx = tip.x - hilt.x
  const dy = tip.y - hilt.y
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  ctx.strokeStyle = look.weaponGlow
  ctx.lineWidth = look.weaponKind === 'divine' ? 3.2 : 2.1
  ctx.globalAlpha = 0.42
  ctx.beginPath()
  ctx.moveTo(hilt.x, hilt.y)
  ctx.quadraticCurveTo(
    hilt.x + dx * 0.45 + Math.sin(time * 3.1) * 3,
    hilt.y + dy * 0.45 + Math.cos(time * 2.6) * 2,
    tip.x,
    tip.y,
  )
  ctx.stroke()

  if (look.enhanceTier >= 1) {
    ctx.strokeStyle = 'rgba(120, 230, 255, 0.88)'
    ctx.lineWidth = 1.3
    ctx.globalAlpha = 0.8
    ctx.beginPath()
    ctx.moveTo(hilt.x, hilt.y)
    ctx.lineTo(tip.x, tip.y)
    ctx.stroke()
  }
  if (look.enhanceTier >= 2) {
    for (let i = 0; i < 8; i++) {
      const t = (time * 0.65 + i * 0.12) % 1
      const sx = hilt.x + dx * t
      const sy = hilt.y + dy * t - Math.sin(time * 5.4 + i) * 3.2
      ctx.globalAlpha = 0.7
      ctx.fillStyle = i % 2 ? '#ffe08a' : '#ffb347'
      ctx.beginPath()
      ctx.arc(sx, sy, 1.5, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  if (look.enhanceTier >= 3) {
    ctx.lineWidth = 1.25
    ctx.strokeStyle = 'rgba(220, 90, 255, 0.9)'
    ctx.beginPath()
    ctx.moveTo(hilt.x, hilt.y)
    for (let i = 1; i <= 6; i++) {
      const t = i / 6
      const ox = (i % 2 === 0 ? -1 : 1) * (3.4 + Math.sin(time * 14 + i) * 1.2)
      ctx.lineTo(hilt.x + dx * t + ox, hilt.y + dy * t)
    }
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255, 80, 70, 0.78)'
    ctx.beginPath()
    ctx.moveTo(hilt.x, hilt.y)
    for (let i = 1; i <= 6; i++) {
      const t = i / 6
      const ox = (i % 2 === 0 ? 1 : -1) * (3 + Math.cos(time * 16 + i) * 1.1)
      ctx.lineTo(hilt.x + dx * t + ox, hilt.y + dy * t)
    }
    ctx.stroke()
  }
  ctx.restore()
}

export function drawArtifactOrbiter(ctx: CanvasRenderingContext2D, pose: GearPose, look: GearVisualProfile): void {
  if (!look.artifactId || !look.artifactAwakened) return
  const ang = pose.time * 1.45
  const orbit = (pose.mounted ? 62 : 58) * pose.scale
  const ox = pose.x + Math.cos(ang) * orbit + (pose.faceRight ? 10 : -10) * pose.scale
  const oy = pose.y - (pose.mounted ? 88 : 72) * pose.scale + Math.sin(ang) * 10 * pose.scale + Math.sin(pose.time * 3.1) * 3
  const size = 26 * pose.scale
  try {
    const sprite = img(ARTIFACT_ART[look.artifactId])
    ctx.save()
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.globalAlpha = 0.96
    ctx.drawImage(sprite, ox - size / 2, oy - size / 2, size, size)
    ctx.restore()
  } catch {
    /* painted relic unavailable */
  }
}

export function drawMountAura(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: GearVisualProfile,
  time: number,
): void {
  ctx.save()
  ctx.strokeStyle = look.mountAccent
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 46 + Math.sin(time * 3) * 2, 13, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = look.mountColor
  ctx.globalAlpha = 0.35
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 34, 9, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

export function drawGearFlash(ctx: CanvasRenderingContext2D, pose: GearPose): void {
  if (pose.flash <= 0) return
  const p = 1 - pose.flash
  ctx.save()
  ctx.globalAlpha = 0.9 * (1 - p)
  ctx.fillStyle = '#f0d9a0'
  ctx.font = `700 ${Math.round(13 * Math.max(1, pose.scale))}px "Noto Serif TC", serif`
  ctx.textAlign = 'center'
  ctx.fillText('換裝成功', pose.x, pose.y - 128 * pose.scale - p * 8)
  ctx.restore()
}
