import { drawBiped, drawMountBody, drawSheetFrame, gaitMoving, idleBreath, type SpriteSource } from './animator'
import { img, type AssetPath } from './assets'
import { tintHueSprite } from './gearLook'
import { CART_COLORS, CART_NAMES, MAPS, MOUNTS, REALM_NAMES, SECTS } from './data'
import { equippedTitle, TITLES } from './titles'
import { clamp } from './formulas'
import { npcMark, titleBadge } from './quests'
import { glowSprite, lanternGlow, maybeFlash } from './sprites'
import { layoutOf } from './world'
import type { GameEngine } from './engine'
import { PETS } from './pets'
import type { ArtifactId, Enemy, JianghuActor, LootDrop, NpcActor, SkillFx, WorldProp } from './types'
import { drawSlashVfx } from './slashVfx'
import { computeHeroAppearanceTier, riderHeroPath, worldHeroPath } from './heroAppearance'
import {
  HERO_ANIM_CELL_H,
  HERO_ATTACK_POSE_SEC,
  HERO_IDLE_FPS,
  HERO_NATIVE_FACES_LEFT,
  MOUNT_ANIM_CELL_H,
  MOUNT_IDLE_FPS,
  attackFrame,
  drawAnchoredFrame,
  getHandpaintedImage,
  heroAnimPath,
  heroAnimReady,
  heroClip,
  heroRunFps,
  loopFrame,
  mountAnimPath,
  mountAnimReady,
  mountClip,
  mountFacesLeft as mountAnimFacesLeft,
  mountGallopFps,
  saddleWorld,
  shouldFlipSprite,
} from './handpaintedAnims'
import { pctPoint, QINGYUN_SAFE_ZONE } from './mapSpace'
import {
  drawArtifactAuraSheet,
  drawArtifactPassive,
  drawHiddenPassiveHint,
  drawHiddenProjectile,
  drawPeacockBloom,
  drawRelicFx,
  relicSheetReady,
} from './relicVfx'
import { drawOcclusionPiece } from './mapOcclusion'

const BRUSH_FONT = '"Qingfeng Brush", "Noto Serif TC", "Songti TC", serif'
const nameWidthCache = new Map<string, number>()

const HERO_ART: Record<string, AssetPath> = {
  qinglian: 'heroes/hero_qinglian.webp',
  cangming: 'heroes/hero_cangming.webp',
  xuanyang: 'heroes/hero_xuanyang.webp',
  hanshuang: 'heroes/hero_hanshuang.webp',
}

const PROP_ART: Record<WorldProp['kind'], AssetPath> = {
  pillar: 'props/prop_pillar.webp',
  tree: 'props/prop_tree.webp',
  lantern: 'props/prop_lantern.webp',
  pavilion: 'v3/prop_pavilion_occlusion.webp',
  archway: 'v3/prop_archway_occlusion.webp',
}

const SHEET_FOOT = 236
const GALLOP_SHEET_H = 122
const NPC_H = 86
const MOB_H = 74
const BOSS_H = 176

const MOUNT_WORLD: {
  art: AssetPath
  sheet: AssetPath
  anim: number
  scale: number
  mix: number
}[] = [
  { art: 'mounts/mount_horse.webp', sheet: 'sprites/hero_qinglian_mounted_horse_12f.webp', anim: 0, scale: 1, mix: 0.12 },
  { art: 'mounts/mount_horse.webp', sheet: 'sprites/hero_qinglian_mounted_white_horse_12f.webp', anim: 1, scale: 1.08, mix: 0.38 },
  { art: 'mounts/mount_wolf.webp', sheet: 'sprites/hero_qinglian_mounted_wolf_12f.webp', anim: 2, scale: 1.04, mix: 0.22 },
  { art: 'mounts/mount_wolf.webp', sheet: 'sprites/hero_qinglian_mounted_qilin_12f.webp', anim: 3, scale: 1.12, mix: 0.4 },
  { art: 'mounts/mount_phoenix.webp', sheet: 'sprites/hero_qinglian_mounted_qilin_12f.webp', anim: 4, scale: 1.14, mix: 0.28 },
  { art: 'mounts/mount_dragon.webp', sheet: 'sprites/hero_qinglian_mounted_dragon_12f.webp', anim: 5, scale: 1.18, mix: 0.22 },
  { art: 'mounts/mount_wolf.webp', sheet: 'sprites/hero_qinglian_mounted_white_horse_12f.webp', anim: 2, scale: 1.16, mix: 0.46 },
  { art: 'mounts/mount_dragon.webp', sheet: 'sprites/hero_qinglian_mounted_dragon_12f.webp', anim: 7, scale: 1.26, mix: 0.42 },
]

function mountLook(tier: number) {
  return MOUNT_WORLD[Math.max(0, Math.min(MOUNT_WORLD.length - 1, tier))]!
}

export function mountArt(tier: number): AssetPath {
  return mountLook(tier).art
}

export function mountSheet(tier: number): AssetPath {
  return mountLook(tier).sheet
}

export function mountShowcase(tier: number): AssetPath {
  const i = Math.max(0, Math.min(7, tier))
  return `mounts/mount_showcase_${i}.webp` as AssetPath
}

export function mountFacesLeft(tier: number): boolean {
  return mountAnimFacesLeft(tier)
}

function enemyArt(e: Enemy): AssetPath {
  if (e.sprite === 'dragon') return 'mounts/mount_dragon.webp'
  if (e.sprite === 'wolf') return 'mounts/mount_wolf.webp'
  if (e.sprite === 'phoenix') return 'mounts/mount_phoenix.webp'
  if (e.sprite === 'boss') return 'enemies/boss_demon.webp'
  if (e.sprite === 'serpent') return 'enemies/mob_serpent.webp'
  if (e.sprite === 'golem') return 'enemies/mob_golem.webp'
  return 'enemies/mob_bandit.webp'
}

function enemyFacesLeft(e: Enemy): boolean {
  return e.sprite === 'bandit' || e.sprite === 'serpent' || e.sprite === 'golem' || e.sprite === 'wolf'
}

function shouldFlip(naturalLeft: boolean, faceRight: boolean): boolean {
  return naturalLeft ? faceRight : !faceRight
}

function sheetFps(base: number, speed: number, moving: boolean): number {
  if (!moving) return 0
  return base + clamp(speed / 55, 0, 2)
}

interface JianghuLook {
  mounted: boolean
  art: AssetPath
  mountArt?: AssetPath
  mountFacesLeft?: boolean
  tint: string
  mix: number
  mountTint?: string
  mountMix?: number
  height: number
  mountHeight?: number
}

const JIANGHU_LOOKS: Record<string, JianghuLook> = {
  獨孤殘月: {
    mounted: true,
    art: 'heroes/hero_cangming.webp',
    mountArt: 'mounts/mount_dragon.webp',
    tint: '#d4a017',
    mix: 0.5,
    height: 78,
    mountHeight: 112,
  },
  江南煙雨: {
    mounted: true,
    art: 'heroes/hero_qinglian.webp',
    mountArt: 'mounts/mount_horse.webp',
    tint: '#2f9e6b',
    mix: 0.46,
    mountTint: '#f4f7fb',
    mountMix: 0.62,
    height: 76,
    mountHeight: 108,
  },
  霸刀無雙: {
    mounted: false,
    art: 'heroes/hero_xuanyang.webp',
    tint: '#c42828',
    mix: 0.22,
    height: 92,
  },
  紫霞仙子: {
    mounted: false,
    art: 'heroes/hero_hanshuang.webp',
    tint: '#7a5cff',
    mix: 0.28,
    height: 90,
  },
  北冥有魚: {
    mounted: false,
    art: 'heroes/hero_qinglian.webp',
    tint: '#f4f1ea',
    mix: 0.55,
    height: 88,
  },
  青衫酒客: {
    mounted: true,
    art: 'heroes/hero_qinglian.webp',
    mountArt: 'mounts/mount_wolf.webp',
    mountFacesLeft: true,
    tint: '#c0c7d4',
    mix: 0.38,
    height: 74,
    mountHeight: 104,
  },
}

function jianghuLook(p: JianghuActor): JianghuLook {
  return (
    JIANGHU_LOOKS[p.name] ?? {
      mounted: p.mounted,
      art: HERO_ART[p.sect]!,
      mountArt: p.mounted ? 'mounts/mount_horse.webp' : undefined,
      tint: '#c9b48a',
      mix: 0.3,
      height: p.mounted ? 76 : 88,
      mountHeight: 108,
    }
  )
}

