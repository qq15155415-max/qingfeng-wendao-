import { img, type AssetPath } from './assets'
import { CART_COLORS, CART_NAMES, MAPS, MOUNTS, REALM_NAMES, SECTS, WORLD_H, WORLD_W } from './data'
import { clamp } from './formulas'
import { npcMark, titleBadge } from './quests'
import { layoutOf } from './world'
import type { GameEngine } from './engine'
import type { Enemy, JianghuActor, LootDrop, NpcActor, SkillFx, WorldProp } from './types'

const HERO_ART: Record<string, AssetPath> = {
  qinglian: 'heroes/hero_qinglian.webp',
  cangming: 'heroes/hero_cangming.webp',
  xuanyang: 'heroes/hero_xuanyang.webp',
  hanshuang: 'heroes/hero_hanshuang.webp',
}

const VFX_ART: Record<SkillFx['kind'], AssetPath> = {
  blade: 'vfx/vfx_blade_arc.webp',
  fire: 'vfx/vfx_fire_burst.webp',
  ice: 'vfx/vfx_ice_nova.webp',
  shield: 'vfx/vfx_shield_dome.webp',
  seal: 'vfx/vfx_ground_seal.webp',
}

const PROP_ART: Record<WorldProp['kind'], AssetPath> = {
  pillar: 'props/prop_pillar.webp',
  tree: 'props/prop_tree.webp',
  lantern: 'props/prop_lantern.webp',
}

export function mountArt(tier: number): AssetPath {
  if (tier >= 4) return 'mounts/mount_dragon.webp'
  if (tier >= 3) return 'mounts/mount_phoenix.webp'
  if (tier >= 2) return 'mounts/mount_wolf.webp'
  return 'mounts/mount_horse.webp'
}

