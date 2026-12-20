import { img, type AssetPath } from './assets'
import { CART_COLORS, CART_NAMES, MAPS, MOUNTS, REALM_NAMES, SECTS } from './data'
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

const PROP_ART: Record<WorldProp['kind'], AssetPath> = {
  pillar: 'props/prop_pillar.webp',
  tree: 'props/prop_tree.webp',
  lantern: 'props/prop_lantern.webp',
  pavilion: 'v3/prop_pavilion_occlusion.webp',
  archway: 'v3/prop_archway_occlusion.webp',
}

const HERO_H = 88
const MOUNT_H = 124
const NPC_H = 86
const MOB_H = 74
const BOSS_H = 176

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
  shear = 0,
): void {
  const scale = height / image.height
  const w = image.width * scale
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  if (shear) ctx.transform(1, 0, flip ? -shear : shear, 1, 0, 0)
  if (rot) ctx.rotate(flip ? -rot : rot)
  ctx.globalAlpha *= alpha
  ctx.shadowColor = 'rgba(255, 214, 140, 0.42)'
  ctx.shadowBlur = 7
  if (flash) ctx.filter = 'brightness(2.8) saturate(0.12)'
  ctx.drawImage(image, -w / 2, -height, w, height)
  ctx.filter = 'none'
  ctx.restore()
}

function shadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, lift = 0): void {
  const k = clamp(1 - lift / 90, 0.35, 1)
  ctx.fillStyle = `rgba(18, 12, 8, ${0.46 * k})`
  ctx.beginPath()
  ctx.ellipse(x, y + 3, rx * k, ry * k, 0, 0, Math.PI * 2)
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

function hpBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, ratio: number, boss: boolean, friendly = false): void {
  ctx.fillStyle = 'rgba(0,0,0,0.55)'
  ctx.fillRect(x - w / 2, y, w, boss ? 5 : 3)
  ctx.fillStyle = boss ? '#ffb347' : friendly ? '#5dce78' : '#e85d4c'
  ctx.fillRect(x - w / 2, y, w * clamp(ratio, 0, 1), boss ? 5 : 3)
}

function backdropArt(g: GameEngine): AssetPath {
  if (g.dungeon) return 'v3/map_dungeon_arena.webp'
  return MAPS[g.viewMapId()].art
}

function drawBackdrop(g: GameEngine): void {
  const ctx = g.ctx
  const image = img(backdropArt(g))
  const ww = g.worldW()
  const wh = g.worldH()
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, ww, wh)
  const map = g.viewMapId()
  if (g.dungeon?.id === 'combo') {
    ctx.fillStyle = 'rgba(255, 168, 64, 0.08)'
    ctx.fillRect(0, 0, ww, wh)
  } else if (g.dungeon?.id === 'maze') {
    ctx.fillStyle = 'rgba(90, 210, 170, 0.1)'
    ctx.fillRect(0, 0, ww, wh)
  } else if (g.dungeon?.id === 'beasts') {
    ctx.fillStyle = 'rgba(255, 120, 48, 0.08)'
    ctx.fillRect(0, 0, ww, wh)
  } else if (map === 'frost') {
    ctx.fillStyle = 'rgba(150, 220, 255, 0.16)'
    ctx.fillRect(0, 0, ww, wh)
  } else if (map === 'altar') {
    ctx.fillStyle = 'rgba(255, 186, 72, 0.1)'
    ctx.fillRect(0, 0, ww, wh)
  } else {
    ctx.fillStyle = 'rgba(255, 236, 196, 0.05)'
    ctx.fillRect(0, 0, ww, wh)
  }
}