function drawSprite(
  ctx: CanvasRenderingContext2D,
  image: SpriteSource,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  rot = 0,
  flash = false,
  alpha = 1,
  shear = 0,
  scaleX = 1,
  scaleY = 1,
): void {
  const scale = height / image.height
  const w = image.width * scale
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  if (shear) ctx.transform(1, 0, flip ? -shear : shear, 1, 0, 0)
  if (rot) ctx.rotate(flip ? -rot : rot)
  if (scaleX !== 1 || scaleY !== 1) ctx.scale(scaleX, scaleY)
  ctx.globalAlpha *= alpha
  const src = maybeFlash(image, `sprite:${image.width}x${image.height}`, flash)
  ctx.drawImage(src, -w / 2, -height, w, height)
  ctx.restore()
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, lift = 0): void {
  const k = clamp(1 - lift / 90, 0.35, 1)
  ctx.fillStyle = `rgba(18, 12, 8, ${0.46 * k})`
  ctx.beginPath()
  ctx.ellipse(x, y, rx * k, ry * k, 0, 0, Math.PI * 2)
  ctx.fill()
}

function auraRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  color: string,
  t: number,
): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.62 + Math.sin(t * 4) * 0.16
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.ellipse(x, y + 2, rx, rx * 0.36, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function nameplate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  color: string,
  badge?: string,
  g?: GameEngine,
): void {
  ctx.save()
  ctx.font = '700 12px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  const label = badge ? `${badge} ${name}` : name
  let textW = nameWidthCache.get(label)
  if (textW == null) {
    textW = ctx.measureText(label).width
    nameWidthCache.set(label, textW)
  }
  const w = Math.max(54, textW + 16)
  let px = x
  let py = y
  const ui = g ? 1 / Math.max(0.45, g.camZoom) : 1
  if (g) {
    const half = (w / 2) * ui
    const viewW = g.worldViewW()
    const viewH = g.worldViewH()
    const minX = g.camX + 8 * ui + half
    const maxX = g.camX + viewW - 8 * ui - half
    const screenX = x - g.camX
    if (screenX < -8 * ui || screenX > viewW + 8 * ui) {
      ctx.restore()
      return
    }
    px = Math.max(minX, Math.min(maxX, x))
    const screenY = (y - g.camY) * g.camZoom
    if (g.viewW <= 640 && (px - g.camX) * g.camZoom - half * g.camZoom < 86) {
      const hitsQuest = screenY > 140 && screenY < 240
      const hitsLog = screenY > 560 && screenY < 700
      if (hitsQuest || hitsLog) px = Math.min(maxX, g.camX + (86 + half * g.camZoom) / g.camZoom)
    }
    py = Math.max(g.camY + 18 * ui, Math.min(g.camY + viewH - 10 * ui, y))
  }
  ctx.translate(px, py)
  ctx.scale(ui, ui)
  ctx.fillStyle = 'rgba(12, 8, 6, 0.78)'
  ctx.strokeStyle = color
  ctx.lineWidth = 1.4
  roundRect(ctx, -w / 2, -14, w, 18, 4)
  ctx.fill()
  ctx.stroke()
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'
  ctx.strokeText(label, 0, 0)
  ctx.fillStyle = color
  ctx.fillText(label, 0, 0)
  ctx.restore()
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function hpBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  ratio: number,
  boss: boolean,
  friendly = false,
  ui = 1,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(ui, ui)
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  ctx.fillRect(-w / 2, 0, w, boss ? 5 : 3)
  ctx.fillStyle = boss ? '#ffb347' : friendly ? '#5dce78' : '#e85d4c'
  ctx.fillRect(-w / 2, 0, w * clamp(ratio, 0, 1), boss ? 5 : 3)
  ctx.restore()
}

function uiScale(g: GameEngine): number {
  return 1 / Math.max(0.45, g.camZoom)
}

function backdropArt(g: GameEngine): AssetPath {
  if (g.dungeon) return 'v3/map_dungeon_arena.webp'
  return MAPS[g.viewMapId()].art
}

function inView(g: GameEngine, x: number, y: number, pad = 140): boolean {
  const vw = g.worldViewW()
  const vh = g.worldViewH()
  return x >= g.camX - pad && x <= g.camX + vw + pad && y >= g.camY - pad && y <= g.camY + vh + pad
}

function drawBackdrop(g: GameEngine): void {
  const ctx = g.ctx
  const image = img(backdropArt(g))
  const ww = g.worldW()
  const wh = g.worldH()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#2a2418'
  ctx.fillRect(g.camX, g.camY, g.worldViewW(), g.worldViewH())
  ctx.drawImage(image, 0, 0, image.width, image.height, 0, 0, ww, wh)
  const map = g.viewMapId()
  if (g.dungeon?.id === 'combo') ctx.fillStyle = 'rgba(255, 168, 64, 0.08)'
  else if (g.dungeon?.id === 'maze') ctx.fillStyle = 'rgba(90, 210, 170, 0.1)'
  else if (g.dungeon?.id === 'beasts') ctx.fillStyle = 'rgba(255, 120, 48, 0.08)'
  else if (map === 'frost' || map === 'kunlun') ctx.fillStyle = 'rgba(150, 220, 255, 0.14)'
  else if (map === 'altar') ctx.fillStyle = 'rgba(255, 120, 48, 0.06)'
  else if (map === 'peach') ctx.fillStyle = 'rgba(255, 176, 196, 0.05)'
  else if (map === 'valley' || map === 'grove') ctx.fillStyle = 'rgba(150, 210, 140, 0.04)'
  else ctx.fillStyle = 'rgba(255, 236, 196, 0.03)'
  ctx.fillRect(0, 0, ww, wh)
}

