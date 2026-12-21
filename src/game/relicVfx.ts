import type { ArtifactId, HiddenId, HiddenVisualId } from './types'
import { clamp } from './formulas'
import { HIDDEN_VISUAL } from './relics'
import { assetsReady, img, type AssetPath } from './assets'
import relicManifest from './relic_vfx_manifest.json'

function hiddenVisual(id: HiddenId | HiddenVisualId | string | undefined): HiddenVisualId {
  if (!id) return 'jinshe'
  if (id in HIDDEN_VISUAL) return HIDDEN_VISUAL[id as HiddenId]
  if (id === 'lihua' || id === 'kongque' || id === 'xiaoli' || id === 'bingpo' || id === 'jinshe') return id
  return 'jinshe'
}

export interface RelicFx {
  family: 'artifact' | 'hidden' | 'volley'
  id: string
  x: number
  y: number
  tx: number
  ty: number
  facing: number
  life: number
  max: number
  size: number
  seed: number
}

interface RelicSheetDef {
  id: string
  kind: 'aura' | 'proc' | 'volley'
  file: string
  frameW: number
  frameH: number
  cols: number
  rows: number
  frames: number
  fps: number
  loop: boolean
  anchorX: number
  anchorY: number
}

const RELIC_SHEETS = (relicManifest.sheets ?? []) as RelicSheetDef[]
const AURA_SCALE = 0.98
const PROC_SCALE = 1.06
const VOLLEY_SCALE = 1.22

function sheetDef(kind: RelicSheetDef['kind'], id: string): RelicSheetDef | undefined {
  return RELIC_SHEETS.find((s) => s.kind === kind && s.id === id)
}

function sheetPath(file: string): AssetPath {
  return `vfx/relics/${file}` as AssetPath
}

function sheetImage(def: RelicSheetDef | undefined): HTMLImageElement | null {
  if (!def || !assetsReady()) return null
  try {
    const image = img(sheetPath(def.file))
    if (!image.complete || image.naturalWidth <= 0) return null
    return image
  } catch {
    return null
  }
}

export function relicSheetReady(kind: RelicSheetDef['kind'], id: string): boolean {
  return sheetImage(sheetDef(kind, id)) !== null
}

function drawSheetFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  def: RelicSheetDef,
  frame: number,
  x: number,
  y: number,
  scale: number,
  rot = 0,
): void {
  const i = clamp(frame, 0, def.frames - 1)
  const col = i % def.cols
  const row = Math.floor(i / def.cols)
  ctx.save()
  ctx.translate(x, y)
  if (rot) ctx.rotate(rot)
  ctx.scale(scale, scale)
  ctx.globalCompositeOperation = 'lighter'
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(
    image,
    col * def.frameW,
    row * def.frameH,
    def.frameW,
    def.frameH,
    -def.anchorX,
    -def.anchorY,
    def.frameW,
    def.frameH,
  )
  ctx.restore()
}

export function drawArtifactAuraSheet(
  ctx: CanvasRenderingContext2D,
  id: ArtifactId,
  x: number,
  y: number,
  time: number,
): boolean {
  const def = sheetDef('aura', id)
  const image = sheetImage(def)
  if (!def || !image) return false
  const frame = Math.floor(time * def.fps) % def.frames
  drawSheetFrame(ctx, image, def, frame, x, y, AURA_SCALE)
  return true
}

