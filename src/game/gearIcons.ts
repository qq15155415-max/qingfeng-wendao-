import type { Item, RarityId, SlotId } from './types'
import { rarityIndex } from './formulas'
import { helmIconPath } from './heroAppearance'

export type GearIconPath =
  | 'icons/weapon_t0.webp'
  | 'icons/weapon_t1.webp'
  | 'icons/weapon_t2.webp'
  | 'icons/weapon_t3.webp'
  | 'icons/armor_t0.webp'
  | 'icons/armor_t1.webp'
  | 'icons/armor_t2.webp'
  | 'icons/armor_t3.webp'
  | 'icons/boots_t0.webp'
  | 'icons/boots_t1.webp'
  | 'icons/boots_t2.webp'
  | 'icons/boots_t3.webp'
  | 'icons/acc_t0.webp'
  | 'icons/acc_t1.webp'
  | 'icons/acc_t2.webp'
  | 'icons/acc_t3.webp'
  | 'hero_appearances/helm_0.webp'
  | 'hero_appearances/helm_1.webp'
  | 'hero_appearances/helm_2.webp'
  | 'hero_appearances/helm_3.webp'

export const GEAR_ICON_PATHS: GearIconPath[] = [
  'icons/weapon_t0.webp',
  'icons/weapon_t1.webp',
  'icons/weapon_t2.webp',
  'icons/weapon_t3.webp',
  'icons/armor_t0.webp',
  'icons/armor_t1.webp',
  'icons/armor_t2.webp',
  'icons/armor_t3.webp',
  'icons/boots_t0.webp',
  'icons/boots_t1.webp',
  'icons/boots_t2.webp',
  'icons/boots_t3.webp',
  'icons/acc_t0.webp',
  'icons/acc_t1.webp',
  'icons/acc_t2.webp',
  'icons/acc_t3.webp',
  'hero_appearances/helm_0.webp',
  'hero_appearances/helm_1.webp',
  'hero_appearances/helm_2.webp',
  'hero_appearances/helm_3.webp',
]

function familyOf(slot: SlotId): 'weapon' | 'armor' | 'boots' | 'acc' | 'helm' {
  if (slot === 'weapon') return 'weapon'
  if (slot === 'boots') return 'boots'
  if (slot === 'jade' || slot === 'bracer') return 'acc'
  if (slot === 'helm') return 'helm'
  return 'armor'
}

export function gearTier(item: Pick<Item, 'rarity' | 'level' | 'enhance'>): 0 | 1 | 2 | 3 {
  const ri = rarityIndex(item.rarity)
  if (ri >= 4 || item.enhance >= 12 || item.level >= 36) return 3
  if (ri >= 3 || item.enhance >= 8 || item.level >= 22) return 2
  if (ri >= 2 || item.enhance >= 4 || item.level >= 10) return 1
  return 0
}

export function gearIconPath(item: Pick<Item, 'slot' | 'rarity' | 'level' | 'enhance'>): GearIconPath {
  const family = familyOf(item.slot)
  const tier = gearTier(item)
  if (family === 'helm') return helmIconPath(tier)
  return `icons/${family}_t${tier}.webp` as GearIconPath
}

export function rarityFrameClass(rarity: RarityId): string {
  return `rarity-frame rarity-${rarity}`
}
