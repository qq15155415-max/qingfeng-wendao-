import { img } from './assets'
import { drawSheetFrame } from './animator'
import {
  drawArtifactOrbiter,
  drawCapeRibbon,
  drawGearFlash,
  drawMedallion,
  drawMountAura,
  drawSwordQi,
  type GearPose,
} from './gearDraw'
import { armorRarity, helmRarity, tintedSprite, tintMountSprite } from './gearLook'
import { gearVisual, type GearVisualProfile } from './gearVisual'
import { MOUNTS } from './data'
import type { PersistState } from './types'

export interface PaperDollOptions {
  time: number
  angle: number
  mountedPreview: boolean
  flash: number
}

function sheetSword(
  x: number,
  y: number,
  height: number,
  foot: number,
  hilt: [number, number],
  tip: [number, number],
): { hilt: { x: number; y: number }; tip: { x: number; y: number } } {
  const scale = height / 256
  const dx = -128 * scale
  const dy = -foot * scale
  return {
    hilt: { x: x + dx + hilt[0] * scale, y: y + dy + hilt[1] * scale },
    tip: { x: x + dx + tip[0] * scale, y: y + dy + tip[1] * scale },
  }
}

function drawMountSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: GearVisualProfile,
  time: number,
  save: PersistState,
  height: number,
): { hilt: { x: number; y: number }; tip: { x: number; y: number } } {
  const pal = MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, look.mountTier))] ?? MOUNTS[0]!
  const mounted = tintMountSprite(img('sprites/hero_mounted_sheet.webp'), `doll-mount-${look.mountTier}`, pal.color, 0.22)
  const graded = tintedSprite(mounted, `doll-rider-${look.mountTier}`, armorRarity(save), 'rider', helmRarity(save))
  const frame = Math.floor(time * 6) % 4
  const bob = Math.sin(time * 2.4) * 2
  drawSheetFrame(ctx, graded, frame, x, y + bob, height, false, false, 1, 128, 236)
  return sheetSword(x, y + bob, height, 236, [148, 118], [196, 168])
}

function drawStandingHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  save: PersistState,
  height: number,
): { hilt: { x: number; y: number }; tip: { x: number; y: number } } {
  const walk = tintedSprite(
    img('sprites/hero_walk_sheet.webp'),
    'doll-walk',
    armorRarity(save),
    'robe',
    helmRarity(save),
  )
  const breath = Math.sin(time * 2.15) * 1.6
  const sway = Math.sin(time * 1.35) * 0.01
  ctx.save()
  ctx.translate(x, y + breath)
  ctx.rotate(sway)
  ctx.translate(-x, -(y + breath))
  drawSheetFrame(ctx, walk, 0, x, y + breath, height, false, false, 1, 128, 252)
  ctx.restore()
  return sheetSword(x, y + breath, height, 252, [118, 150], [168, 214])
}

export function drawPaperDoll(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  save: PersistState,
  opt: PaperDollOptions,
): GearVisualProfile {
  const look = gearVisual(save)
  const cx = width / 2
  const ground = height - 18
  const turn = Math.max(-0.55, Math.min(0.55, opt.angle))
  const mounted = opt.mountedPreview && look.mountUnlocked
  const heroH = Math.round(height * (mounted ? 0.88 : 1.18))

  ctx.clearRect(0, 0, width, height)
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, '#152226')
  bg.addColorStop(1, '#0c1619')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const well = ctx.createRadialGradient(cx, ground - height * 0.38, 12, cx, ground - 40, height * 0.48)
  well.addColorStop(0, 'rgba(70, 92, 88, 0.28)')
  well.addColorStop(1, 'rgba(12, 22, 25, 0)')
  ctx.fillStyle = well
  ctx.fillRect(0, 0, width, height)

  drawMedallion(ctx, cx, ground + 4, Math.min(108, width * 0.36), 26, opt.time)

  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.38)'
  ctx.beginPath()
  ctx.ellipse(cx, ground + 2, mounted ? 58 : 32, mounted ? 14 : 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.translate(cx, ground)
  ctx.transform(1, 0, turn * 0.16, 1, 0, 0)
  ctx.scale(1 - Math.abs(turn) * 0.07, 1)
  ctx.translate(-cx, -ground)

  const pose: GearPose = {
    x: cx,
    y: ground - 2,
    scale: heroH / 150,
    time: opt.time,
    faceRight: true,
    mounted,
    flash: opt.flash,
  }

  drawCapeRibbon(ctx, pose, look)
  if (mounted) {
    drawMountAura(ctx, cx, ground, look, opt.time)
    const sword = drawMountSprite(ctx, cx, ground - 2, look, opt.time, save, heroH)
    drawSwordQi(ctx, sword.hilt, sword.tip, look, opt.time)
  } else {
    const sword = drawStandingHero(ctx, cx, ground - 2, opt.time, save, heroH)
    drawSwordQi(ctx, sword.hilt, sword.tip, look, opt.time)
  }
  drawArtifactOrbiter(ctx, pose, look)
  drawGearFlash(ctx, pose)
  ctx.restore()

  ctx.save()
  ctx.fillStyle = '#c8b48a'
  ctx.font = '600 11px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(look.weaponName, cx, height - 8)
  ctx.restore()

  return look
}