export function drawArtifactProcSheet(ctx: CanvasRenderingContext2D, fx: RelicFx): boolean {
  const def = sheetDef('proc', fx.id)
  const image = sheetImage(def)
  if (!def || !image) return false
  const ageT = Math.max(0, fx.max - fx.life)
  const frame = Math.min(def.frames - 1, Math.floor(ageT * def.fps))
  drawSheetFrame(ctx, image, def, frame, fx.x, fx.y, PROC_SCALE)
  const impact = ageT > 0.22 && ageT < 0.42
  if (impact) {
    const p = 1 - Math.abs(ageT - 0.32) / 0.1
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp(p, 0, 1) * 0.42
    const g = ctx.createRadialGradient(fx.x, fx.y - 8, 0, fx.x, fx.y - 8, 28)
    g.addColorStop(0, 'rgba(255, 248, 220, 0.7)')
    g.addColorStop(0.5, 'rgba(255, 196, 80, 0.28)')
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(fx.x, fx.y - 8, 28, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  return true
}

export function drawHiddenVolleySheet(ctx: CanvasRenderingContext2D, fx: RelicFx): boolean {
  const def = sheetDef('volley', hiddenVisual(fx.id))
  const image = sheetImage(def)
  if (!def || !image) return false
  const ageT = Math.max(0, fx.max - fx.life)
  const frame = Math.min(def.frames - 1, Math.floor(ageT * def.fps))
  const angle = Number.isFinite(fx.facing) ? fx.facing : 0
  drawSheetFrame(ctx, image, def, frame, fx.x, fx.y, VOLLEY_SCALE, angle)
  return true
}

export function volleyDuration(id: string): number {
  const def = sheetDef('volley', hiddenVisual(id))
  if (!def) return 0.8
  return def.frames / def.fps
}

export function procDuration(id: string): number {
  const def = sheetDef('proc', id)
  if (!def) return 0.8
  return def.frames / def.fps
}

function fade(fx: RelicFx): number {
  return clamp(fx.life / fx.max, 0, 1)
}

function age(fx: RelicFx): number {
  return 1 - fade(fx)
}

function glowOrb(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.globalAlpha = a
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

function swordPhantom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  len: number,
  gold: string,
  edge: string,
  alpha: number,
): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.globalAlpha = alpha
  const grd = ctx.createLinearGradient(0, -len, 0, len * 0.18)
  grd.addColorStop(0, 'rgba(255,255,240,0)')
  grd.addColorStop(0.18, edge)
  grd.addColorStop(0.55, gold)
  grd.addColorStop(1, 'rgba(180, 110, 24, 0.15)')
  ctx.fillStyle = grd
  ctx.beginPath()
  ctx.moveTo(0, -len)
  ctx.lineTo(3.4, -len * 0.18)
  ctx.lineTo(1.6, len * 0.16)
  ctx.lineTo(-1.6, len * 0.16)
  ctx.lineTo(-3.4, -len * 0.18)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#fff6d0'
  ctx.fillRect(-4.6, len * 0.12, 9.2, 2.2)
  ctx.fillStyle = gold
  ctx.fillRect(-1.3, len * 0.16, 2.6, 7)
  ctx.restore()
}

function drawXuanyuanPassive(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 3; i++) {
    const ang = t * 1.35 + (i * Math.PI * 2) / 3
    const ox = x + Math.cos(ang) * 42
    const oy = y - 52 + Math.sin(ang) * 14
    swordPhantom(ctx, ox, oy, ang + Math.PI / 2, 36, '#f0c35a', '#fff4c8', 0.95)
    ctx.strokeStyle = 'rgba(255, 214, 110, 0.7)'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(ox, oy + 8)
    ctx.quadraticCurveTo(ox - Math.cos(ang) * 16, oy + 18, ox - Math.cos(ang) * 28, oy + 10)
    ctx.stroke()
  }
  glowOrb(ctx, x, y - 18, 34, 'rgba(255, 206, 90, 0.55)', 0.28 + Math.sin(t * 3.2) * 0.05)
  ctx.restore()
}

function drawPanguPassive(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(x, y - 8)
  ctx.rotate(t * 0.55)
  for (let i = 0; i < 4; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 2)
    ctx.globalAlpha = 0.55
    ctx.fillStyle = '#f0c35a'
    ctx.beginPath()
    ctx.moveTo(0, -30)
    ctx.lineTo(8, -22)
    ctx.lineTo(6, -14)
    ctx.lineTo(-6, -14)
    ctx.lineTo(-8, -22)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#ffe7a8'
    ctx.lineWidth = 1.1
    ctx.stroke()
    ctx.restore()
  }
  ctx.rotate(-t * 1.1)
  ctx.strokeStyle = 'rgba(255, 186, 64, 0.7)'
  ctx.lineWidth = 1.6
  ctx.strokeRect(-11, -11, 22, 22)
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  glowOrb(ctx, x, y - 10, 26, 'rgba(255, 176, 64, 0.5)', 0.2)
  ctx.restore()
}