export function mountFacesLeft(tier: number): boolean {
  return tier === 2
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

function drawSprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  height: number,
  flip: boolean,
  rot = 0,
  flash = false,
  alpha = 1,
): void {
  const scale = height / image.height
  const w = image.width * scale
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  if (rot) ctx.rotate(flip ? -rot : rot)
  ctx.globalAlpha *= alpha
  if (flash) ctx.filter = 'brightness(2.6) saturate(0.15)'
  ctx.drawImage(image, -w / 2, -height, w, height)
  ctx.filter = 'none'
  ctx.restore()
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  ctx.fillStyle = 'rgba(0,0,0,0.38)'
  ctx.beginPath()
  ctx.ellipse(x, y + 4, rx, ry, 0, 0, Math.PI * 2)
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
  ctx.globalAlpha = 0.55 + Math.sin(t * 4) * 0.15
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.ellipse(x, y + 2, rx, rx * 0.38, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.globalAlpha = 0.18
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y + 2, rx * 0.92, rx * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function nameplate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  name: string,
  color: string,
  badge?: string,
): void {
  ctx.save()
  ctx.font = '700 12px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  const label = badge ? `${badge} ${name}` : name
  const w = Math.max(54, ctx.measureText(label).width + 16)
  ctx.fillStyle = 'rgba(12, 8, 6, 0.72)'
  ctx.strokeStyle = color
  ctx.lineWidth = 1.4
  roundRect(ctx, x - w / 2, y - 14, w, 18, 4)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  ctx.fillText(label, x, y)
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

function hpBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, ratio: number, boss: boolean): void {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  ctx.fillRect(x - w / 2, y, w, boss ? 6 : 4)
  ctx.fillStyle = boss ? '#ffb347' : '#e85d4c'
  ctx.fillRect(x - w / 2, y, w * clamp(ratio, 0, 1), boss ? 6 : 4)
}

export function drawWorld(g: GameEngine): void {
  const ctx = g.ctx
  const map = MAPS[g.viewMapId()]
  const layout = layoutOf(g.viewMapId())
  ctx.save()
  const shakeX = g.shake ? (Math.random() * 2 - 1) * g.shake : 0
  const shakeY = g.shake ? (Math.random() * 2 - 1) * g.shake : 0
  ctx.translate(-g.camX + shakeX, -g.camY + shakeY)

  const backdrop = img(map.art)
  ctx.drawImage(backdrop, 0, 0, WORLD_W, WORLD_H)

  const veil = ctx.createLinearGradient(0, 0, 0, WORLD_H)
  veil.addColorStop(0, 'rgba(8,10,12,0.12)')
  veil.addColorStop(1, 'rgba(8,6,4,0.18)')
  ctx.fillStyle = veil
  ctx.fillRect(0, 0, WORLD_W, WORLD_H)

  drawRoads(ctx, layout.roads)
  drawZones(ctx, g)
  drawAmbient(g)
  drawPerimeterMist(ctx, g)

  for (const t of g.telegraphs) {
    const p = 1 - t.life / t.max
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const seal = img('vfx/vfx_ground_seal.webp')
    ctx.globalAlpha = 0.35 + p * 0.45
    ctx.drawImage(seal, t.x - t.radius, t.y - t.radius * 0.55, t.radius * 2, t.radius * 1.15)
    ctx.restore()
    ctx.beginPath()
    ctx.fillStyle = `rgba(220, 40, 40, ${0.16 + p * 0.22})`
    ctx.strokeStyle = t.color ? t.color : `rgba(255, 90, 70, ${0.55 + p * 0.4})`
    ctx.lineWidth = 3
    ctx.ellipse(t.x, t.y, t.radius, t.radius * 0.72, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  if (g.destRing) drawDestRing(ctx, g.destRing.x, g.destRing.y, g.time, g.destRing.life)

  const locked = g.enemies.find((e) => e.alive && e.id === g.targetId)
  if (locked) drawTargetRing(ctx, locked.x, locked.y, g.time)

  for (const d of g.loot) drawLoot(ctx, d, g.time)
  for (const p of g.portals) drawPortal(ctx, p.x, p.y, p.label, g.time)
  if (g.escort) drawCart(ctx, g)

  type DrawItem = { y: number; draw: () => void }
  const list: DrawItem[] = []
  for (const prop of g.props) {
    list.push({ y: prop.y, draw: () => drawProp(ctx, prop, g.time) })
  }
  for (const e of g.enemies) {
    if (!e.alive) continue
    list.push({ y: e.y, draw: () => drawEnemy(ctx, e, g.time) })
  }
  for (const npc of g.npcs) {
    list.push({ y: npc.y, draw: () => drawNpc(ctx, npc, g) })
  }
  for (const actor of g.jianghu) {
    list.push({ y: actor.y, draw: () => drawJianghu(ctx, actor, g.time) })
  }
  for (const a of g.afterimages) {
    list.push({
      y: a.y - 0.1,
      draw: () => {
        ctx.save()
        ctx.globalAlpha = Math.min(0.7, a.life * 2.4)
        ctx.globalCompositeOperation = 'lighter'
        drawHero(ctx, a.x, a.y, a.z, a.faceRight, g, true, a.color)
        ctx.restore()
      },
    })
  }
  list.push({ y: g.py, draw: () => drawHero(ctx, g.px, g.py, g.z, g.faceRight, g, false) })
  list.sort((a, b) => a.y - b.y)
  for (const it of list) it.draw()

  for (const trail of g.mountTrails) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(trail.life * 2.2, 0, 0.85)
    ctx.fillStyle = trail.color
    ctx.beginPath()
    ctx.ellipse(trail.x, trail.y, trail.size, trail.size * 0.45, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  for (const fx of g.skillFx) drawSkillFx(ctx, fx)

  for (const p of g.projectiles) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = p.color
    ctx.beginPath()
    if (p.bow) {
      ctx.save()
      ctx.translate(p.x, p.y - 18)
      ctx.rotate(Math.atan2(p.vy, p.vx))
      ctx.fillRect(-12, -2, 24, 4)
      ctx.beginPath()
      ctx.moveTo(12, 0)
      ctx.lineTo(4, -5)
      ctx.lineTo(4, 5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    } else {
      ctx.arc(p.x, p.y - 18, p.radius * 0.55, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.strokeStyle = '#fff'
    ctx.globalAlpha = 0.55
    ctx.beginPath()
    ctx.moveTo(p.x, p.y - 18)
    ctx.lineTo(p.x - p.vx * 0.05, p.y - 18 - p.vy * 0.05)
    ctx.stroke()
    ctx.restore()
  }

  for (const p of g.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y - p.z, p.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  for (const f of g.floats) {
    ctx.globalAlpha = clamp(f.life * 1.6, 0, 1)
    ctx.font = `${f.crit ? 800 : 700} ${f.size}px "Noto Sans TC", sans-serif`
    ctx.textAlign = 'center'
    ctx.lineWidth = f.crit ? 5 : 3
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'
    ctx.strokeText(f.text, f.x, f.y)
    ctx.fillStyle = f.color
    if (f.crit) {
      ctx.shadowColor = '#ffb347'
      ctx.shadowBlur = 12
    }
    ctx.fillText(f.text, f.x, f.y)
    ctx.shadowBlur = 0
  }
  ctx.globalAlpha = 1

  for (const b of g.brushPops) {
    const t = 1 - b.life / b.max
    const scale = 0.7 + Math.sin(Math.min(1, t * 3) * Math.PI) * 0.55
    ctx.save()
    ctx.translate(b.x, b.y - t * 28)
    ctx.scale(scale, scale)
    ctx.globalAlpha = clamp(b.life * 2.2, 0, 1)
    ctx.font = '900 42px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(20,8,4,0.8)'
    ctx.strokeText(b.text, 0, 0)
    ctx.fillStyle = b.color
    ctx.shadowColor = b.color
    ctx.shadowBlur = 16
    ctx.fillText(b.text, 0, 0)
    ctx.restore()
  }

  if (g.autoQuest || g.autoPathing) {
    ctx.save()
    ctx.font = '700 14px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffe7a8'
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'
    ctx.lineWidth = 4
    const label = g.autoQuest ? g.autoQuestStatus || '自動任務中' : '自動尋路中...'
    ctx.strokeText(label, g.px, g.py - 148)
    ctx.fillText(label, g.px, g.py - 148)
    ctx.restore()
  }

  ctx.restore()

  const fog = ctx.createRadialGradient(
    g.viewW / 2,
    g.viewH / 2,
    g.viewH * 0.22,
    g.viewW / 2,
    g.viewH / 2,
    g.viewH * 0.78,
  )
  fog.addColorStop(0, 'rgba(0,0,0,0)')
  fog.addColorStop(1, 'rgba(0,0,0,0.34)')
  ctx.fillStyle = fog
  ctx.fillRect(0, 0, g.viewW, g.viewH)
  ctx.fillStyle = map.fog
  ctx.fillRect(0, 0, g.viewW, g.viewH)

  if (g.comboBannerLife > 0 && g.comboBanner) {
    ctx.save()
    ctx.globalAlpha = clamp(g.comboBannerLife, 0, 1)
    ctx.font = '900 64px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.lineWidth = 8
    ctx.strokeStyle = 'rgba(40, 16, 4, 0.85)'
    ctx.strokeText(g.comboBanner, g.viewW / 2, g.viewH * 0.28)
    ctx.fillStyle = g.combo >= 200 ? '#ff6a3a' : '#ffe08a'
    ctx.shadowColor = '#ffd36a'
    ctx.shadowBlur = 22
    ctx.fillText(g.comboBanner, g.viewW / 2, g.viewH * 0.28)
    ctx.restore()
  }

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

function drawRoads(ctx: CanvasRenderingContext2D, roads: { x: number; y: number }[][]): void {
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (const road of roads) {
    ctx.beginPath()
    ctx.moveTo(road[0]!.x, road[0]!.y)
    for (let i = 1; i < road.length; i++) ctx.lineTo(road[i]!.x, road[i]!.y)
    ctx.strokeStyle = 'rgba(92, 74, 48, 0.38)'
    ctx.lineWidth = 28
    ctx.stroke()
    ctx.strokeStyle = 'rgba(168, 146, 104, 0.28)'
    ctx.lineWidth = 16
    ctx.stroke()
  }
  ctx.restore()
}

function drawZones(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  if (g.dungeon) return
  const layout = layoutOf(g.save.mapId)
  for (const z of layout.zones) {
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(z.x, z.y, z.radius, z.radius * 0.62, 0, 0, Math.PI * 2)
    if (z.kind === 'safe') {
      ctx.fillStyle = 'rgba(120, 190, 140, 0.08)'
      ctx.strokeStyle = 'rgba(180, 230, 180, 0.28)'
    } else if (z.kind === 'boss') {
      ctx.fillStyle = 'rgba(180, 60, 40, 0.08)'
      ctx.strokeStyle = 'rgba(255, 160, 80, 0.32)'
    } else {
      ctx.fillStyle = 'rgba(180, 80, 50, 0.05)'
      ctx.strokeStyle = 'rgba(220, 160, 90, 0.22)'
    }
    ctx.lineWidth = 2
    ctx.fill()
    ctx.stroke()
    ctx.font = '700 13px "Noto Serif TC", serif'
    ctx.fillStyle = 'rgba(255, 232, 180, 0.72)'
    ctx.textAlign = 'center'
    ctx.fillText(z.name, z.x, z.y - z.radius * 0.62 - 8)
    ctx.restore()
  }
}

function drawPerimeterMist(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  const mist = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, WORLD_H * 0.28, WORLD_W / 2, WORLD_H / 2, WORLD_W * 0.62)
  mist.addColorStop(0, 'rgba(255,255,255,0)')
  mist.addColorStop(1, MAPS[g.viewMapId()].fog.replace('0.08', '0.22').replace('0.1', '0.24'))
  ctx.fillStyle = mist
  ctx.fillRect(0, 0, WORLD_W, WORLD_H)
}

function drawDestRing(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, life: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = '#f0d9a0'
  ctx.globalAlpha = clamp(life * 1.4, 0.2, 0.95)
  ctx.lineWidth = 2.4
  const r = 16 + Math.sin(time * 8) * 3
  ctx.beginPath()
  ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#7dcea0'
  ctx.beginPath()
  ctx.ellipse(x, y, r * 0.55, r * 0.24, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

function drawTargetRing(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  ctx.save()
  ctx.translate(x, y + 4)
  ctx.rotate(time * 2.4)
  ctx.strokeStyle = '#ff5a4a'
  ctx.lineWidth = 2.6
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.ellipse(0, 0, 26, 11, 0, 0, Math.PI * 1.4)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, 0, 26, 11, 0, Math.PI, Math.PI * 2.4)
  ctx.stroke()
  ctx.restore()
}

function drawPortal(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, time: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const pulse = 0.55 + Math.sin(time * 3.2) * 0.18
  const grd = ctx.createRadialGradient(x, y, 8, x, y, 54)
  grd.addColorStop(0, `rgba(160, 240, 255, ${0.55 * pulse})`)
  grd.addColorStop(0.55, `rgba(120, 180, 255, ${0.22 * pulse})`)
  grd.addColorStop(1, 'rgba(80, 120, 255, 0)')
  ctx.fillStyle = grd
  ctx.beginPath()
  ctx.ellipse(x, y, 50, 22, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.save()
  ctx.strokeStyle = '#9be7ff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.ellipse(x, y, 34, 14, time * 0.8, 0, Math.PI * 2)
  ctx.stroke()
  ctx.font = '700 12px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#d8f6ff'
  ctx.strokeStyle = 'rgba(0,0,0,0.65)'
  ctx.lineWidth = 3
  ctx.strokeText(label, x, y - 36)
  ctx.fillText(label, x, y - 36)
  ctx.restore()
}

function drawAmbient(g: GameEngine): void {
  const ctx = g.ctx
  for (const m of g.ambient) {
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(m.rot)
    ctx.globalAlpha = clamp(m.life / m.max, 0, 0.85)
    ctx.fillStyle = m.color
    if (g.viewMapId() === 'bamboo') {
      ctx.beginPath()
      ctx.ellipse(0, 0, m.size * 1.8, m.size * 0.55, 0.4, 0, Math.PI * 2)
      ctx.fill()
    } else if (g.viewMapId() === 'altar') {
      ctx.globalCompositeOperation = 'lighter'
      ctx.beginPath()
      ctx.arc(0, 0, m.size, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.beginPath()
      ctx.arc(0, 0, m.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}

function drawProp(ctx: CanvasRenderingContext2D, prop: WorldProp, time: number): void {
  const image = img(PROP_ART[prop.kind])
  const h = image.height * prop.scale
  shadow(ctx, prop.x, prop.y, h * 0.22, h * 0.08)
  drawSprite(ctx, image, prop.x, prop.y, h, false)
  if (prop.kind === 'lantern') {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const glow = 0.45 + Math.sin(time * 6 + prop.x) * 0.12
    const grd = ctx.createRadialGradient(prop.x, prop.y - h * 0.62, 4, prop.x, prop.y - h * 0.62, 46)
    grd.addColorStop(0, `rgba(255, 196, 90, ${0.55 * glow})`)
    grd.addColorStop(1, 'rgba(255, 140, 40, 0)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(prop.x, prop.y - h * 0.62, 46, 0, Math.PI * 2)
    ctx.fill()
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
  nameplate(ctx, x, y - 40, CART_NAMES[cart.quality], CART_COLORS[cart.quality], '鏢車')
  hpBar(ctx, x, y - 52, 48, cart.cartHp / cart.cartMaxHp, false)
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
  const tall = book ? 168 : d.rarity === 'orange' || d.rarity === 'red' ? 150 : d.rarity === 'purple' ? 128 : 108
  const yy = d.y - d.z
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const beam = ctx.createLinearGradient(d.x, yy - tall, d.x, yy)
  beam.addColorStop(0, 'rgba(255,255,255,0)')
  beam.addColorStop(0.35, c)
  beam.addColorStop(1, 'rgba(255,255,255,0.15)')
  ctx.globalAlpha = 0.55 + Math.sin(time * 5 + d.x) * 0.12
  ctx.fillStyle = beam
  ctx.fillRect(d.x - 7, yy - tall, 14, tall)
  ctx.restore()
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(d.x, d.y, 10, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = book ? '#ffe7a8' : '#fff8e8'
  ctx.font = `${book ? 800 : 700} 12px "Noto Sans TC", sans-serif`
  ctx.textAlign = 'center'
  ctx.strokeStyle = 'rgba(0,0,0,0.7)'
  ctx.lineWidth = 3
  ctx.strokeText(d.label, d.x, yy - 16)
  ctx.fillText(d.label, d.x, yy - 16)
}

function drawSkillFx(ctx: CanvasRenderingContext2D, fx: SkillFx): void {
  const t = 1 - fx.life / fx.max
  const image = img(VFX_ART[fx.kind])
  const grow = fx.kind === 'blade' ? 0.72 + t * 0.45 : 0.55 + Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.7
  const size = fx.size * grow
  const alpha = fx.life / fx.max
  ctx.save()
  ctx.translate(fx.x, fx.y)
  ctx.rotate(fx.rot + fx.spin * t)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = clamp(alpha * 1.15, 0, 1)
  if (fx.kind === 'seal') {
    ctx.drawImage(image, -size / 2, -size * 0.28, size, size * 0.56)
  } else {
    ctx.drawImage(image, -size / 2, -size / 2, size, size)
  }
  ctx.restore()
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const image = img(enemyArt(e))
  const beast = !!e.beast
  const h = e.boss ? (beast ? 176 : 168) : 86
  const bob = Math.sin(time * (e.boss ? 5 : 8) + e.id) * (e.boss ? 3 : 2.2)
  shadow(ctx, e.x, e.y, e.boss ? 34 : 18, e.boss ? 12 : 7)
  if (e.boss) auraRing(ctx, e.x, e.y, beast ? 54 : 42, e.aura ?? '#ffb347', time)
  if (beast && e.aura) auraRing(ctx, e.x, e.y, 70, e.aura, time + 1.2)
  const flip = shouldFlip(enemyFacesLeft(e), e.faceRight)
  drawSprite(ctx, image, e.x, e.y + bob, h, flip, 0, e.hitFlash > 0)
  hpBar(ctx, e.x, e.y - h - 8, e.boss ? 72 : 40, e.hp / e.maxHp, e.boss)
  nameplate(ctx, e.x, e.y - h - 14, `${e.name} Lv.${e.level}`, e.boss ? '#ffd27a' : '#f0e2c4')
}

function drawNpc(ctx: CanvasRenderingContext2D, npc: NpcActor, g: GameEngine): void {
  const image = img(HERO_ART[npc.sect]!)
  shadow(ctx, npc.x, npc.y, 16, 7)
  auraRing(ctx, npc.x, npc.y, 22, '#f0d9a0', g.time)
  drawSprite(ctx, image, npc.x, npc.y, 108, shouldFlip(false, npc.faceRight))
  nameplate(ctx, npc.x, npc.y - 122, npc.name, '#ffe7a8', npc.title)
  const mark = npcMark(g.save, npc)
  if (mark) {
    ctx.save()
    ctx.font = '900 28px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffd24a'
    ctx.shadowColor = '#ffb347'
    ctx.shadowBlur = 12
    ctx.fillText(`「${mark}」`, npc.x, npc.y - 148 + Math.sin(g.time * 4) * 3)
    ctx.restore()
  }
}

function drawJianghu(ctx: CanvasRenderingContext2D, p: JianghuActor, time: number): void {
  const mounted = p.mounted
  const bob = Math.sin(time * 10 + p.id) * 3
  shadow(ctx, p.x, p.y, mounted ? 26 : 16, mounted ? 10 : 7)
  if (mounted) {
    const mart = img(mountArt(p.mountTier))
    drawSprite(ctx, mart, p.x, p.y + 10 + bob * 0.4, 128, shouldFlip(mountFacesLeft(p.mountTier), p.faceRight))
    const hero = img(HERO_ART[p.sect]!)
    drawSprite(ctx, hero, p.x + (p.faceRight ? 4 : -4), p.y - 70 + bob, 60, shouldFlip(false, p.faceRight))
  } else {
    drawSprite(ctx, img(HERO_ART[p.sect]!), p.x, p.y + bob, 104, shouldFlip(false, p.faceRight))
  }
  nameplate(ctx, p.x, p.y - (mounted ? 148 : 118), p.name, '#9ad0ff', p.title)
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
  const stride = g.moving ? Math.sin(g.time * (mounted ? 10 : 12)) : Math.sin(g.time * 2.2) * 0.35
  const bob = stride * (mounted ? 4.5 : 3.2)
  const lunge = g.attackAnim > 0 ? (g.attackAnim / 0.28) * 10 : 0
  const rot = g.attackAnim > 0 ? (faceRight ? 0.12 : -0.12) * (g.attackAnim / 0.22) : 0
  const dir = faceRight ? 1 : -1
  const hx = x + dir * lunge

  shadow(ctx, x, y, mounted ? 28 : 16, mounted ? 10 : 7)
  if (!ghost) auraRing(ctx, x, y, mounted ? 36 : 24, sect.color, g.time)
  if (!ghost && g.combo >= 200) {
    auraRing(ctx, x, y, 48, '#ffb347', g.time)
    auraRing(ctx, x, y, 62, '#ff5a3a', g.time + 0.8)
  }

  if (mounted) {
    const mart = img(mountArt(g.save.mountTier))
    const mh = g.save.mountTier >= 4 ? 132 : g.save.mountTier >= 3 ? 138 : 146
    const mflip = shouldFlip(mountFacesLeft(g.save.mountTier), faceRight)
    drawSprite(ctx, mart, hx, yy + 10 + bob * 0.4, mh, mflip, 0, g.hitFlash > 0 && !ghost)
    const hero = img(HERO_ART[g.save.sect]!)
    const hh = 64
    const saddle = g.save.mountTier >= 4 ? 62 : g.save.mountTier >= 3 ? 68 : 78
    drawSprite(ctx, hero, hx + dir * 4, yy - saddle + bob, hh, shouldFlip(false, faceRight), rot, g.hitFlash > 0)
  } else {
    const hero = img(HERO_ART[g.save.sect]!)
    drawSprite(ctx, hero, hx, yy + bob, 112, shouldFlip(false, faceRight), rot, g.hitFlash > 0 && !ghost, ghost ? 0.85 : 1)
  }

  if (ghost && ghostColor) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.35
    ctx.fillStyle = ghostColor
    ctx.beginPath()
    ctx.ellipse(hx, yy - 30, 18, 28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  if (!ghost) {
    const top = mounted ? yy - 148 : yy - 118
    nameplate(ctx, x, top, g.save.name, sect.accent, titleBadge(g.save))
    ctx.fillStyle = '#d8c49a'
    ctx.font = '600 10px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(
      `${REALM_NAMES[g.save.realm]} · ${g.save.mountUnlocked ? MOUNTS[g.save.mountTier]!.name : '步行'}`,
      x,
      top + 14,
    )
    if (g.meditating) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const pulse = 0.55 + Math.sin(g.time * 3.4) * 0.18
      ctx.strokeStyle = `rgba(255, 214, 110, ${0.85 * pulse})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.ellipse(x, y + 2, 46, 18, 0, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(x, y + 2, 30, 12, g.time * 1.4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = `rgba(255, 220, 120, ${0.16 * pulse})`
      ctx.beginPath()
      ctx.ellipse(x, y + 2, 46, 18, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 244, 200, 0.7)'
      ctx.beginPath()
      ctx.arc(x, y - 8, 16, 0, Math.PI)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, y - 8, 16, Math.PI, Math.PI * 2)
      ctx.stroke()
      const dome = img('vfx/vfx_shield_dome.webp')
      ctx.globalAlpha = 0.42
      ctx.drawImage(dome, x - 70, yy - 110, 140, 140)
      ctx.restore()
    }
    if (g.iframe > 0) {
      ctx.strokeStyle = 'rgba(180, 240, 255, 0.7)'
      ctx.beginPath()
      ctx.ellipse(x, yy - 20, 28, 36, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}
