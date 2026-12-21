import { rarityIndex } from './formulas'
import type { Item, PersistState } from './types'

export type AppearanceTier = 0 | 1 | 2 | 3

export const APPEARANCE_TIER_NAMES: Record<AppearanceTier, string> = {
  0: '布衣青鋒',
  1: '玄鐵精甲',
  2: '赤霄紫金甲',
  3: '天罡武聖神裝',
}

const STARTER_WEAPONS = new Set(['青鋒長劍', '蒼冥雙刃', '玄陽重刀', '寒霜靈杖'])

function isStarterPiece(item: Item): boolean {
  if (item.enhance > 0) return false
  if (item.rarity === 'white') return true
  if (item.slot === 'weapon' && item.rarity === 'green' && STARTER_WEAPONS.has(item.name) && item.level <= 1) {
    return true
  }
  return false
}

function pieceTier(item: Item | null | undefined): AppearanceTier {
  if (!item) return 0
  const ri = rarityIndex(item.rarity)
  if (ri >= 4 || item.enhance >= 9) return 3
  if (ri >= 3 || item.enhance >= 6) return 2
  if (item.enhance >= 3) return 1
  if (ri >= 2) return 1
  if (ri >= 1 && !isStarterPiece(item)) return 1
  return 0
}

export function computeHeroAppearanceTier(save: Pick<PersistState, 'equipment' | 'artifactId'>): AppearanceTier {
  const weapon = save.equipment.weapon
  const armor = save.equipment.armor
  const helm = save.equipment.helm
  const tier = Math.max(pieceTier(weapon), pieceTier(armor), pieceTier(helm)) as AppearanceTier
  const plus = Math.max(weapon?.enhance ?? 0, armor?.enhance ?? 0, helm?.enhance ?? 0)
  if (save.artifactId && plus >= 5) return 3
  return tier
}

export function appearanceTier(save: Pick<PersistState, 'equipment' | 'artifactId'>): AppearanceTier {
  return computeHeroAppearanceTier(save)
}

export function worldHeroPath(tier: AppearanceTier): `world_hero/world_hero_tier_${AppearanceTier}.webp` {
  return `world_hero/world_hero_tier_${tier}.webp`
}

export function riderHeroPath(tier: AppearanceTier): `world_hero/rider_hero_tier_${AppearanceTier}.webp` {
  return `world_hero/rider_hero_tier_${tier}.webp`
}

export function heroVideoPath(tier: AppearanceTier): string {
  return `hero_appearances/hero_tier_${tier}.mp4`
}

export function heroPosterPath(tier: AppearanceTier): string {
  return `hero_appearances/hero_tier_${tier}.webp`
}

export function helmIconPath(tier: 0 | 1 | 2 | 3): `hero_appearances/helm_${0 | 1 | 2 | 3}.webp` {
  return `hero_appearances/helm_${tier}.webp`
}

export function appearanceCaption(save: Pick<PersistState, 'equipment' | 'artifactId'>): string {
  const weapon = save.equipment.weapon?.name ?? '空手'
  return `${APPEARANCE_TIER_NAMES[computeHeroAppearanceTier(save)]} · ${weapon}`
}

export function mountVideoPath(mountTier: number): string {
  const tier = Math.max(0, Math.min(7, Math.floor(mountTier)))
  return `mounts/mount_${tier}.mp4`
}

export function mountPosterPath(mountTier: number): string {
  const tier = Math.max(0, Math.min(7, Math.floor(mountTier)))
  return `mounts/mount_showcase_${tier}.webp`
}