export function drawWorld(g: GameEngine): void {
  const ctx = g.ctx
  ctx.save()
  const shakeX = g.shake ? (Math.random() * 2 - 1) * g.shake : 0
  const shakeY = g.shake ? (Math.random() * 2 - 1) * g.shake : 0
  ctx.translate(-g.camX + shakeX, -g.camY + shakeY)

  drawBackdrop(g)
  drawZones(ctx, g)
  drawAmbient(g)
  drawBraziers(g)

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

  for (const d of g.loot) drawLoot(ctx, d, g.time)
  for (const p of g.portals) drawPortal(ctx, p.x, p.y, p.label, g.time)
  if (g.escort) drawCart(ctx, g)

  type DrawItem = { y: number; draw: () => void }
  const list: DrawItem[] = []
  for (const prop of g.props) {
    list.push({ y: prop.y, draw: () => drawProp(ctx, prop, g.time) })
  }
  for (const e of g.enemies) {
    if (!e.alive && !(e.dying && e.dying > 0)) continue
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
        ctx.globalAlpha = Math.min(0.55, a.life * 2.2)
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
    ctx.globalAlpha = clamp(trail.life * 2.4, 0, 0.9)
    ctx.fillStyle = trail.color
    ctx.beginPath()
    ctx.ellipse(trail.x, trail.y, trail.size * 0.55, trail.size * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  for (const fx of g.skillFx) drawSkillFx(ctx, fx)

  for (const p of g.projectiles) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = p.color
    if (p.bow) {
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
    ctx.font = '900 36px "Noto Serif TC", serif'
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
    ctx.strokeText(label, g.px, g.py - 128)
    ctx.fillText(label, g.px, g.py - 128)
    ctx.restore()
  }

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

function drawZones(ctx: CanvasRenderingContext2D, g: GameEngine): void {
  if (g.dungeon) return
  const layout = layoutOf(g.viewMapId())
  for (const z of layout.zones) {
    ctx.save()
    ctx.font = '700 13px "Noto Serif TC", serif'
    ctx.fillStyle = 'rgba(70, 42, 16, 0.72)'
    ctx.textAlign = 'center'
    ctx.fillText(z.name, z.x, z.y - z.radius * 0.42 - 8)
    ctx.restore()
  }
}

function drawBraziers(g: GameEngine): void {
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
    const grd = ctx.createRadialGradient(x, y, 4, x, y, 56)
    grd.addColorStop(0, colors[i]!)
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = pulse
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(x, y, 56, 0, Math.PI * 2)
    ctx.fill()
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
    const grd = ctx.createRadialGradient(prop.x, prop.y - h * 0.62, 4, prop.x, prop.y - h * 0.62, 36)
    grd.addColorStop(0, `rgba(255, 196, 90, ${0.45 * glow})`)
    grd.addColorStop(1, 'rgba(255, 140, 40, 0)')
    ctx.fillStyle = grd
    ctx.beginPath()
    ctx.arc(prop.x, prop.y - h * 0.62, 36, 0, Math.PI * 2)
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

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  const image = img(enemyArt(e))
  const beast = !!e.beast
  const dying = e.dying ?? 0
  const h = e.boss ? (beast ? 184 : BOSS_H) : e.elite ? 82 : MOB_H
  const bob = e.alive ? Math.sin(time * (e.boss ? 5 : 8) + e.id) * (e.boss ? 2.4 : 1.8) : 0
  const collapse = dying > 0 ? (1 - dying / 0.45) * 18 : 0
  const lunge = (e.attackAnim ?? 0) > 0 ? ((e.attackAnim ?? 0) / 0.28) * 10 : 0
  const dir = e.faceRight ? 1 : -1
  shadow(ctx, e.x, e.y, e.boss ? 32 : 16, e.boss ? 11 : 6)
  if (e.boss && e.alive) auraRing(ctx, e.x, e.y, beast ? 50 : 40, e.aura ?? '#ffb347', time)
  const flip = shouldFlip(enemyFacesLeft(e), e.faceRight)
  drawSprite(
    ctx,
    image,
    e.x + dir * lunge,
    e.y + bob + collapse,
    h * (dying > 0 ? 0.82 : 1),
    flip,
    dying > 0 ? 0.55 : 0,
    e.hitFlash > 0,
    dying > 0 ? dying / 0.45 : 1,
    e.lean ?? 0,
  )
  if (e.alive) {
    hpBar(ctx, e.x, e.y - h - 8, e.boss ? 68 : 36, e.hp / e.maxHp, e.boss)
    nameplate(ctx, e.x, e.y - h - 14, `${e.name} Lv.${e.level}`, e.boss ? '#ffd27a' : '#f0e2c4')
  }
}

function drawNpc(ctx: CanvasRenderingContext2D, npc: NpcActor, g: GameEngine): void {
  const image = img(HERO_ART[npc.sect]!)
  shadow(ctx, npc.x, npc.y, 15, 6)
  drawSprite(ctx, image, npc.x, npc.y, NPC_H, shouldFlip(false, npc.faceRight))
  nameplate(ctx, npc.x, npc.y - NPC_H - 10, npc.name, '#ffe7a8', npc.title)
  const mark = npcMark(g.save, npc)
  if (mark) {
    ctx.save()
    ctx.font = '900 26px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffd24a'
    ctx.shadowColor = '#ffb347'
    ctx.shadowBlur = 12
    ctx.fillText(`「${mark}」`, npc.x, npc.y - NPC_H - 34 + Math.sin(g.time * 4) * 3)
    ctx.restore()
  }
}

function drawJianghu(ctx: CanvasRenderingContext2D, p: JianghuActor, time: number): void {
  const mounted = p.mounted
  const bob = Math.sin(time * 11 + p.id) * (mounted ? 4.4 : 2.6)
  const lean = p.faceRight ? 0.08 : -0.08
  shadow(ctx, p.x, p.y, mounted ? 24 : 15, mounted ? 9 : 6)
  if (mounted) {
    auraRing(ctx, p.x, p.y, 28, '#f0d9a0', time)
    const mart = img(mountArt(p.mountTier))
    drawSprite(ctx, mart, p.x, p.y + 8 + bob * 0.4, MOUNT_H, shouldFlip(mountFacesLeft(p.mountTier), p.faceRight), bob * 0.012, false, 1, lean)
    const hero = img(HERO_ART[p.sect]!)
    drawSprite(ctx, hero, p.x + (p.faceRight ? 3 : -3), p.y - 58 + bob, 58, shouldFlip(false, p.faceRight), 0, false, 1, lean * 0.6)
  } else {
    drawSprite(ctx, img(HERO_ART[p.sect]!), p.x, p.y + bob, HERO_H, shouldFlip(false, p.faceRight), 0, false, 1, lean)
  }
  nameplate(ctx, p.x, p.y - (mounted ? 132 : 102), p.title.replace(/[【】]/g, ''), '#ffe08a')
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
  const stride = g.moving ? Math.sin(g.time * (mounted ? 12 : 13)) : Math.sin(g.time * 2.2) * 0.35
  const bob = stride * (mounted ? 5.2 : 2.8)
  const pitch = mounted && g.moving ? Math.sin(g.time * 12) * 0.08 : 0
  const lunge = g.attackAnim > 0 ? (g.attackAnim / 0.34) * 16 : 0
  const rot = g.attackAnim > 0 ? (faceRight ? 0.18 : -0.18) * (g.attackAnim / 0.28) : pitch
  const dir = faceRight ? 1 : -1
  const hx = x + dir * lunge
  const hover = !ghost && g.meditating ? 12 + Math.sin(g.time * 2.6) * 2 : 0
  const lean = (g.moving ? 0.12 : 0.03) * dir + (g.attackAnim > 0 ? 0.1 * dir : 0)

  shadow(ctx, x, y, mounted ? 26 : 15, mounted ? 9 : 6, z + hover)
  if (!ghost && (g.moving || g.attackAnim > 0)) {
    ctx.save()
    ctx.globalAlpha = 0.55
    ctx.strokeStyle = sect.color
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(hx - dir * 8, yy - 46 - hover)
    ctx.quadraticCurveTo(hx - dir * 28, yy - 30 + Math.sin(g.time * 8) * 6, hx - dir * 46, yy - 18 + Math.cos(g.time * 7) * 5)
    ctx.stroke()
    ctx.strokeStyle = '#ffe7a8'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(hx - dir * 6, yy - 40 - hover)
    ctx.quadraticCurveTo(hx - dir * 24, yy - 26, hx - dir * 40, yy - 14)
    ctx.stroke()
    ctx.restore()
  }
  if (!ghost && mounted) {
    auraRing(ctx, x, y, 32 + Math.sin(g.time * 8) * 2, g.save.mountTier >= 2 ? '#7dcea0' : '#f0d9a0', g.time)
    auraRing(ctx, x, y, 22, '#ffe08a', g.time + 0.6)
  }
  if (!ghost && g.combo >= 200) auraRing(ctx, x, y, 44, '#ffb347', g.time)

  if (mounted) {
    const mart = img(mountArt(g.save.mountTier))
    const mflip = shouldFlip(mountFacesLeft(g.save.mountTier), faceRight)
    drawSprite(ctx, mart, hx, yy + 8 + bob * 0.45, MOUNT_H, mflip, pitch, g.hitFlash > 0 && !ghost, 1, lean)
    const hero = img(HERO_ART[g.save.sect]!)
    drawSprite(ctx, hero, hx + dir * 3, yy - 56 + bob - hover, 58, shouldFlip(false, faceRight), rot, g.hitFlash > 0, 1, lean * 0.7)
  } else {
    const hero = img(HERO_ART[g.save.sect]!)
    drawSprite(ctx, hero, hx, yy + bob - hover, HERO_H, shouldFlip(false, faceRight), rot, g.hitFlash > 0 && !ghost, ghost ? 0.8 : 1, lean)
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
    const top = mounted ? yy - 128 : yy - 102 - hover
    nameplate(ctx, x, top, g.save.name, sect.accent, titleBadge(g.save))
    ctx.fillStyle = '#5a3a16'
    ctx.font = '600 10px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(
      `${REALM_NAMES[g.save.realm]} · ${g.save.mountUnlocked ? MOUNTS[g.save.mountTier]!.name : '步行'}`,
      x,
      top + 14,
    )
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