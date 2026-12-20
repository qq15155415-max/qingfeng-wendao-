import { rarityIndex } from './formulas'
import type { Item, PersistState, RarityId, SlotId } from './types'

export type SpriteSource = HTMLImageElement | HTMLCanvasElement

export interface ArmorLook {
  robe: [number, number, number] | null
  sash: string
  sashEdge: string
  trim: string
  goldEdge: boolean
}

export interface WeaponLook {
  core: string
  glow: string
  spark: string
  width: number
}

const ARMOR_LOOK: Record<RarityId, ArmorLook> = {
  white: { robe: [186, 214, 206], sash: '#d8f3e4', sashEdge: 'rgba(255,244,214,0.55)', trim: 'rgba(216,243,228,0.0)', goldEdge: false },
  green: { robe: [42, 138, 92], sash: '#3dba78', sashEdge: 'rgba(186, 236, 206, 0.7)', trim: 'rgba(90, 196, 130, 0.55)', goldEdge: false },
  blue: { robe: [46, 86, 156], sash: '#4d78d4', sashEdge: 'rgba(176, 206, 255, 0.72)', trim: 'rgba(90, 140, 220, 0.6)', goldEdge: false },
  purple: { robe: [108, 72, 156], sash: '#b07ae0', sashEdge: 'rgba(255, 220, 140, 0.88)', trim: 'rgba(232, 196, 96, 0.7)', goldEdge: true },
  orange: { robe: [156, 48, 42], sash: '#e24b4b', sashEdge: 'rgba(255, 214, 120, 0.92)', trim: 'rgba(255, 196, 84, 0.78)', goldEdge: true },
  red: { robe: [148, 32, 36], sash: '#f05a3c', sashEdge: 'rgba(255, 220, 130, 0.95)', trim: 'rgba(255, 204, 92, 0.82)', goldEdge: true },
}

const RIM_LOOK: Record<RarityId, [number, number, number]> = {
  white: [214, 232, 226],
  green: [196, 168, 92],
  blue: [168, 196, 220],
  purple: [206, 196, 220],
  orange: [232, 196, 96],
  red: [236, 188, 84],
}

const WEAPON_LOOK: Record<RarityId, WeaponLook> = {
  white: { core: 'rgba(226, 232, 236, 0.55)', glow: 'rgba(190, 200, 210, 0.28)', spark: '#e8eef2', width: 1.4 },
  green: { core: 'rgba(126, 236, 196, 0.78)', glow: 'rgba(64, 196, 160, 0.42)', spark: '#9ff0d0', width: 1.8 },
  blue: { core: 'rgba(150, 214, 255, 0.86)', glow: 'rgba(70, 150, 255, 0.5)', spark: '#c8ecff', width: 2.2 },
  purple: { core: 'rgba(214, 156, 255, 0.9)', glow: 'rgba(156, 84, 255, 0.55)', spark: '#efd0ff', width: 2.6 },
  orange: { core: 'rgba(255, 214, 110, 0.95)', glow: 'rgba(255, 92, 48, 0.62)', spark: '#ffe7a0', width: 3.1 },
  red: { core: 'rgba(255, 196, 92, 0.98)', glow: 'rgba(255, 64, 36, 0.7)', spark: '#fff1c2', width: 3.4 },
}

const tintCache = new Map<string, HTMLCanvasElement>()

export function armorLook(rarity: RarityId | null | undefined): ArmorLook {
  return ARMOR_LOOK[rarity ?? 'white']
}

export function weaponLook(rarity: RarityId | null | undefined): WeaponLook {
  return WEAPON_LOOK[rarity ?? 'white']
}

export function equipped(save: PersistState, slot: SlotId): Item | null {
  return save.equipment[slot]
}

export function armorRarity(save: PersistState): RarityId {
  return save.equipment.armor?.rarity ?? 'white'
}

export function weaponRarity(save: PersistState): RarityId {
  return save.equipment.weapon?.rarity ?? 'white'
}

export function weaponEnhance(save: PersistState): number {
  return save.equipment.weapon?.enhance ?? 0
}

export function accessoryRank(save: PersistState): number {
  let rank = 0
  for (const slot of ['helm', 'bracer', 'jade'] as const) {
    const item = save.equipment[slot]
    if (item) rank = Math.max(rank, rarityIndex(item.rarity))
  }
  return rank
}

export function bootsRank(save: PersistState): number {
  const item = save.equipment.boots
  return item ? rarityIndex(item.rarity) : 0
}

export function dustColors(save: PersistState): [string, string] {
  const rank = bootsRank(save)
  if (rank >= 4) return ['rgba(255, 226, 150, 0.9)', 'rgba(255, 206, 120, 0.74)']
  if (rank >= 2) return ['rgba(186, 236, 206, 0.88)', 'rgba(150, 214, 184, 0.7)']
  return ['rgba(255, 244, 220, 0.9)', 'rgba(236, 220, 188, 0.76)']
}

