import { img } from './assets'
import { drawSheetFrame } from './animator'
import {
  drawArtifactOrbiter,
  drawBoots,
  drawBracers,
  drawCape,
  drawGearFlash,
  drawHelm,
  drawJadePendant,
  drawMedallion,
  drawPauldrons,
  drawWeapon,
  type GearPose,
} from './gearDraw'
import { armorRarity, tintedSprite, tintMountSprite } from './gearLook'
import { gearVisual, type GearVisualProfile } from './gearVisual'
import { MOUNTS } from './data'
import type { PersistState } from './types'

export interface PaperDollOptions {
  time: number
  angle: number
  mountedPreview: boolean
  flash: number
}

function drawMountSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: GearVisualProfile,
  time: number,
  _save: PersistState,
): void {
  const pal = MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, look.mountTier))] ?? MOUNTS[0]!
  const sheet = tintMountSprite(img('sprites/hero_mounted_sheet.webp'), `doll-mount-${look.mountTier}`, pal.color, 0.28)
  const frame = Math.floor(time * 6) % 4
  const bob = Math.sin(time * 2.4) * 2
  drawSheetFrame(ctx, sheet, frame, x, y + bob, 196, false, false, 1, 128, 236)
}

function drawStandingHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  save: PersistState,
): void {
  const rarity = armorRarity(save)
  const walk = tintedSprite(img('sprites/hero_walk_sheet.webp'), 'doll-walk', rarity)
  const breath = Math.sin(time * 2.15) * 1.8
  const sway = Math.sin(time * 1.35) * 0.012
  ctx.save()
  ctx.translate(x, y + breath)
  ctx.rotate(sway)
  ctx.translate(-x, -(y + breath))
  drawSheetFrame(ctx, walk, 0, x, y + breath, 248, false, false, 1, 128, 252)
  ctx.restore()
}

function gearPose(x: number, y: number, time: number, mounted: boolean, flash: number): GearPose {
  return {
    x,
    y,
    scale: mounted ? 1.02 : 1.08,
    time,
    faceRight: true,
    mounted,
    flash,
  }
}

function overlayGearBehind(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: GearVisualProfile,
  time: number,
  mounted: boolean,
): void {
  drawCape(ctx, gearPose(x, y, time, mounted, 0), look)
}

function overlayGearFront(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  look: GearVisualProfile,
  time: number,
  mounted: boolean,
  flash: number,
): void {
  const pose = gearPose(x, y, time, mounted, flash)
  drawPauldrons(ctx, pose, look)
  drawHelm(ctx, pose, look)
  drawBoots(ctx, pose, look)
  drawBracers(ctx, pose, look)
  drawJadePendant(ctx, pose, look)
  drawWeapon(ctx, pose, look)
  drawArtifactOrbiter(ctx, pose, look)
  drawGearFlash(ctx, pose)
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
  const ground = height - 36
  const turn = Math.max(-0.55, Math.min(0.55, opt.angle))
  const mounted = opt.mountedPreview && look.mountUnlocked

  ctx.clearRect(0, 0, width, height)
  const bg = ctx.createLinearGradient(0, 0, 0, height)
  bg.addColorStop(0, '#152226')
  bg.addColorStop(1, '#0c1619')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, width, height)

  const well = ctx.createRadialGradient(cx, ground - 90, 12, cx, ground - 50, 150)
  well.addColorStop(0, 'rgba(70, 92, 88, 0.28)')
  well.addColorStop(1, 'rgba(12, 22, 25, 0)')
  ctx.fillStyle = well
  ctx.fillRect(0, 0, width, height)

  drawMedallion(ctx, cx, ground + 6, Math.min(96, width * 0.34), 24, opt.time)

  ctx.save()
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.beginPath()
  ctx.ellipse(cx, ground + 2, mounted ? 54 : 28, mounted ? 14 : 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.translate(cx, ground)
  ctx.transform(1, 0, turn * 0.16, 1, 0, 0)
  ctx.scale(1 - Math.abs(turn) * 0.07, 1)
  ctx.translate(-cx, -ground)

  if (mounted) {
    overlayGearBehind(ctx, cx, ground - 8, look, opt.time, true)
    drawMountSprite(ctx, cx, ground - 4, look, opt.time, save)
    overlayGearFront(ctx, cx, ground - 8, look, opt.time, true, opt.flash)
  } else {
    overlayGearBehind(ctx, cx, ground - 4, look, opt.time, false)
    drawStandingHero(ctx, cx, ground - 4, opt.time, save)
    overlayGearFront(ctx, cx, ground - 4, look, opt.time, false, opt.flash)
  }
  ctx.restore()

  ctx.save()
  ctx.fillStyle = '#c8b48a'
  ctx.font = '600 11px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(look.weaponName, cx, height - 10)
  ctx.restore()

  return look
}
