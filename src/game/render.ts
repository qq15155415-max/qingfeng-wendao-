import { img, type AssetPath } from './assets'
import { MAPS, MOUNTS, REALM_NAMES, SECTS, WORLD_H, WORLD_W } from './data'
import { clamp } from './formulas'
import { titleBadge } from './quests'
import type { GameEngine } from './engine'
import type { Enemy, LootDrop, SkillFx, WorldProp } from './types'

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
  if (e.sprite === 'boss') return 'enemies/boss_demon.webp'
  if (e.sprite === 'serpent') return 'enemies/mob_serpent.webp'
  if (e.sprite === 'golem') return 'enemies/mob_golem.webp'
  return 'enemies/mob_bandit.webp'
}

function enemyFacesLeft(e: Enemy): boolean {
  return e.sprite === 'bandit' || e.sprite === 'serpent' || e.sprite === 'golem'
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
  const map = MAPS[g.save.mapId]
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

  drawAmbient(g)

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
    ctx.strokeStyle = `rgba(255, 90, 70, ${0.55 + p * 0.4})`
    ctx.lineWidth = 3
    ctx.ellipse(t.x, t.y, t.radius, t.radius * 0.72, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }

  for (const d of g.loot) drawLoot(ctx, d, g.time)

  type DrawItem = { y: number; draw: () => void }
  const list: DrawItem[] = []
  for (const prop of g.props) {
    list.push({ y: prop.y, draw: () => drawProp(ctx, prop, g.time) })
  }
  for (const e of g.enemies) {
    if (!e.alive) continue
    list.push({ y: e.y, draw: () => drawEnemy(ctx, e, g.time) })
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
    ctx.arc(p.x, p.y - 18, p.radius * 0.55, 0, Math.PI * 2)
    ctx.fill()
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

function drawAmbient(g: GameEngine): void {
  const ctx = g.ctx
  for (const m of g.ambient) {
    ctx.save()
    ctx.translate(m.x, m.y)
    ctx.rotate(m.rot)
    ctx.globalAlpha = clamp(m.life / m.max, 0, 0.85)
    ctx.fillStyle = m.color
    if (g.save.mapId === 'bamboo') {
      ctx.beginPath()
      ctx.ellipse(0, 0, m.size * 1.8, m.size * 0.55, 0.4, 0, Math.PI * 2)
      ctx.fill()
    } else if (g.save.mapId === 'altar') {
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

function drawLoot(ctx: CanvasRenderingContext2D, d: LootDrop, time: number): void {
  const colors: Record<string, string> = {
    white: '#d9d3c5',
    green: '#6dcc7a',
    blue: '#5aa7ff',
    purple: '#c084fc',
    orange: '#ffd36a',
    red: '#ffb347',
  }
  const c = colors[d.rarity] ?? '#fff'
  const tall = d.rarity === 'orange' || d.rarity === 'red' ? 150 : d.rarity === 'purple' ? 128 : 108
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const beam = ctx.createLinearGradient(d.x, d.y - tall, d.x, d.y)
  beam.addColorStop(0, 'rgba(255,255,255,0)')
  beam.addColorStop(0.35, c)
  beam.addColorStop(1, 'rgba(255,255,255,0.15)')
  ctx.globalAlpha = 0.55 + Math.sin(time * 5 + d.x) * 0.12
  ctx.fillStyle = beam
  ctx.fillRect(d.x - 7, d.y - tall, 14, tall)
  ctx.restore()
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(d.x, d.y, 10, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff8e8'
  ctx.font = '600 11px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  const label =
    d.kind === 'item' && d.item
      ? d.item.name
      : d.kind === 'stone'
        ? '強化石'
        : d.kind === 'pill'
          ? '進階丹'
          : d.kind === 'potion'
            ? '金創藥'
            : '戰利品'
  ctx.fillText(label, d.x, d.y - 16)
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
  const h = e.boss ? 156 : 86
  const bob = Math.sin(time * (e.boss ? 5 : 8) + e.id) * (e.boss ? 3 : 2.2)
  shadow(ctx, e.x, e.y, e.boss ? 34 : 18, e.boss ? 12 : 7)
  if (e.boss) auraRing(ctx, e.x, e.y, 42, '#ffb347', time)
  const flip = shouldFlip(enemyFacesLeft(e), e.faceRight)
  drawSprite(ctx, image, e.x, e.y + bob, h, flip, 0, e.hitFlash > 0)
  hpBar(ctx, e.x, e.y - h - 8, e.boss ? 72 : 40, e.hp / e.maxHp, e.boss)
  nameplate(ctx, e.x, e.y - h - 14, e.name, e.boss ? '#ffd27a' : '#f0e2c4')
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
  const mounted = g.save.mounted && !ghost
  const yy = y - z
  const stride = g.moving ? Math.sin(g.time * (mounted ? 10 : 12)) : Math.sin(g.time * 2.2) * 0.35
  const bob = stride * (mounted ? 4.5 : 3.2)
  const lunge = g.attackAnim > 0 ? (g.attackAnim / 0.28) * 10 : 0
  const rot = g.attackAnim > 0 ? (faceRight ? 0.12 : -0.12) * (g.attackAnim / 0.22) : 0
  const dir = faceRight ? 1 : -1
  const hx = x + dir * lunge

  shadow(ctx, x, y, mounted ? 28 : 16, mounted ? 10 : 7)
  if (!ghost) auraRing(ctx, x, y, mounted ? 36 : 24, sect.color, g.time)

  if (mounted) {
    const mart = img(mountArt(g.save.mountTier))
    const mh = g.save.mountTier >= 4 ? 132 : g.save.mountTier >= 3 ? 138 : 146
    const mflip = shouldFlip(mountFacesLeft(g.save.mountTier), faceRight)
    drawSprite(ctx, mart, hx, yy + 10 + bob * 0.4, mh, mflip, 0, g.hitFlash > 0 && !ghost)
    const hero = img(HERO_ART[g.save.sect]!)
    const hh = 64
    const saddle = g.save.mountTier >= 4 ? 62 : g.save.mountTier >= 3 ? 68 : 78
    drawSprite(
      ctx,
      hero,
      hx + dir * 4,
      yy - saddle + bob,
      hh,
      shouldFlip(false, faceRight),
      rot,
      g.hitFlash > 0,
    )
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
    ctx.fillText(`${REALM_NAMES[g.save.realm]} · ${MOUNTS[g.save.mountTier]!.name}`, x, top + 14)
    if (g.meditating) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      const dome = img('vfx/vfx_shield_dome.webp')
      ctx.globalAlpha = 0.55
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