function drawDonghuangPassive(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const bob = Math.sin(t * 2.1) * 2
  ctx.globalAlpha = 0.38 + Math.sin(t * 2.8) * 0.06
  ctx.fillStyle = 'rgba(212, 164, 64, 0.55)'
  ctx.beginPath()
  ctx.moveTo(x - 10, y - 62 + bob)
  ctx.quadraticCurveTo(x, y - 74 + bob, x + 10, y - 62 + bob)
  ctx.lineTo(x + 14, y - 38 + bob)
  ctx.quadraticCurveTo(x, y - 30 + bob, x - 14, y - 38 + bob)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#ffe08a'
  ctx.lineWidth = 1.4
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x, y - 36 + bob, 12, 4, 0, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.7 + i * 0.33) % 1
    ctx.globalAlpha = (1 - p) * 0.45
    ctx.strokeStyle = i % 2 ? '#f0c35a' : '#ffe7a8'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(x, y + 2, 16 + p * 28, 6 + p * 10, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawLianyaoPassive(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 7; i++) {
    const a = t * 1.8 + i * 0.9
    const r = 18 + (i % 3) * 6
    const px = x + Math.cos(a) * r
    const py = y - 28 + Math.sin(a * 1.3) * 10 - ((t * 16 + i * 5) % 18)
    ctx.globalAlpha = 0.4
    ctx.fillStyle = i % 2 ? '#c084fc' : '#f0c35a'
    ctx.beginPath()
    ctx.ellipse(px, py, 2.2, 4.4, a, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.ellipse(x, y - 22, 16, 22, t * 0.4, 0, Math.PI * 2)
  ctx.stroke()
  glowOrb(ctx, x, y - 24, 22, 'rgba(168, 85, 247, 0.55)', 0.24)
  ctx.restore()
}

function drawKunlunPassive(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(x, y - 6)
  ctx.rotate(t * 0.42)
  ctx.strokeStyle = 'rgba(168, 220, 210, 0.85)'
  ctx.lineWidth = 1.8
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 8
    const r = 28
    const px = Math.cos(a) * r
    const py = Math.sin(a) * r * 0.42
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.stroke()
  ctx.strokeStyle = 'rgba(232, 196, 110, 0.7)'
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.arc(0, 0, 12, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    ctx.fillStyle = i % 2 ? '#d8f6ff' : '#f0d48a'
    ctx.globalAlpha = 0.7
    ctx.fillRect(Math.cos(a) * 20 - 1.2, Math.sin(a) * 8.4 - 1.2, 2.4, 2.4)
  }
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 8; i++) {
    const p = t * 1.4 + i * 0.8
    ctx.globalAlpha = 0.35
    ctx.fillStyle = i % 2 ? '#9be7ff' : '#ffe7a8'
    ctx.beginPath()
    ctx.arc(x + Math.cos(p) * 22, y - 20 + Math.sin(p * 1.4) * 10, 1.5, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function drawArtifactPassive(
  ctx: CanvasRenderingContext2D,
  id: ArtifactId,
  x: number,
  y: number,
  time: number,
): void {
  if (drawArtifactAuraSheet(ctx, id, x, y, time)) return
  if (id === 'xuanyuan') drawXuanyuanPassive(ctx, x, y, time)
  else if (id === 'pangu') drawPanguPassive(ctx, x, y, time)
  else if (id === 'donghuang') drawDonghuangPassive(ctx, x, y, time)
  else if (id === 'lianyao') drawLianyaoPassive(ctx, x, y, time)
  else drawKunlunPassive(ctx, x, y, time)
}

function drawXuanyuanProc(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalAlpha = a
  const drop = Math.min(1, t * 1.35)
  const bladeY = fx.y - 150 + drop * 96
  ctx.save()
  ctx.translate(fx.x + 28, bladeY)
  ctx.shadowColor = '#ffd36a'
  ctx.shadowBlur = 18
  const metal = ctx.createLinearGradient(-16, -110, 16, 48)
  metal.addColorStop(0, '#fffce8')
  metal.addColorStop(0.28, '#ffe08a')
  metal.addColorStop(0.62, '#d4922a')
  metal.addColorStop(1, '#fff4c0')
  ctx.fillStyle = metal
  ctx.beginPath()
  ctx.moveTo(0, -118)
  ctx.lineTo(14, -22)
  ctx.lineTo(8, 34)
  ctx.lineTo(-8, 34)
  ctx.lineTo(-14, -22)
  ctx.closePath()
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.fillStyle = '#fffef6'
  ctx.fillRect(-2.2, -108, 4.4, 128)
  ctx.fillStyle = '#f6d27a'
  ctx.fillRect(-24, 32, 48, 7)
  ctx.fillStyle = '#7a4a12'
  ctx.fillRect(-4.5, 39, 9, 22)
  ctx.fillStyle = '#ffe7a8'
  ctx.beginPath()
  ctx.arc(0, 64, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = 'rgba(255, 226, 140, 0.85)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(fx.x - 10, fx.y + 2)
  ctx.lineTo(fx.x - 36 - t * 22, fx.y + 12)
  ctx.moveTo(fx.x + 8, fx.y + 2)
  ctx.lineTo(fx.x + 38 + t * 20, fx.y + 10)
  ctx.moveTo(fx.x, fx.y + 4)
  ctx.lineTo(fx.x + 6, fx.y + 20 + t * 10)
  ctx.stroke()
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + t
    ctx.fillStyle = i % 2 ? '#fff4c8' : '#ffb347'
    ctx.fillRect(fx.x + Math.cos(ang) * (12 + t * 30), fx.y + Math.sin(ang) * (6 + t * 12), 3, 3)
  }
  ctx.restore()
}

function drawPanguProc(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = a
  const drop = Math.min(1, t * 1.6)
  const sy = fx.y - 120 + drop * 108
  ctx.fillStyle = '#f0c35a'
  ctx.fillRect(fx.x - 16, sy - 16, 32, 32)
  ctx.strokeStyle = '#fff4c8'
  ctx.lineWidth = 2
  ctx.strokeRect(fx.x - 16, sy - 16, 32, 32)
  ctx.fillStyle = '#7a4a12'
  ctx.font = '700 13px "Noto Serif TC", serif'
  ctx.textAlign = 'center'
  ctx.fillText('印', fx.x, sy + 5)
  for (let i = 0; i < 3; i++) {
    const p = clamp(t * 1.4 - i * 0.12, 0, 1)
    ctx.globalAlpha = a * (1 - p)
    ctx.strokeStyle = i % 2 ? '#ffd36a' : '#ffe7a8'
    ctx.lineWidth = 3 - i * 0.6
    ctx.beginPath()
    ctx.ellipse(fx.x, fx.y + 4, 18 + p * fx.size * 0.42, 8 + p * fx.size * 0.16, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawDonghuangProc(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = a
  const drop = Math.min(1, t * 1.5)
  const by = fx.y - 150 + drop * 118
  ctx.fillStyle = 'rgba(196, 148, 52, 0.82)'
  ctx.beginPath()
  ctx.moveTo(fx.x - 18, by - 28)
  ctx.quadraticCurveTo(fx.x, by - 46, fx.x + 18, by - 28)
  ctx.lineTo(fx.x + 26, by + 8)
  ctx.quadraticCurveTo(fx.x, by + 22, fx.x - 26, by + 8)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#ffe7a8'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(fx.x, by + 10, 22, 7, 0, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 4; i++) {
    const p = clamp(t * 1.5 - i * 0.1, 0, 1)
    ctx.globalAlpha = a * (1 - p * 0.85)
    ctx.strokeStyle = i % 2 ? '#f0c35a' : '#fff1c2'
    ctx.lineWidth = 3.2 - i * 0.5
    ctx.beginPath()
    ctx.ellipse(fx.x, fx.y + 6, 16 + p * fx.size * 0.48, 7 + p * fx.size * 0.18, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()
}

function drawLianyaoProc(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(fx.x, fx.y - 10)
  ctx.rotate(t * 5)
  for (let i = 0; i < 6; i++) {
    const r = 12 + t * 34 + i * 3
    ctx.globalAlpha = a * (0.7 - i * 0.08)
    ctx.strokeStyle = i % 2 ? '#c084fc' : '#f0c35a'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.arc(0, 0, r, i * 0.4, i * 0.4 + 1.6)
    ctx.stroke()
  }
  glowOrb(ctx, 0, 0, 18 + t * 16, 'rgba(168, 85, 247, 0.7)', a * 0.55)
  ctx.restore()
}

function drawKunlunProc(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = a
  glowOrb(ctx, fx.x, fx.y - 18, 20 + t * 24, 'rgba(180, 236, 255, 0.8)', a * 0.5)
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + t * 1.4
    const r = 8 + t * 46
    ctx.save()
    ctx.translate(fx.x + Math.cos(ang) * r, fx.y - 16 + Math.sin(ang) * r * 0.55)
    ctx.rotate(ang + t)
    ctx.fillStyle = i % 3 === 0 ? '#e8fbff' : i % 3 === 1 ? '#7dd3fc' : '#f0d48a'
    ctx.beginPath()
    ctx.moveTo(0, -9)
    ctx.lineTo(4, 6)
    ctx.lineTo(-3, 5)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  ctx.strokeStyle = 'rgba(232, 248, 255, 0.9)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.ellipse(fx.x, fx.y + 2, 14 + t * 40, 6 + t * 14, 0, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}

export function drawHiddenPassiveHint(
  ctx: CanvasRenderingContext2D,
  id: HiddenId | HiddenVisualId,
  x: number,
  y: number,
  time: number,
  flash: number,
): void {
  if (flash <= 0) return
  const a = clamp(flash / 0.28, 0, 1)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = a
  const vis = hiddenVisual(id)
  if (vis === 'lihua') glowOrb(ctx, x, y - 42, 16, 'rgba(255,255,240,0.9)', a * 0.7)
  else if (vis === 'kongque') glowOrb(ctx, x, y - 40, 18, 'rgba(80, 220, 140, 0.85)', a * 0.7)
  else if (vis === 'xiaoli') glowOrb(ctx, x + 10, y - 36, 14, 'rgba(255, 80, 80, 0.85)', a * 0.7)
  else if (vis === 'bingpo') glowOrb(ctx, x, y - 40, 16, 'rgba(140, 220, 255, 0.9)', a * 0.7)
  else glowOrb(ctx, x, y - 38, 16, 'rgba(240, 196, 64, 0.9)', a * 0.7)
  ctx.restore()
  void time
}

export function drawRelicFx(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  if (fx.family === 'volley') {
    if (drawHiddenVolleySheet(ctx, fx)) return
    return
  }
  if (fx.family === 'artifact') {
    if (drawArtifactProcSheet(ctx, fx)) return
    if (fx.id === 'xuanyuan') drawXuanyuanProc(ctx, fx)
    else if (fx.id === 'pangu') drawPanguProc(ctx, fx)
    else if (fx.id === 'donghuang') drawDonghuangProc(ctx, fx)
    else if (fx.id === 'lianyao') drawLianyaoProc(ctx, fx)
    else drawKunlunProc(ctx, fx)
    return
  }
  drawHiddenImpact(ctx, fx)
}

function drawHiddenImpact(ctx: CanvasRenderingContext2D, fx: RelicFx): void {
  const t = age(fx)
  const a = fade(fx)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = a
  ctx.translate(fx.x, fx.y)
  const vis = hiddenVisual(fx.id)
  if (vis === 'lihua') {
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2
      ctx.strokeStyle = i % 2 ? '#fff8e8' : '#ffe7a8'
      ctx.lineWidth = 1.4
      ctx.beginPath()
      ctx.moveTo(Math.cos(ang) * 4, Math.sin(ang) * 3)
      ctx.lineTo(Math.cos(ang) * (10 + t * 16), Math.sin(ang) * (6 + t * 8))
      ctx.stroke()
    }
  } else if (vis === 'kongque') {
    for (let i = 0; i < 7; i++) {
      const ang = -0.9 + i * 0.3
      ctx.save()
      ctx.rotate(ang)
      ctx.fillStyle = i % 3 === 0 ? '#34d399' : i % 3 === 1 ? '#f0c35a' : '#c084fc'
      ctx.beginPath()
      ctx.ellipse(8 + t * 10, 0, 9, 3.2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  } else if (vis === 'xiaoli') {
    ctx.rotate(fx.facing)
    ctx.strokeStyle = '#fff1f1'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-18, 10)
    ctx.lineTo(22, -12)
    ctx.stroke()
    ctx.strokeStyle = '#ff5a6a'
    ctx.lineWidth = 1.4
    ctx.stroke()
  } else if (vis === 'bingpo') {
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + t
      ctx.fillStyle = '#d8f6ff'
      ctx.beginPath()
      ctx.moveTo(Math.cos(ang) * (6 + t * 14), Math.sin(ang) * (4 + t * 8) - 6)
      ctx.lineTo(Math.cos(ang) * (6 + t * 14) + 3, Math.sin(ang) * (4 + t * 8) + 5)
      ctx.lineTo(Math.cos(ang) * (6 + t * 14) - 3, Math.sin(ang) * (4 + t * 8) + 5)
      ctx.closePath()
      ctx.fill()
    }
  } else {
    ctx.strokeStyle = '#f0c35a'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.arc(0, 0, 8 + t * 16, 0.2, 2.4)
    ctx.stroke()
    ctx.fillStyle = '#ffe7a8'
    ctx.beginPath()
    ctx.arc(10 + t * 8, -4, 2.4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function drawHiddenProjectile(
  ctx: CanvasRenderingContext2D,
  id: HiddenId | HiddenVisualId | undefined,
  x: number,
  y: number,
  vx: number,
  vy: number,
  color: string,
  time: number,
): void {
  const ang = Math.atan2(vy, vx)
  const vis = hiddenVisual(id)
  ctx.save()
  ctx.translate(x, y - 16)
  ctx.rotate(ang)
  ctx.globalCompositeOperation = 'lighter'
  if (vis === 'lihua') {
    ctx.strokeStyle = 'rgba(255, 250, 230, 0.55)'
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(-34, 0)
    ctx.lineTo(10, 0)
    ctx.stroke()
    ctx.fillStyle = '#fffdf4'
    ctx.beginPath()
    ctx.moveTo(18, 0)
    ctx.lineTo(-4, -2.2)
    ctx.lineTo(-4, 2.2)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#ffe7a8'
    ctx.fillRect(-14, -1.1, 10, 2.2)
  } else if (vis === 'kongque') {
    ctx.fillStyle = '#34d399'
    ctx.beginPath()
    ctx.ellipse(0, 0, 11, 3.4, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#f0c35a'
    ctx.beginPath()
    ctx.ellipse(-2, 0, 6, 2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#c084fc'
    ctx.beginPath()
    ctx.arc(-8, 0, 1.8, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 236, 170, 0.55)'
    ctx.beginPath()
    ctx.moveTo(-16, 0)
    ctx.quadraticCurveTo(-8, 4, 2, 0)
    ctx.stroke()
  } else if (vis === 'xiaoli') {
    ctx.fillStyle = '#f4f0ea'
    ctx.beginPath()
    ctx.moveTo(16, 0)
    ctx.lineTo(-4, -4.2)
    ctx.lineTo(-1, 0)
    ctx.lineTo(-4, 4.2)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#c42828'
    ctx.fillRect(-12, -1.4, 10, 2.8)
    ctx.strokeStyle = 'rgba(255, 80, 80, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-14, 0)
    ctx.quadraticCurveTo(-22, 6, -30, 1)
    ctx.stroke()
  } else if (vis === 'bingpo') {
    ctx.rotate(time * 8)
    ctx.fillStyle = 'rgba(186, 236, 255, 0.9)'
    ctx.beginPath()
    ctx.moveTo(0, -8)
    ctx.lineTo(7, 0)
    ctx.lineTo(0, 8)
    ctx.lineTo(-7, 0)
    ctx.closePath()
    ctx.fill()
    ctx.strokeStyle = '#f4ffff'
    ctx.lineWidth = 1.2
    ctx.stroke()
    ctx.fillStyle = '#7dd3fc'
    ctx.fillRect(-1, -5, 2, 10)
  } else if (vis === 'jinshe') {
    ctx.strokeStyle = '#f0c35a'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(-18, Math.sin(time * 18) * 4)
    ctx.quadraticCurveTo(-8, -6, 2, 0)
    ctx.quadraticCurveTo(8, 5, 14, 0)
    ctx.stroke()
    ctx.fillStyle = '#ffe7a8'
    ctx.beginPath()
    ctx.moveTo(16, 0)
    ctx.lineTo(8, -3)
    ctx.lineTo(8, 3)
    ctx.closePath()
    ctx.fill()
  } else {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(16, 0)
    ctx.lineTo(-10, -4)
    ctx.lineTo(-6, 0)
    ctx.lineTo(-10, 4)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}

export function drawPeacockBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  facing: number,
  life: number,
): void {
  if (life <= 0) return
  const t = 1 - life / 0.42
  ctx.save()
  ctx.translate(x, y - 28)
  ctx.rotate(facing)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = clamp(life / 0.42, 0, 1)
  for (let i = 0; i < 9; i++) {
    const ang = -0.85 + (i / 8) * 1.7
    ctx.save()
    ctx.rotate(ang)
    ctx.fillStyle = i % 3 === 0 ? '#34d399' : i % 3 === 1 ? '#f0c35a' : '#a78bfa'
    ctx.beginPath()
    ctx.ellipse(16 + t * 18, 0, 14, 4.2, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#1f6b4a'
    ctx.beginPath()
    ctx.arc(24 + t * 18, 0, 1.8, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.restore()
}