function hash01(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function cameraShakeOffset(g: GameEngine): { x: number; y: number } {
  if (g.shake <= 0.04) return { x: 0, y: 0 }
  const mag = Math.min(7, g.shake * 1.45)
  const tick = Math.floor(g.time * 54)
  let sx = (hash01(tick) * 2 - 1) * mag
  let sy = (hash01(tick + 19.7) * 2 - 1) * mag
  sx = clamp(sx, -7, 7)
  sy = clamp(sy, -7, 7)
  const zoom = Math.max(0.2, g.camZoom)
  const worldW = g.worldW()
  const worldH = g.worldH()
  const viewW = g.worldViewW()
  const viewH = g.worldViewH()
  if (worldW > viewW) {
    const desired = g.camX - sx / zoom
    const clamped = clamp(desired, 0, worldW - viewW)
    sx = (g.camX - clamped) * zoom
  } else {
    sx = 0
  }
  if (worldH > viewH) {
    const desired = g.camY - sy / zoom
    const clamped = clamp(desired, 0, worldH - viewH)
    sy = (g.camY - clamped) * zoom
  } else {
    sy = 0
  }
  return { x: sx, y: sy }
}

export function drawWorld(g: GameEngine): void {
  const ctx = g.ctx
  const shake = cameraShakeOffset(g)
  ctx.save()
  ctx.translate(shake.x, shake.y)
  ctx.scale(g.camZoom, g.camZoom)
  ctx.translate(-g.camX + g.camPunchX, -g.camY + g.camPunchY)

  drawBackdrop(g)
  drawZones(ctx, g)
  drawAmbient(g)
  drawBraziers(g)
  drawMapAtmosphere(g)

  for (const t of g.telegraphs) {
    const p = 1 - t.life / t.max
    ctx.beginPath()
    ctx.fillStyle = `rgba(220, 40, 40, ${0.12 + p * 0.18})`
    ctx.strokeStyle = t.color ? t.color : `rgba(255, 90, 70, ${0.55 + p * 0.4})`
    ctx.lineWidth = 2.4
    ctx.ellipse(t.x, t.y, t.radius, t.radius * 0.62, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  if (g.destRing) drawDestRing(ctx, g.destRing.x, g.destRing.y, g.time, g.destRing.life)

  const locked = g.enemies.find((e) => e.alive && e.id === g.targetId)
  if (locked) drawTargetRing(ctx, locked.x, locked.y, g.time)

  for (const d of g.loot) {
    if (inView(g, d.x, d.y, 90)) drawLoot(ctx, d, g.time)
  }
  for (const p of g.portals) {
    if (inView(g, p.x, p.y, 90)) drawPortal(ctx, p.x, p.y, p.label, g.time)
  }
  if (g.escort) drawCart(ctx, g)

  type DrawItem = { y: number; draw: () => void }
  const list: DrawItem[] = []
  for (const piece of g.occlusionPieces) {
    if (!inView(g, piece.x + piece.w / 2, piece.y + piece.h / 2, Math.max(piece.w, piece.h))) continue
    list.push({ y: piece.sortY - 0.01, draw: () => drawOcclusionPiece(ctx, piece) })
  }
  for (const prop of g.props) {
    if (!inView(g, prop.x, prop.y, 180)) continue
    list.push({ y: prop.y, draw: () => drawProp(ctx, prop, g.time) })
  }
  for (const e of g.enemies) {
    if (!e.alive && !(e.dying && e.dying > 0)) continue
    if (!inView(g, e.x, e.y, 150)) continue
    list.push({ y: e.y, draw: () => drawEnemy(ctx, e, g) })
  }
  for (const npc of g.npcs) {
    if (!inView(g, npc.x, npc.y, 150)) continue
    list.push({ y: npc.y, draw: () => drawNpc(ctx, npc, g) })
  }
  for (const actor of g.jianghu) {
    if (!inView(g, actor.x, actor.y, 150)) continue
    list.push({ y: actor.y, draw: () => drawJianghu(ctx, actor, g) })
  }
  for (const a of g.afterimages) {
    list.push({
      y: a.y - 0.1,
      draw: () => {
        ctx.save()
        ctx.globalAlpha = Math.min(0.62, a.life * 1.8)
        drawHero(ctx, a.x, a.y, a.z, a.faceRight, g, true, a.color)
        ctx.restore()
      },
    })
  }
  if (g.save.activePetId) {
    list.push({ y: g.petY + 0.2, draw: () => drawCompanion(ctx, g) })
  }
  list.push({ y: g.py, draw: () => drawHero(ctx, g.px, g.py, g.z, g.faceRight, g, false) })
  list.sort((a, b) => a.y - b.y)
  for (const it of list) it.draw()

  for (const trail of g.mountTrails) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(trail.life * 2.4, 0, 0.9)
    ctx.fillStyle = trail.color
    ctx.beginPath()
    ctx.ellipse(trail.x, trail.y, trail.size * 0.55, trail.size * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  drawHoofFire(ctx, g)

  for (const p of g.projectiles) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = p.color
    if (p.hidden) {
      if (!p.hiddenId || !relicSheetReady('volley', p.hiddenId)) {
        drawHiddenProjectile(ctx, p.hiddenId, p.x, p.y, p.vx, p.vy, p.color, g.time)
      }
    } else if (p.bow) {
      ctx.save()
      ctx.translate(p.x, p.y - 16)
      ctx.rotate(Math.atan2(p.vy, p.vx))
      ctx.fillStyle = '#ffe7a0'
      ctx.fillRect(-16, -1.4, 28, 2.8)
      ctx.beginPath()
      ctx.moveTo(14, 0)
      ctx.lineTo(6, -4)
      ctx.lineTo(6, 4)
      ctx.closePath()
      ctx.fill()
      ctx.strokeStyle = 'rgba(255,255,220,0.7)'
      ctx.beginPath()
      ctx.moveTo(-16, 0)
      ctx.lineTo(-28, 0)
      ctx.stroke()
      ctx.restore()
    } else {
      ctx.save()
      ctx.translate(p.x, p.y - 16)
      ctx.rotate(Math.atan2(p.vy, p.vx))
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.moveTo(16, 0)
      ctx.lineTo(-10, -4)
      ctx.lineTo(-6, 0)
      ctx.lineTo(-10, 4)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()
  }

  if (g.peacockBloom > 0) {
    drawPeacockBloom(ctx, g.px, g.py, g.facing, g.peacockBloom)
  }
  if (g.hiddenFlash > 0 && (g.previewHiddenId || g.save.hiddenId)) {
    drawHiddenPassiveHint(ctx, (g.previewHiddenId ?? g.save.hiddenId)!, g.px, g.py, g.time, g.hiddenFlash)
  }
  for (const p of g.particles) {
    const fade = clamp(p.life / p.max, 0, 1)
    const dust =
      p.color.includes('255, 244, 220') ||
      p.color.includes('236, 220, 188') ||
      p.color.includes('186, 236, 206') ||
      p.color.includes('150, 214, 184') ||
      p.color.includes('255, 226, 150') ||
      p.color.includes('255, 206, 120')
    if (dust) {
      const py = p.y - p.z
      ctx.globalAlpha = fade * 0.85
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.ellipse(p.x, py, p.size * 1.15, p.size * 0.72, 0, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.globalAlpha = fade
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y - p.z, p.size, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  for (const hit of g.impacts) {
    const t = 1 - hit.life / hit.max
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(hit.life / hit.max, 0, 1)
    ctx.strokeStyle = hit.crit ? '#ffe08a' : '#fff6de'
    ctx.lineWidth = hit.crit ? 3.2 : 2.2
    ctx.beginPath()
    ctx.ellipse(hit.x, hit.y, 10 + t * 26, 6 + t * 13, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#fffef2'
    const sparks = hit.crit ? 8 : 5
    for (let i = 0; i < sparks; i++) {
      const a = (i / sparks) * Math.PI * 2 + t * 1.3
      const r = 8 + t * (hit.crit ? 24 : 16)
      ctx.fillRect(hit.x + Math.cos(a) * r, hit.y + Math.sin(a) * r * 0.55, 2, 2)
    }
    ctx.restore()
  }

  for (const f of g.floats) {
    const max = f.max ?? f.life
    const age = Math.max(0, max - f.life)
    const pop = age < 0.08 ? 0.55 + (age / 0.08) * 0.62 : 1.17 - Math.min(0.17, (age - 0.08) * 0.7)
    ctx.save()
    ctx.translate(f.x, f.y)
    ctx.scale(pop, pop)
    ctx.globalAlpha = clamp(f.life * 1.6, 0, 1)
    ctx.font = `${f.crit ? 800 : 700} ${f.size}px "Noto Sans TC", sans-serif`
    ctx.textAlign = 'center'
    ctx.lineWidth = f.crit ? 5 : 3
    ctx.strokeStyle = 'rgba(0,0,0,0.75)'
    ctx.strokeText(f.text, 0, 0)
    ctx.fillStyle = f.crit ? '#fff4c8' : f.color
    ctx.fillText(f.text, 0, 0)
    if (f.crit) {
      ctx.fillStyle = f.color
      ctx.fillText(f.text, 0, -1)
    }
    ctx.restore()
  }
  ctx.globalAlpha = 1

  for (const b of g.brushPops) {
    const t = 1 - b.life / b.max
    const scale = 0.7 + Math.sin(Math.min(1, t * 3) * Math.PI) * 0.55
    ctx.save()
    ctx.translate(b.x, b.y - t * 28)
    ctx.scale(scale, scale)
    ctx.globalAlpha = clamp(b.life * 2.2, 0, 1)
    ctx.font = `900 36px ${BRUSH_FONT}`
    ctx.textAlign = 'center'
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(20,8,4,0.8)'
    ctx.strokeText(b.text, 0, 0)
    ctx.fillStyle = '#fff6d8'
    ctx.fillText(b.text, 0, 0)
    ctx.fillStyle = b.color
    ctx.fillText(b.text, 0, -1)
    ctx.restore()
  }

  for (const fx of g.relicFx) drawRelicFx(ctx, fx)

  for (const fx of g.skillFx) drawSkillFx(ctx, fx)
  for (const fx of g.slashFxList) drawSlashVfx(ctx, fx)
  if (g.levelUpFx > 0) drawLevelPillar(ctx, g)

  ctx.restore()

  if (g.hitFlash > 0) {
    ctx.fillStyle = `rgba(180, 20, 20, ${g.hitFlash * 1.4})`
    ctx.fillRect(0, 0, g.viewW, g.viewH)
  }
  if (g.dead) {
    ctx.fillStyle = 'rgba(8, 4, 4, 0.55)'
    ctx.fillRect(0, 0, g.viewW, g.viewH)
    ctx.fillStyle = '#f3e2b8'
    ctx.font = '700 28px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.fillText('力竭倒地', g.viewW / 2, g.viewH / 2)
  }
}

function octagonPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): void {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const ang = -Math.PI / 2 + Math.PI / 8 + (i * Math.PI) / 4
    const x = cx + Math.cos(ang) * rx
    const y = cy + Math.sin(ang) * ry
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.closePath()
}

function drawSafeZone(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  if (g.dungeon || g.viewMapId() !== 'bamboo') return
  const zone = layoutOf('bamboo').safeEllipse
  if (!zone) return
  ctx.save()
  const visRx = g.worldW() * 0.162
  const visRy = g.worldH() * 0.152
  octagonPath(ctx, zone.x, zone.y, visRx, visRy)
  ctx.fillStyle = 'rgba(92, 168, 132, 0.07)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(212, 176, 96, 0.82)'
  ctx.lineWidth = 2.8
  ctx.stroke()
  octagonPath(ctx, zone.x, zone.y, visRx * 0.972, visRy * 0.972)
  ctx.strokeStyle = 'rgba(126, 196, 154, 0.5)'
  ctx.lineWidth = 1.3
  ctx.stroke()
  const mark = pctPoint('bamboo', QINGYUN_SAFE_ZONE.archwayXPercent, 68.6)
  const bob = Math.sin(g.time * 2.1) * 3
  ctx.font = '700 16px "Noto Serif TC", serif'
  ctx.textAlign = 'center'
  ctx.lineWidth = 4
  ctx.strokeStyle = 'rgba(28, 22, 12, 0.72)'
  ctx.strokeText('安全區', mark.x, mark.y + bob)
  ctx.fillStyle = '#d8f0d4'
  ctx.fillText('安全區', mark.x, mark.y + bob)
  ctx.restore()
}

function drawZones(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  if (g.dungeon) return
  drawSafeZone(ctx, g)
  const layout = layoutOf(g.viewMapId())
  for (const z of layout.zones) {
    if (z.kind === 'safe') continue
    ctx.save()
    ctx.font = '700 13px "Noto Serif TC", serif'
    ctx.fillStyle = 'rgba(70, 42, 16, 0.72)'
    ctx.textAlign = 'center'
    ctx.fillText(z.name, z.x, z.y - z.radius * 0.42 - 8)
    ctx.restore()
  }
}

function drawMapAtmosphere(g: GameEngine): void {
  const ctx = g.ctx
  const map = g.viewMapId()
  if (map === 'peach') {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.12 + Math.sin(g.time * 2.2) * 0.04
    ctx.fillStyle = '#7ad0c8'
    ctx.fillRect(g.camX, g.camY, g.worldViewW(), g.worldViewH())
    ctx.restore()
  } else if (map === 'kunlun') {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.1 + Math.sin(g.time * 1.6) * 0.03
    ctx.fillStyle = '#8fd4ff'
    ctx.fillRect(g.camX, g.camY, g.worldViewW(), g.worldViewH())
    ctx.restore()
  }
}

function artifactDrawId(g: GameEngine): ArtifactId | null {
  const preview = g.previewArtifactId
  const id = preview ?? g.save.artifactId
  if (!id) return null
  if (!preview && !g.save.artifacts?.[id]?.awakened) return null
  return id
}

function drawOrbitArtifact(ctx: CanvasRenderingContext2D, x: number, y: number, g: GameEngine): void {
  const id = artifactDrawId(g)
  if (!id) return
  if (relicSheetReady('aura', id)) return
  drawArtifactPassive(ctx, id, x, y, g.time)
}

function drawGroundArtifactAura(ctx: CanvasRenderingContext2D, x: number, y: number, g: GameEngine): void {
  const id = artifactDrawId(g)
  if (!id) return
  drawArtifactAuraSheet(ctx, id, x, y, g.time)
}

function drawTitlePlaque(ctx: CanvasRenderingContext2D, x: number, y: number, g: GameEngine): void {
  const id = equippedTitle(g.save)
  const def = TITLES[id]
  const pulse = 0.86 + Math.sin(g.time * 3.4) * 0.08
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(uiScale(g), uiScale(g))
  ctx.translate(-x, -y)
  ctx.font = `700 13px ${BRUSH_FONT}`
  ctx.textAlign = 'center'
  const label = def.plaque
  const textW = ctx.measureText(label).width
  const w = Math.max(78, textW + 28)
  const h = 20
  const left = x - w / 2
  const top = y - 16
  const wing = def.style === 'jade' ? 14 : def.style === 'imperial' ? 26 : 20
  ctx.globalAlpha = pulse
  const fill =
    def.style === 'flame'
      ? '#6a180c'
      : def.style === 'cyan'
        ? '#0d3a38'
        : def.style === 'dragon'
          ? '#4a3208'
          : def.style === 'wing'
            ? '#3a1858'
            : def.style === 'imperial'
              ? '#5a1408'
              : '#12382c'
  const edge =
    def.style === 'flame'
      ? '#ffb347'
      : def.style === 'cyan'
        ? '#7dffe0'
        : def.style === 'dragon'
          ? '#ffd36a'
          : def.style === 'wing'
            ? '#e0b0ff'
            : def.style === 'imperial'
              ? '#ffe08a'
              : '#9be7c4'
  ctx.fillStyle = fill
  ctx.strokeStyle = edge
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(left, top + 3)
  ctx.lineTo(left + 8, top)
  ctx.lineTo(left + w - 8, top)
  ctx.lineTo(left + w, top + 3)
  ctx.lineTo(left + w, top + h - 3)
  ctx.lineTo(left + w - 8, top + h)
  ctx.lineTo(left + 8, top + h)
  ctx.lineTo(left, top + h - 3)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = edge
  ctx.beginPath()
  ctx.moveTo(left, top + 4)
  ctx.quadraticCurveTo(left - wing, top - 8, left - wing - 6, top + 2)
  ctx.quadraticCurveTo(left - wing + 4, top + 8, left - 2, top + h - 3)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(left + w, top + 4)
  ctx.quadraticCurveTo(left + w + wing, top - 8, left + w + wing + 6, top + 2)
  ctx.quadraticCurveTo(left + w + wing - 4, top + 8, left + w + 2, top + h - 3)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = edge
  if (def.style === 'flame' || def.style === 'imperial') {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.35
    ctx.fillStyle = def.style === 'imperial' ? '#ffb347' : '#ff6a3a'
    ctx.beginPath()
    ctx.ellipse(x, top + h + 2, w * 0.28, 4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = pulse
  }
  ctx.fillStyle = edge
  ctx.fillText(label, x, y - 2)
  ctx.restore()
}

function drawJadeFootRing(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save()
  ctx.strokeStyle = '#7dffe0'
  ctx.globalAlpha = 0.72 + Math.sin(time * 3.2) * 0.12
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 20, 8, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#ffe08a'
  ctx.globalAlpha = 0.55
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 14, 5.4, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawLevelPillar(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  const t = 1 - g.levelUpFx / 1.35
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = clamp(g.levelUpFx, 0, 1)
  const grd = ctx.createLinearGradient(g.px, g.py - 180, g.px, g.py)
  grd.addColorStop(0, 'rgba(255, 236, 170, 0)')
  grd.addColorStop(0.45, 'rgba(255, 214, 110, 0.55)')
  grd.addColorStop(1, 'rgba(255, 180, 70, 0.08)')
  ctx.fillStyle = grd
  ctx.fillRect(g.px - 18 - t * 8, g.py - 190, 36 + t * 16, 190)
  ctx.strokeStyle = '#ffe7a8'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(g.px, g.py - 6, 28 + t * 36, 10 + t * 12, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawCityLights(g: GameEngine): void {
  if (g.dungeon || g.viewMapId() !== 'bamboo') return
  const ctx = g.ctx
  const spots = [
    [pctPoint('bamboo', 37.5, 36).x, pctPoint('bamboo', 37.5, 36).y],
    [pctPoint('bamboo', 53.8, 36).x, pctPoint('bamboo', 53.8, 36).y],
    [pctPoint('bamboo', 36.2, 58.5).x, pctPoint('bamboo', 36.2, 58.5).y],
    [pctPoint('bamboo', 54.6, 58.5).x, pctPoint('bamboo', 54.6, 58.5).y],
  ]
  spots.forEach((s, i) => {
    const x = s[0]!
    const y = s[1]!
    if (!inView(g, x, y, 80)) return
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const pulse = 0.28 + Math.sin(g.time * 4.4 + i) * 0.08
    ctx.globalAlpha = pulse
    ctx.drawImage(glowSprite(i >= 9 ? '#ffb347' : '#ff6a3a', 42), x - 42, y - 42, 84, 84)
    ctx.restore()
  })
}

function drawBraziers(g: GameEngine): void {
  drawCityLights(g)
  if (!g.dungeon && g.viewMapId() !== 'frost' && g.viewMapId() !== 'altar') return
  const ctx = g.ctx
  const colors =
    g.dungeon?.id === 'maze' || g.viewMapId() === 'frost'
      ? ['#7dffe0', '#9be7ff', '#7dcea0', '#c8f0ff']
      : g.viewMapId() === 'altar'
        ? ['#ffd36a', '#ffb347', '#ffe7a8', '#ff8a4c']
        : ['#7dcea0', '#ff6a3a', '#6ec8ff', '#ffd36a']
  const sx = g.worldW() / 1280
  const sy = g.worldH() / 720
  const spots = [
    [210 * sx, 156 * sy],
    [912 * sx, 156 * sy],
    [210 * sx, 468 * sy],
    [912 * sx, 468 * sy],
  ]
  spots.forEach((s, i) => {
    const x = s[0]!
    const y = s[1]!
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const pulse = 0.45 + Math.sin(g.time * 5 + i) * 0.12
    ctx.globalAlpha = pulse
    ctx.drawImage(glowSprite(colors[i]!, 56), x - 56, y - 56, 112, 112)
    ctx.restore()
  })
}

function drawDestRing(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, life: number): void {
  ctx.save()
  ctx.strokeStyle = '#f0d9a0'
  ctx.globalAlpha = clamp(life * 1.4, 0.2, 0.95)
  ctx.lineWidth = 2.2
  const r = 16 + Math.sin(time * 8) * 3
  ctx.beginPath()
  ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawTargetRing(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save()
  ctx.translate(x, y + 4)
  ctx.rotate(time * 2.4)
  ctx.strokeStyle = '#ff5a4a'
  ctx.lineWidth = 2.4
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 1.4)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, 0, 24, 10, 0, Math.PI, Math.PI * 2.4)
  ctx.stroke()
  ctx.restore()
}

function drawPortal(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, time: number): void {
  ctx.save()
  ctx.strokeStyle = '#d4b06a'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(x, y, 28, 12, time * 0.6, 0, Math.PI * 2)
  ctx.stroke()
  ctx.font = '700 12px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff4d0'
  ctx.strokeStyle = 'rgba(0,0,0,0.65)'
  ctx.lineWidth = 3
  ctx.strokeText(label, x, y - 28)
  ctx.fillText(label, x, y - 28)
  ctx.restore()
}

function drawAmbient(g: GameEngine): void {
  const ctx = g.ctx
  for (const m of g.ambient) {
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(m.rot)
    ctx.globalAlpha = clamp(m.life / m.max, 0, 0.55)
    ctx.fillStyle = m.color
    ctx.beginPath()
    ctx.arc(0, 0, m.size, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

function drawProp(ctx: CanvasRenderingContext2D, prop: WorldProp, time: number): void {
  const image = img(PROP_ART[prop.kind])
  const h = prop.kind === 'pavilion' || prop.kind === 'archway' ? image.height * prop.scale : image.height * prop.scale
  if (prop.kind !== 'archway') shadow(ctx, prop.x, prop.y, h * 0.22, h * 0.08)
  drawSprite(ctx, image, prop.x, prop.y, h, false)
  if (prop.kind === 'lantern') {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const glow = 0.45 + Math.sin(time * 6 + prop.x) * 0.12
    ctx.globalAlpha = glow
    ctx.drawImage(lanternGlow(), prop.x - 36, prop.y - h * 0.62 - 36, 72, 72)
    ctx.restore()
  }
}

function drawCart(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  const cart = g.escort
  if (!cart) return
  const x = cart.cartX
  const y = cart.cartY
  shadow(ctx, x, y, 28, 10)
  ctx.save()
  ctx.fillStyle = '#6a3d1c'
  ctx.strokeStyle = '#f0d9a0'
  ctx.lineWidth = 2
  roundRect(ctx, x - 28, y - 28, 56, 28, 6)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#c9a45a'
  ctx.fillRect(x - 22, y - 24, 44, 8)
  ctx.fillStyle = '#3a2412'
  ctx.beginPath()
  ctx.arc(x - 16, y + 4, 8, 0, Math.PI * 2)
  ctx.arc(x + 16, y + 4, 8, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d4b06a'
  ctx.stroke()
  ctx.restore()
  nameplate(ctx, x, y - 40, CART_NAMES[cart.quality], CART_COLORS[cart.quality], '鏢車', g)
  hpBar(ctx, x, y - 52, 48, cart.cartHp / cart.cartMaxHp, false, false, uiScale(g))
}

function drawLoot(ctx: CanvasRenderingContext2D, d: LootDrop, time: number): void {
  const colors: Record<string, string> = {
    white: '#d9d3c5',
    green: '#6dcc7a',
    blue: '#5aa7ff',
    purple: '#c084fc',
    orange: '#ffd36a',
    red: '#ffb347',
  }
  const book = d.kind === 'skillbook'
  const c = book ? '#9be7c4' : (colors[d.rarity] ?? '#fff')
  const tall = book ? 92 : d.rarity === 'orange' || d.rarity === 'red' ? 86 : d.rarity === 'purple' ? 74 : 62
  const yy = d.y - d.z
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const beam = ctx.createLinearGradient(d.x, yy - tall, d.x, yy)
  beam.addColorStop(0, 'rgba(255,255,255,0)')
  beam.addColorStop(0.4, c)
  beam.addColorStop(1, 'rgba(255,255,255,0.12)')
  ctx.globalAlpha = 0.7 + Math.sin(time * 5 + d.x) * 0.1
  ctx.fillStyle = beam
  ctx.fillRect(d.x - 3, yy - tall, 6, tall)
  ctx.restore()
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(d.x, d.y, 7, 3.4, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = book ? '#ffe7a8' : '#fff8e8'
  ctx.font = `${book ? 800 : 700} 12px "Noto Sans TC", sans-serif`
  ctx.textAlign = 'center'
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'
  ctx.lineWidth = 3
  ctx.strokeText(d.label, d.x, yy - 14)
  ctx.fillText(d.label, d.x, yy - 14)
}

function drawSkillFx(ctx: CanvasRenderingContext2D, fx: SkillFx): void {
  const t = 1 - fx.life / fx.max
  const alpha = fx.life / fx.max
  ctx.save()
  ctx.translate(fx.x, fx.y)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = clamp(alpha * 1.1, 0, 1)
  if (fx.kind === 'blade') {
    ctx.rotate(fx.rot + fx.spin * t * 0.35)
    ctx.strokeStyle = '#ffe7a0'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(0, 0, fx.size * 0.32, -1.35, 1.25)
    ctx.stroke()
    ctx.strokeStyle = '#fff8e8'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.arc(0, 0, fx.size * 0.27, -1.2, 1.1)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(90, 220, 255, 0.9)'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.arc(4, 3, fx.size * 0.22, -1.05, 1.2)
    ctx.stroke()
    ctx.fillStyle = '#fff6d0'
    for (let i = 0; i < 6; i++) {
      const a = -1.1 + i * 0.38
      ctx.fillRect(Math.cos(a) * fx.size * 0.3, Math.sin(a) * fx.size * 0.18, 2.2, 2.2)
    }
  } else if (fx.kind === 'fire') {
    ctx.rotate(fx.spin * t * 2.4)
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      ctx.strokeStyle = i % 2 ? '#ffb347' : '#ff5a2a'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(Math.cos(a) * 10, Math.sin(a) * 6, fx.size * 0.16, a, a + 1.4)
      ctx.stroke()
    }
  } else if (fx.kind === 'ice') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t
      const r = 10 + t * fx.size * 0.22
      ctx.save()
      ctx.translate(Math.cos(a) * r, Math.sin(a) * r * 0.55)
      ctx.rotate(a)
      ctx.fillStyle = '#d8f6ff'
      ctx.beginPath()
      ctx.moveTo(0, -10)
      ctx.lineTo(4, 8)
      ctx.lineTo(-4, 8)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
  } else if (fx.kind === 'shield') {
    ctx.strokeStyle = '#ffe7a8'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.ellipse(0, 8, 28 + t * 10, 12 + t * 4, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (fx.kind === 'crescent' || fx.kind === 'cross' || fx.kind === 'whirl') {
    ctx.rotate(fx.facing)
    ctx.lineCap = 'round'
    if (fx.kind === 'crescent') {
      ctx.strokeStyle = '#7ef0ff'
      ctx.lineWidth = 9
      ctx.beginPath()
      ctx.arc(8, 0, fx.size * 0.4, -1.15, 1.2)
      ctx.stroke()
      ctx.strokeStyle = '#f4ffff'
      ctx.lineWidth = 3
      ctx.stroke()
    } else if (fx.kind === 'cross') {
      ctx.strokeStyle = '#9dffd0'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.moveTo(-28, 24)
      ctx.lineTo(40, -32)
      ctx.moveTo(-16, -30)
      ctx.lineTo(38, 26)
      ctx.stroke()
      ctx.strokeStyle = '#f4fff8'
      ctx.lineWidth = 2.2
      ctx.stroke()
    } else {
      ctx.rotate(t * 7)
      ctx.strokeStyle = '#ffe08a'
      ctx.lineWidth = 6
      ctx.beginPath()
      ctx.arc(0, 0, fx.size * 0.34, 0, Math.PI * 1.85)
      ctx.stroke()
      ctx.strokeStyle = '#7ef0ff'
      ctx.lineWidth = 3.4
      ctx.beginPath()
      ctx.arc(0, 0, fx.size * 0.24, 0.4, Math.PI * 1.9)
      ctx.stroke()
    }
  } else if (fx.kind === 'beams') {
    ctx.rotate(fx.facing)
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = i === 0 ? '#f4fff8' : '#7dffc8'
      ctx.lineWidth = i === 0 ? 6 : 3.4
      ctx.beginPath()
      ctx.moveTo(10, i * 12)
      ctx.lineTo(fx.size * 0.82, i * 18)
      ctx.stroke()
      ctx.fillStyle = '#eafff6'
      for (let s = 0; s < 5; s++) {
        const u = 0.2 + s * 0.14 + t * 0.2
        ctx.fillRect(10 + u * fx.size * 0.7, i * (12 + u * 6) - 2, 3.2, 3.2)
      }
    }
  } else if (fx.kind === 'firedragon') {
    ctx.rotate(t * 6)
    const radius = fx.size * 0.34
    ctx.strokeStyle = 'rgba(255, 90, 30, 0.55)'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.ellipse(0, 8, radius, radius * 0.48, 0, 0, Math.PI * 2)
    ctx.stroke()
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      ctx.strokeStyle = i % 2 ? '#ffd27a' : '#ff4d1a'
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.arc(Math.cos(a) * radius * 0.72, 8 + Math.sin(a) * radius * 0.34, 16, a, a + 1.15)
      ctx.stroke()
    }
  } else if (fx.kind === 'lightning') {
    ctx.strokeStyle = '#f3e8ff'
    ctx.lineWidth = 4.5
    ctx.beginPath()
    ctx.moveTo(0, -fx.size * 0.95)
    ctx.lineTo(-12, -fx.size * 0.55)
    ctx.lineTo(10, -fx.size * 0.32)
    ctx.lineTo(-8, -fx.size * 0.12)
    ctx.lineTo(4, 10)
    ctx.stroke()
    ctx.strokeStyle = '#c9a0ff'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.strokeStyle = 'rgba(190, 130, 255, 0.9)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.ellipse(0, 12, 28 + t * 22, 10 + t * 8, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (fx.kind === 'frost') {
    ctx.rotate(t * 2.8)
    ctx.strokeStyle = '#d8f6ff'
    ctx.lineWidth = 3.2
    ctx.beginPath()
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const r = fx.size * 0.36
      const x = Math.cos(a) * r
      const y = Math.sin(a) * r * 0.55
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.stroke()
    ctx.strokeStyle = '#f4ffff'
    ctx.lineWidth = 2
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      const r = fx.size * 0.36
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.4)
      ctx.lineTo(Math.cos(a) * (r + 16), Math.sin(a) * (r * 0.55 + 8))
      ctx.stroke()
    }
  } else if (fx.kind === 'swordrain') {
    for (let i = 0; i < 16; i++) {
      const px = -112 + (i % 8) * 30
      const py = -156 + t * 176 + (i % 4) * 8
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(0.72)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-3, -26, 6, 46)
      ctx.fillStyle = '#7fe7ff'
      ctx.fillRect(-1.4, -26, 2.8, 46)
      ctx.fillStyle = '#ffe08a'
      ctx.fillRect(-5, 16, 10, 4)
      ctx.restore()
    }
    ctx.strokeStyle = 'rgba(216, 243, 228, 0.85)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.ellipse(0, 16, 40 + t * 50, 14 + t * 16, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (fx.kind === 'lotus') {
    ctx.strokeStyle = '#ffe7a8'
    ctx.lineWidth = 3
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.8
      ctx.beginPath()
      ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 8, 16 + t * 10, 7, a, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.fillStyle = 'rgba(255, 220, 140, 0.35)'
    ctx.beginPath()
    ctx.ellipse(0, 8, 28 + t * 20, 10, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (fx.kind === 'needle') {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t
      ctx.save()
      ctx.rotate(a)
      ctx.fillStyle = i % 2 ? '#ffe7a8' : '#ffffff'
      ctx.fillRect(12 + t * 28, -1.2, 16, 2.4)
      ctx.restore()
    }
  } else if (fx.kind === 'shock') {
    ctx.strokeStyle = 'rgba(231, 255, 244, 0.95)'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.ellipse(0, 6, 18 + t * fx.size * 0.36, 8 + t * fx.size * 0.16, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(214, 196, 160, 0.7)'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.ellipse(0, 8, 10 + t * fx.size * 0.28, 5 + t * fx.size * 0.12, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else {
    ctx.rotate(fx.spin * t)
    ctx.strokeStyle = '#ffd36a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.ellipse(0, 10, fx.size * 0.22, fx.size * 0.09, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 10, 10, 0, Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(0, 10, 10, Math.PI, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, g: GameEngine): void {
  const time = g.time
  const image = img(enemyArt(e))
  const beast = !!e.beast
  const dying = e.dying ?? 0
  const h = e.boss ? (beast ? 184 : BOSS_H) : e.elite ? 82 : MOB_H
  const moving = e.alive && (e.ai === 'chase' || e.ai === 'patrol' || e.ai === 'leash')
  const collapse = dying > 0 ? (1 - dying / 0.45) * 18 : 0
  const lunge = (e.attackAnim ?? 0) > 0 ? ((e.attackAnim ?? 0) / 0.28) * 10 : 0
  const dir = e.faceRight ? 1 : -1
  const flinch = (e.flinch ?? 0) > 0 ? (e.flinch ?? 0) * 16 : 0
  const fx = e.x + dir * lunge - dir * flinch
  shadow(ctx, e.x, e.y, e.boss ? 34 : 18, e.boss ? 12 : 7)
  if (e.boss && e.alive) auraRing(ctx, e.x, e.y, beast ? 50 : 40, e.aura ?? '#ffb347', time)
  if (beast && e.sprite === 'wolf') {
    const fps = sheetFps(9.5, moving ? 90 : 0, moving)
    const frame = moving ? Math.floor(time * fps + e.id * 0.73) : 0
    drawSheetFrame(
      ctx,
      maybeFlash(img('sprites/mount_gallop_sheet.webp'), 'wild-gallop', e.hitFlash > 0),
      frame,
      fx,
      e.y + collapse,
      Math.max(h, GALLOP_SHEET_H),
      shouldFlip(false, e.faceRight),
      e.hitFlash > 0,
      dying > 0 ? dying / 0.45 : 1,
      128,
      SHEET_FOOT,
    )
  } else if (beast) {
    drawMountBody(ctx, maybeFlash(image, enemyArt(e), e.hitFlash > 0), fx, e.y + collapse, h, shouldFlip(enemyFacesLeft(e), e.faceRight), e.sprite === 'dragon' ? 5 : e.sprite === 'phoenix' ? 4 : 2, time * 10 + e.id, moving ? 1 : 0.25, e.hitFlash > 0)
  } else {
    drawBiped(ctx, maybeFlash(image, enemyArt(e), e.hitFlash > 0), fx, e.y + collapse, h * (dying > 0 ? 0.82 : 1), {
      phase: time * (moving ? 12 : 3) + e.id,
      moveBlend: moving ? 1 : 0.12,
      faceRight: !shouldFlip(enemyFacesLeft(e), e.faceRight),
      flash: e.hitFlash > 0,
      alpha: dying > 0 ? dying / 0.45 : 1,
      rot: dying > 0 ? 0.55 : 0,
      shear: e.lean ?? 0,
    })
  }
  if (e.hitFlash > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(e.hitFlash * 3.4, 0, 0.5)
    ctx.fillStyle = '#fff6d0'
    ctx.beginPath()
    ctx.ellipse(fx, e.y - h * 0.42, e.boss ? 26 : 14, e.boss ? 34 : 20, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  if (e.alive) {
    hpBar(ctx, e.x, e.y - h - 8, e.boss ? 68 : 36, e.hp / e.maxHp, e.boss, false, uiScale(g))
    const near = Math.hypot(e.x - g.px, e.y - g.py) < 150
    if (e.boss || e.elite || e.id === g.targetId || near) {
      nameplate(ctx, e.x, e.y - h - 14, `${e.name} Lv.${e.level}`, e.boss ? '#ffd27a' : '#f0e2c4', undefined, g)
    }
  }
}

function drawNpc(ctx: CanvasRenderingContext2D, npc: NpcActor, g: GameEngine): void {
  const image = img(HERO_ART[npc.sect]!)
  shadow(ctx, npc.x, npc.y, 17, 7)
  drawBiped(ctx, image, npc.x, npc.y, NPC_H, {
    phase: g.time * 2.4 + npc.x * 0.01,
    moveBlend: 0.08,
    faceRight: npc.faceRight,
  })
  nameplate(ctx, npc.x, npc.y - NPC_H - 10, npc.name, '#ffe7a8', npc.title, g)
  const mark = npcMark(g.save, npc)
  if (mark) {
    ctx.save()
    ctx.font = '900 26px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.lineWidth = 5
    ctx.strokeStyle = 'rgba(40, 18, 4, 0.8)'
    const my = npc.y - NPC_H - 34 + Math.sin(g.time * 4) * 3
    ctx.strokeText(`「${mark}」`, npc.x, my)
    ctx.fillStyle = '#ffd24a'
    ctx.fillText(`「${mark}」`, npc.x, my)
    ctx.restore()
  }
}

function drawJianghu(ctx: CanvasRenderingContext2D, p: JianghuActor, g: GameEngine): void {
  const time = g.time
  const look = jianghuLook(p)
  const mounted = look.mounted
  const moving = gaitMoving(p.speed)
  const bob = moving ? 0 : idleBreath(time, p.id * 0.37)
  shadow(ctx, p.x, p.y, mounted ? 34 : 15, mounted ? 12 : 6)
  if (mounted && look.mountArt) {
    auraRing(ctx, p.x, p.y, 26 + p.mountTier * 2, look.tint, time)
    auraRing(ctx, p.x, p.y, 18 + p.mountTier, MOUNTS[p.mountTier]?.secondary ?? '#ffe08a', time + 0.5)
    const mount = tintHueSprite(img(look.mountArt), `jianghu-mount-${p.name}`, look.mountTint ?? look.tint, look.mountMix ?? look.mix * 0.72)
    const rider = tintHueSprite(img(look.art), `jianghu-rider-${p.name}`, look.tint, look.mix)
    const mountFlip = shouldFlip(!!look.mountFacesLeft, p.faceRight)
    drawMountBody(
      ctx,
      mount,
      p.x,
      p.y + bob,
      look.mountHeight ?? 108,
      mountFlip,
      p.mountTier,
      moving ? p.gait * 1.6 : time * 2.1 + p.id,
      moving ? 1 : 0.22,
    )
    drawSprite(ctx, rider, p.x + (p.faceRight ? 5 : -5), p.y - 34 + bob, look.height, !p.faceRight)
  } else {
    const image = tintHueSprite(img(look.art), `jianghu-foot-${p.name}`, look.tint, look.mix)
    drawBiped(ctx, image, p.x, p.y + bob, look.height, {
      phase: moving ? time * 11 + p.id : time * 2.1 + p.id,
      moveBlend: moving ? 0.92 : 0.08,
      faceRight: p.faceRight,
    })
  }
  nameplate(ctx, p.x, p.y - (mounted ? 168 : 102), p.title.replace(/[【】]/g, ''), '#ffe08a', undefined, g)
}

const petSpriteCache = new Map<string, HTMLCanvasElement>()

function punchedPetSprite(path: AssetPath): HTMLCanvasElement {
  const hit = petSpriteCache.get(path)
  if (hit) return hit
  const src = img(path)
  const c = document.createElement('canvas')
  c.width = src.width
  c.height = src.height
  const cctx = c.getContext('2d')!
  cctx.drawImage(src, 0, 0)
  const data = cctx.getImageData(0, 0, c.width, c.height)
  const px = data.data
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i]!
    const gch = px[i + 1]!
    const b = px[i + 2]!
    if (r < 28 && gch < 36 && b < 40) px[i + 3] = 0
    else if (r < 40 && gch < 48 && b < 52) px[i + 3] = Math.min(px[i + 3]!, 90)
  }
  cctx.putImageData(data, 0, 0)
  petSpriteCache.set(path, c)
  return c
}

function drawCompanion(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  const id = g.save.activePetId
  if (!id) return
  const def = PETS[id]
  const sprite = punchedPetSprite(def.art as AssetPath)
  const bob = Math.sin(g.time * 4.2) * 3 + (g.petDash > 0 ? -6 : 0)
  shadow(ctx, g.petX, g.petY, 16, 6, 0)
  ctx.save()
  ctx.translate(g.petX, g.petY - 8 + bob)
  if (!g.petFaceRight) ctx.scale(-1, 1)
  const h = 62
  const w = (sprite.width / Math.max(1, sprite.height)) * h
  ctx.drawImage(sprite, -w / 2, -h, w, h)
  ctx.restore()
  ctx.save()
  ctx.globalAlpha = 0.35
  ctx.strokeStyle = def.color
  ctx.lineWidth = 1.2
  ctx.beginPath()
  ctx.ellipse(g.petX, g.petY + 2, 18 + Math.sin(g.time * 3) * 1.5, 7, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

const WORLD_HERO_H = 132
const WORLD_HERO_ANCHOR_Y = 0.927
const RIDER_SEAT_X = 0.5
const RIDER_SEAT_Y = 0.68

const MOUNT_SEAT: { ox: number; oy: number; riderH: number }[] = [
  { ox: 3, oy: 0.53, riderH: 124 },
  { ox: 3, oy: 0.54, riderH: 126 },
  { ox: 1, oy: 0.5, riderH: 118 },
  { ox: 2, oy: 0.52, riderH: 122 },
  { ox: 2, oy: 0.54, riderH: 124 },
  { ox: 4, oy: 0.56, riderH: 128 },
  { ox: 2, oy: 0.53, riderH: 124 },
  { ox: 4, oy: 0.57, riderH: 130 },
]

function drawWorldHeroSprite(
  ctx: CanvasRenderingContext2D,
  sprite: CanvasImageSource,
  x: number,
  y: number,
  height: number,
  faceRight: boolean,
  flash: boolean,
  alpha: number,
  rot: number,
  scaleY: number,
): void {
  const imgEl = sprite as HTMLImageElement
  const w = (imgEl.width / Math.max(1, imgEl.height)) * height
  ctx.save()
  ctx.translate(x, y)
  if (!faceRight) ctx.scale(-1, 1)
  if (rot) ctx.rotate(faceRight ? rot : -rot)
  ctx.scale(1, scaleY)
  ctx.globalAlpha *= alpha
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sprite, -w * 0.5, -height * WORLD_HERO_ANCHOR_Y, w, height)
  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.28
    ctx.drawImage(sprite, -w * 0.5, -height * WORLD_HERO_ANCHOR_Y, w, height)
  }
  ctx.restore()
}

function drawRiderHeroSprite(
  ctx: CanvasRenderingContext2D,
  sprite: CanvasImageSource,
  saddleX: number,
  saddleY: number,
  height: number,
  faceRight: boolean,
  flash: boolean,
): void {
  const imgEl = sprite as HTMLImageElement
  const w = (imgEl.width / Math.max(1, imgEl.height)) * height
  ctx.save()
  ctx.translate(saddleX, saddleY)
  if (!faceRight) ctx.scale(-1, 1)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(sprite, -w * RIDER_SEAT_X, -height * RIDER_SEAT_Y, w, height)
  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.28
    ctx.drawImage(sprite, -w * RIDER_SEAT_X, -height * RIDER_SEAT_Y, w, height)
  }
  ctx.restore()
}

function drawAppearancePulse(ctx: CanvasRenderingContext2D, x: number, y: number, life: number): void {
  if (life <= 0) return
  const t = 1 - life / 0.9
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = (1 - t) * 0.72
  ctx.strokeStyle = '#f0d48a'
  ctx.lineWidth = 2.4 - t * 1.1
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 16 + t * 28, 6 + t * 10, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(168, 214, 168, 0.85)'
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.ellipse(x, y + 2, 10 + t * 20, 4 + t * 7, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  z: number,
  faceRight: boolean,
  g: GameEngine,
  ghost: boolean,
  ghostColor?: string,
): void {
  const sect = SECTS[g.save.sect]
  const mounted = g.save.mounted && g.save.mountUnlocked && !ghost
  const yy = y - z
  const dir = faceRight ? 1 : -1
  const hover = !ghost && g.meditating ? 12 + Math.sin(g.time * 2.6) * 2 : 0
  const speed = ghost ? 40 : g.moveSpeed
  const moving = gaitMoving(speed) || g.qgTime > 0
  const breath = moving ? 1 : 1 + Math.sin(g.time * 2.15) * 0.018
  const strideBob = moving ? Math.sin(g.stridePhase) * 2.6 : idleBreath(g.time)
  const rideBob = mounted && moving ? Math.sin(g.stridePhase) * 2.4 : 0
  const attackT = !ghost && g.attackAnim > 0 ? 1 - g.attackAnim / HERO_ATTACK_POSE_SEC : 0
  const lunge = attackT > 0 ? Math.sin(attackT * Math.PI) * 16 : 0
  const slashRot = attackT > 0 ? (faceRight ? 1 : -1) * Math.sin(attackT * Math.PI) * 0.18 : 0
  const hx = x + dir * lunge
  const tier = computeHeroAppearanceTier(g.save)
  const sprite = img(worldHeroPath(tier))

  shadow(ctx, hx, y, mounted ? 38 : 18, mounted ? 13 : 7, z + hover)
  if (!ghost) drawGroundArtifactAura(ctx, hx, y, g)
  if (!ghost) drawJadeFootRing(ctx, hx, y, g.time)
  if (!ghost) drawAppearancePulse(ctx, hx, y, g.appearancePulse)
  if (!ghost && g.mountFlash > 0) {
    const p = 1 - g.mountFlash / 0.48
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.strokeStyle = `rgba(255, 226, 140, ${0.85 * (1 - p)})`
    ctx.lineWidth = 3.2 - p * 1.4
    ctx.beginPath()
    ctx.ellipse(hx, y + 2, 18 + p * 36, 7 + p * 12, 0, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }

  if (mounted) {
    const look = mountLook(g.save.mountTier)
    const seat = MOUNT_SEAT[Math.max(0, Math.min(MOUNT_SEAT.length - 1, g.save.mountTier))]!
    const rider = img(riderHeroPath(tier))
    const groundY = yy - hover
    if (mountAnimReady(g.save.mountTier)) {
      const clip = mountClip(g.save.mountTier)!
      const sheet = getHandpaintedImage(mountAnimPath(g.save.mountTier))!
      const fps = moving ? mountGallopFps(speed) : MOUNT_IDLE_FPS
      const frame = loopFrame(g.time, fps, clip.frames)
      const cellH = MOUNT_ANIM_CELL_H * look.scale
      const scale = cellH / clip.frameH
      const flip = shouldFlipSprite(mountAnimFacesLeft(g.save.mountTier), faceRight)
      drawAnchoredFrame(ctx, sheet, frame, clip, hx, groundY, scale, flip, g.hitFlash > 0, 1)
      const saddle = saddleWorld(clip, frame, hx, groundY, scale, flip)
      drawRiderHeroSprite(ctx, rider, saddle.x, saddle.y, seat.riderH, faceRight, g.hitFlash > 0)
    } else {
      const mountSprite = img(look.art)
      const mountH = 112 * look.scale
      drawMountBody(
        ctx,
        mountSprite,
        hx,
        groundY + rideBob * 0.35,
        mountH,
        !faceRight,
        g.save.mountTier,
        moving ? g.stridePhase : g.time * 2.1,
        moving ? 1 : 0.2,
        g.hitFlash > 0,
      )
      const saddleX = hx + dir * seat.ox
      const saddleY = groundY - mountH * seat.oy + rideBob
      drawRiderHeroSprite(ctx, rider, saddleX, saddleY, seat.riderH, faceRight, g.hitFlash > 0)
    }
  } else {
    const attacking = !ghost && g.attackAnim > 0
    const heroState = attacking ? 'attack' : moving ? 'run' : 'idle'
    if (heroAnimReady(tier, heroState) || heroAnimReady(tier, 'idle')) {
      const state = heroAnimReady(tier, heroState) ? heroState : 'idle'
      const clip = heroClip(tier, state)!
      const sheet = getHandpaintedImage(heroAnimPath(tier, state))!
      const frame =
        state === 'attack'
          ? attackFrame(g.attackAnim, clip.frames)
          : state === 'run'
            ? loopFrame(g.time, heroRunFps(speed), clip.frames)
            : loopFrame(g.time, HERO_IDLE_FPS, clip.frames)
      const scale = HERO_ANIM_CELL_H / clip.frameH
      drawAnchoredFrame(
        ctx,
        sheet,
        frame,
        clip,
        hx,
        yy - hover,
        scale,
        shouldFlipSprite(HERO_NATIVE_FACES_LEFT, faceRight),
        g.hitFlash > 0 && !ghost,
        ghost ? 0.7 : 1,
      )
    } else {
      drawWorldHeroSprite(
        ctx,
        sprite,
        hx,
        yy - hover + strideBob,
        WORLD_HERO_H,
        faceRight,
        g.hitFlash > 0 && !ghost,
        ghost ? 0.7 : 1,
        slashRot,
        breath,
      )
    }
  }

  if (!ghost) {
    drawOrbitArtifact(ctx, hx, yy - hover, g)
  }

  if (ghost && ghostColor) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.28
    ctx.strokeStyle = ghostColor
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(hx - 10, yy - 40)
    ctx.lineTo(hx + 16, yy - 18)
    ctx.stroke()
    ctx.restore()
  }

  if (!ghost) {
    const top = mounted ? yy - 148 : yy - 138 - hover
    drawTitlePlaque(ctx, x, top - 16, g)
    nameplate(ctx, x, top, g.save.name, sect.accent, titleBadge(g.save), g)
    ctx.save()
    ctx.translate(x, top + 14)
    ctx.scale(uiScale(g), uiScale(g))
    ctx.fillStyle = '#5a3a16'
    ctx.font = '600 10px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(
      `${REALM_NAMES[g.save.realm]} · ${g.save.mountUnlocked ? MOUNTS[g.save.mountTier]!.name : '步行'}`,
      0,
      0,
    )
    ctx.restore()
    if (g.meditating) {
      ctx.save()
      ctx.translate(x, y + 2)
      ctx.rotate(g.time * 1.5)
      ctx.strokeStyle = 'rgba(255, 214, 110, 0.92)'
      ctx.lineWidth = 2.4
      ctx.beginPath()
      ctx.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, 11, 0, Math.PI)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, 11, Math.PI, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = '#ffe7a8'
      ctx.beginPath()
      ctx.arc(0, -5, 2.2, 0, Math.PI * 2)
      ctx.arc(0, 5, 2.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    if (g.iframe > 0) {
      ctx.strokeStyle = 'rgba(255, 230, 160, 0.75)'
      ctx.beginPath()
      ctx.ellipse(x, yy - 18, 22, 28, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}

function hoofPalette(tier: number): { core: string; mid: string; edge: string; spark: string; sparkHot: string } {
  if (tier >= 7) return { core: 'rgba(255, 243, 196, 0.94)', mid: 'rgba(230, 200, 106, 0.74)', edge: 'rgba(28, 26, 34, 0.12)', spark: '#fffbe6', sparkHot: '#ffe08a' }
  if (tier >= 6) return { core: 'rgba(244, 241, 230, 0.92)', mid: 'rgba(191, 227, 208, 0.7)', edge: 'rgba(255, 122, 107, 0.12)', spark: '#ffffff', sparkHot: '#ffd0c8' }
  if (tier >= 5) return { core: 'rgba(186, 246, 255, 0.9)', mid: 'rgba(64, 196, 230, 0.7)', edge: 'rgba(255, 220, 120, 0.15)', spark: '#e8fbff', sparkHot: '#ffe7a0' }
  if (tier >= 4) return { core: 'rgba(255, 214, 120, 0.92)', mid: 'rgba(232, 72, 28, 0.72)', edge: 'rgba(120, 20, 8, 0.08)', spark: '#fff1c2', sparkHot: '#ffb347' }
  if (tier >= 3) return { core: 'rgba(242, 210, 122, 0.92)', mid: 'rgba(123, 63, 160, 0.62)', edge: 'rgba(80, 40, 20, 0.1)', spark: '#fff1c2', sparkHot: '#f2d27a' }
  if (tier >= 2) return { core: 'rgba(196, 230, 255, 0.88)', mid: 'rgba(110, 168, 220, 0.62)', edge: 'rgba(40, 70, 110, 0.08)', spark: '#f4fbff', sparkHot: '#9fd4ff' }
  if (tier >= 1) return { core: 'rgba(201, 162, 74, 0.92)', mid: 'rgba(138, 92, 255, 0.55)', edge: 'rgba(60, 40, 20, 0.1)', spark: '#ffe7a8', sparkHot: '#c9a24a' }
  return { core: 'rgba(255, 214, 120, 0.9)', mid: 'rgba(220, 64, 28, 0.62)', edge: 'rgba(120, 20, 8, 0.08)', spark: '#fff6d2', sparkHot: '#ffd27a' }
}

function drawHoofFire(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  const pal = hoofPalette(g.save.mountTier)
  for (const h of g.hoofFx) {
    const fade = clamp(h.life / h.max, 0, 1)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    if (h.kind === 'scorch' || h.kind === 'shimmer') {
      ctx.globalAlpha = h.kind === 'shimmer' ? fade * 0.28 : fade * 0.78
      const r = h.size * (h.kind === 'shimmer' ? 1.1 : 1.6)
      ctx.drawImage(glowSprite(pal.core, Math.max(8, Math.round(r))), h.x - r, h.y - r * 0.55, r * 2, r * 1.1)
    } else if (h.kind === 'wisp') {
      const ang = Math.atan2(h.vy, h.vx || -1) + Math.sin(h.phase * 7 + h.curl) * 0.35
      ctx.translate(h.x, h.y)
      ctx.rotate(ang)
      ctx.globalAlpha = fade * 0.86
      ctx.fillStyle = pal.core
      ctx.beginPath()
      ctx.moveTo(-h.size * 0.2, 0)
      ctx.quadraticCurveTo(h.size * 0.2, -h.size * 0.55 * fade, h.size * 1.5 * fade, 0)
      ctx.quadraticCurveTo(h.size * 0.2, h.size * 0.45 * fade, -h.size * 0.2, 0)
      ctx.fill()
    } else {
      ctx.globalAlpha = fade
      ctx.fillStyle = fade > 0.55 ? pal.spark : pal.sparkHot
      ctx.beginPath()
      ctx.arc(h.x, h.y, h.size * (0.45 + fade * 0.55), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}