function isSkin(r: number, g: number, b: number): boolean {
  return r > 148 && r > g + 12 && g > b - 4 && r - b > 22
}

function isRobe(r: number, g: number, b: number): boolean {
  const lum = 0.3 * r + 0.59 * g + 0.11 * b
  const span = Math.max(r, g, b) - Math.min(r, g, b)
  if (lum < 112 || lum > 246) return false
  if (isSkin(r, g, b)) return false
  return span < 78
}

function rimColor(armor: RarityId, helm: RarityId | null): [number, number, number] {
  if (!helm) return RIM_LOOK[armor]
  const hr = rarityIndex(helm)
  const ar = rarityIndex(armor)
  return RIM_LOOK[hr >= ar ? helm : armor]
}

export function tintedSprite(
  image: SpriteSource,
  key: string,
  rarity: RarityId,
  mode: 'robe' | 'rider' = 'robe',
  helm: RarityId | null = null,
): SpriteSource {
  const look = ARMOR_LOOK[rarity]
  const cacheKey = `${key}:${rarity}:${helm ?? '-'}:${mode}:${image.width}x${image.height}`
  const hit = tintCache.get(cacheKey)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return image
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = pixels.data
  const [tr, tg, tb] = look.robe ?? [186, 214, 206]
  const [rr, rg, rb] = rimColor(rarity, helm)
  const riderCut = mode === 'rider' ? canvas.height * 0.62 : canvas.height
  const w = canvas.width
  const h = canvas.height
  for (let y = 0; y < h; y++) {
    if (y > riderCut) continue
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      const a = data[i + 3]!
      if (a < 16) continue
      const r = data[i]!
      const g = data[i + 1]!
      const b = data[i + 2]!
      if (isRobe(r, g, b) && look.robe) {
        const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
        const mix = rarity === 'white' ? 0.28 : 0.62
        const contrast = 1.06
        data[i] = Math.round(Math.min(255, (r * (1 - mix) + tr * lum * mix * 1.18) * contrast))
        data[i + 1] = Math.round(Math.min(255, (g * (1 - mix) + tg * lum * mix * 1.18) * contrast))
        data[i + 2] = Math.round(Math.min(255, (b * (1 - mix) + tb * lum * mix * 1.18) * contrast))
      }
      const edge =
        x === 0 ||
        y === 0 ||
        x === w - 1 ||
        y === h - 1 ||
        data[((y * w + Math.max(0, x - 1)) * 4) + 3]! < 16 ||
        data[((y * w + Math.min(w - 1, x + 1)) * 4) + 3]! < 16 ||
        data[((Math.max(0, y - 1) * w + x) * 4) + 3]! < 16 ||
        data[((Math.min(h - 1, y + 1) * w + x) * 4) + 3]! < 16
      if (edge && !isSkin(r, g, b)) {
        const rimMix = look.goldEdge || (helm && rarityIndex(helm) >= 3) ? 0.42 : 0.26
        data[i] = Math.round(data[i]! * (1 - rimMix) + rr * rimMix)
        data[i + 1] = Math.round(data[i + 1]! * (1 - rimMix) + rg * rimMix)
        data[i + 2] = Math.round(data[i + 2]! * (1 - rimMix) + rb * rimMix)
      }
    }
  }
  ctx.putImageData(pixels, 0, 0)
  tintCache.set(cacheKey, canvas)
  return canvas
}

export function helmRarity(save: PersistState): RarityId | null {
  return save.equipment.helm?.rarity ?? null
}

const mountTintCache = new Map<string, HTMLCanvasElement>()

function hexRgb(hex: string): [number, number, number] {
  const n = hex.replace('#', '')
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)]
}

export function tintHueSprite(image: HTMLImageElement, key: string, hex: string, mix = 0.42): SpriteSource {
  return tintMountSprite(image, `hue:${key}`, hex, mix)
}

export function tintMountSprite(image: HTMLImageElement, key: string, hex: string, mix = 0.34): SpriteSource {
  const cacheKey = `${key}:${hex}:${mix}:${image.width}x${image.height}`
  const hit = mountTintCache.get(cacheKey)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  if (!ctx) return image
  ctx.drawImage(image, 0, 0)
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = pixels.data
  const [tr, tg, tb] = hexRgb(hex)
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]!
    if (a < 16) continue
    const r = data[i]!
    const g = data[i + 1]!
    const b = data[i + 2]!
    const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
    data[i] = Math.round(r * (1 - mix) + tr * lum * mix * 1.35)
    data[i + 1] = Math.round(g * (1 - mix) + tg * lum * mix * 1.35)
    data[i + 2] = Math.round(b * (1 - mix) + tb * lum * mix * 1.35)
  }
  ctx.putImageData(pixels, 0, 0)
  mountTintCache.set(cacheKey, canvas)
  return canvas
}

export function enhanceGlow(enhance: number): number {
  if (enhance >= 9) return 1.55
  if (enhance >= 6) return 1.28
  if (enhance >= 3) return 1.12
  return 1
}
