import { GEM_MAX_LV, RARITY_ORDER } from './data'
import { clamp, enhanceChance, enhanceCost } from './formulas'
import type { Item, PersistState, RarityId, SlotId } from './types'

export const ENHANCE_TRY_CAP = 10
export const LUCKY_MAX = 9
export const LUCKY_BONUS = 0.05

export function luckyBonus(count: number): number {
  return Math.max(0, Math.min(LUCKY_MAX, count)) * LUCKY_BONUS
}

export function enhanceTries(item: Item): number {
  return item.enhanceTries ?? item.enhance
}

export function enhanceStars(item: Item): { lit: number; dim: number } {
  const lit = Math.max(0, item.enhance)
  const dim = Math.max(0, item.enhanceFails ?? Math.max(0, enhanceTries(item) - lit))
  return { lit, dim }
}

export function starText(item: Item): string {
  const { lit, dim } = enhanceStars(item)
  return `${'★'.repeat(lit)}${'☆'.repeat(dim)}`
}

export function forgeEnhanceCost(item: Item): { stones: number; gold: number; qi: number } {
  const cost = enhanceCost(item.enhance)
  return { stones: cost.stones, gold: cost.gold, qi: 9 + item.enhance * 2 }
}

export function forgeEnhanceChance(item: Item, lucky: number): number {
  return clamp(enhanceChance(item.enhance) + luckyBonus(lucky), 0.05, 0.98)
}

export function resetEnhanceChance(lucky: number): number {
  return clamp(0.7 + luckyBonus(lucky), 0.7, 0.98)
}

export function resetAffixChance(lucky: number): number {
  return clamp(0.3 + luckyBonus(lucky), 0.3, 0.85)
}

export function gemSynthChance(lv: number, lucky: number): number {
  return clamp(0.9 - 0.1 * (lv - 1) + luckyBonus(lucky), 0.35, 0.98)
}

export function findGear(save: PersistState, itemId: string): { item: Item; where: 'bag' | SlotId } | null {
  const bag = save.inventory.find((i) => i.id === itemId)
  if (bag && bag.kind !== 'skillbook') return { item: bag, where: 'bag' }
  for (const slot of Object.keys(save.equipment) as SlotId[]) {
    const item = save.equipment[slot]
    if (item?.id === itemId) return { item, where: slot }
  }
  return null
}

export function removeGear(save: PersistState, itemId: string): Item | null {
  const idx = save.inventory.findIndex((i) => i.id === itemId)
  if (idx >= 0) {
    const [item] = save.inventory.splice(idx, 1)
    return item ?? null
  }
  for (const slot of Object.keys(save.equipment) as SlotId[]) {
    if (save.equipment[slot]?.id === itemId) {
      const item = save.equipment[slot]
      save.equipment[slot] = null
      return item
    }
  }
  return null
}

export function nextRarity(r: RarityId, dir: 1 | -1): RarityId {
  const i = RARITY_ORDER.indexOf(r)
  return RARITY_ORDER[clamp(i + dir, 0, RARITY_ORDER.length - 1)]!
}

const AFFIX_KEYS = ['atk', 'def', 'hp', 'crit'] as const

export function rollAffixes(lucky: number): { key: string; value: number }[] {
  const n = 1 + Math.floor(Math.random() * (lucky >= 6 ? 4 : lucky >= 3 ? 3 : 2))
  const out: { key: string; value: number }[] = []
  for (let i = 0; i < n; i++) {
    const key = AFFIX_KEYS[Math.floor(Math.random() * AFFIX_KEYS.length)]!
    const value = key === 'crit' ? Number((0.004 + Math.random() * 0.012 + lucky * 0.0006).toFixed(3)) : Math.round(2 + Math.random() * 8 + lucky)
    out.push({ key, value })
  }
  return out
}

export function applyAffixes(item: Item, affixes: { key: string; value: number }[]): void {
  if (item.bonusAffixes) {
    for (const a of item.bonusAffixes) {
      if (a.key === 'atk') item.atk = Math.max(0, item.atk - a.value)
      if (a.key === 'def') item.def = Math.max(0, item.def - a.value)
      if (a.key === 'hp') item.hp = Math.max(0, item.hp - a.value)
      if (a.key === 'crit') item.crit = Math.max(0, item.crit - a.value)
    }
  }
  item.bonusAffixes = affixes
  for (const a of affixes) {
    if (a.key === 'atk') item.atk += a.value
    if (a.key === 'def') item.def += a.value
    if (a.key === 'hp') item.hp += a.value
    if (a.key === 'crit') item.crit += a.value
  }
}

export function canSynthGem(lv: number): boolean {
  return lv >= 1 && lv < GEM_MAX_LV
}

export function ensureForgeMats(save: PersistState): void {
  if (save.luckyCrystals == null) save.luckyCrystals = 3
  if (save.refineStones == null) save.refineStones = 2
  if (save.washStones == null) save.washStones = 2
  if (save.upgradeStones == null) save.upgradeStones = 1
}
