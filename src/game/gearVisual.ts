import { MOUNTS, SECTS } from './data'
import { itemPower, rarityIndex } from './formulas'
import type { ArtifactId, Item, PersistState, RarityId, SectId, SlotId } from './types'

export type WeaponKind = 'fists' | 'wood' | 'iron' | 'jade' | 'sabre' | 'dual' | 'staff' | 'divine'
export type HelmKind = 'topknot' | 'band' | 'bronze' | 'silver' | 'crown'
export type PauldronKind = 'none' | 'bronze' | 'silver' | 'dragon'
export type EnhanceTier = 0 | 1 | 2 | 3

export interface GearVisualProfile {
  sect: SectId
  robe: string
  robeDark: string
  robeLite: string
  sash: string
  sashEdge: string
  weaponKind: WeaponKind
  weaponName: string
  weaponRarity: RarityId | null
  weaponEnhance: number
  weaponBlade: string
  weaponEdge: string
  weaponGuard: string
  weaponHilt: string
  weaponGlow: string
  armorName: string
  armorRarity: RarityId | null
  armorRank: number
  pauldrons: PauldronKind
  cape: boolean
  capeColor: string
  helmKind: HelmKind
  helmName: string
  helmRarity: RarityId | null
  helmMetal: string
  helmPlume: string | null
  bootsRank: number
  bootsTrim: string
  bootsMetal: string
  bracerRank: number
  bracerGlow: string
  bracerMetal: string
  jadeRank: number
  jadeColor: string
  jadeGlow: string
  artifactId: ArtifactId | null
  artifactAwakened: boolean
  mountUnlocked: boolean
  mountTier: number
  mountName: string
  mountColor: string
  mountAccent: string
  enhanceTier: EnhanceTier
  fingerprint: string
}

function rankOf(item: Item | null | undefined): number {
  return item ? rarityIndex(item.rarity) : -1
}

function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '')
  const r = Math.max(0, Math.min(255, parseInt(n.slice(0, 2), 16) + amt))
  const g = Math.max(0, Math.min(255, parseInt(n.slice(2, 4), 16) + amt))
  const b = Math.max(0, Math.min(255, parseInt(n.slice(4, 6), 16) + amt))
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export function enhanceTierOf(enhance: number): EnhanceTier {
  if (enhance >= 9) return 3
  if (enhance >= 6) return 2
  if (enhance >= 3) return 1
  return 0
}

export function weaponKindOf(item: Item | null): WeaponKind {
  if (!item) return 'fists'
  const name = item.name
  if (name.includes('木') || name.includes('練習')) return 'wood'
  if (name.includes('杖')) return 'staff'
  if (name.includes('雙刃') || name.includes('雙刀')) return 'dual'
  if (name.includes('刀') || name.includes('重刃')) return 'sabre'
  if (name.includes('赤霄') || name.includes('神') || item.rarity === 'red' || item.rarity === 'orange') return 'divine'
  if (name.includes('流雲') || name.includes('玉') || item.rarity === 'blue' || item.rarity === 'purple') return 'jade'
  if (item.rarity === 'green') return 'iron'
  return 'wood'
}

export function helmKindOf(item: Item | null): HelmKind {
  if (!item) return 'topknot'
  const name = item.name
  if (name.includes('巾') || item.rarity === 'white') return 'band'
  if (name.includes('冠') || item.rarity === 'orange' || item.rarity === 'red') return 'crown'
  if (name.includes('寒玉') || item.rarity === 'purple') return 'silver'
  if (name.includes('青銅') || item.rarity === 'green') return 'bronze'
  if (item.rarity === 'blue') return 'silver'
  return 'band'
}

export function pauldronKindOf(item: Item | null): PauldronKind {
  if (!item) return 'none'
  const r = rarityIndex(item.rarity)
  if (r >= 4) return 'dragon'
  if (r >= 2) return 'silver'
  if (r >= 1) return 'bronze'
  return 'none'
}

function weaponPalette(kind: WeaponKind, rarity: RarityId | null): {
  blade: string
  edge: string
  guard: string
  hilt: string
  glow: string
} {
  if (kind === 'fists') return { blade: '#c4a882', edge: '#e8d2b0', guard: '#8a6a3a', hilt: '#6a4a28', glow: 'rgba(0,0,0,0)' }
  if (kind === 'wood') return { blade: '#b08958', edge: '#d4b07a', guard: '#6a4a28', hilt: '#4a3018', glow: 'rgba(180,140,80,0.25)' }
  if (kind === 'staff') return { blade: '#8ec8d8', edge: '#e8f6fa', guard: '#4a7a88', hilt: '#3a4a52', glow: 'rgba(140,210,230,0.45)' }
  if (kind === 'dual') return { blade: '#6a5a78', edge: '#d8c8e8', guard: '#3a3048', hilt: '#2a2030', glow: 'rgba(160,120,200,0.4)' }
  if (kind === 'sabre') return { blade: '#c45a32', edge: '#f0c090', guard: '#8a3a18', hilt: '#4a2010', glow: 'rgba(220,90,40,0.4)' }
  if (kind === 'divine') return { blade: '#e8c45a', edge: '#fff4c8', guard: '#c59b4e', hilt: '#6a3a12', glow: 'rgba(255,210,90,0.55)' }
  if (kind === 'jade') return { blade: '#7ec8b0', edge: '#e8fff4', guard: '#3a7a68', hilt: '#2a4a40', glow: 'rgba(120,220,190,0.42)' }
  if (rarity === 'green') return { blade: '#c8d0d4', edge: '#f4f8fa', guard: '#8a9094', hilt: '#4a4038', glow: 'rgba(180,200,210,0.28)' }
  return { blade: '#b8c0c4', edge: '#e8eef0', guard: '#7a8084', hilt: '#3a342c', glow: 'rgba(170,180,188,0.22)' }
}

function armorPalette(sect: SectId, item: Item | null): { robe: string; sash: string; sashEdge: string; cape: string } {
  const base = SECTS[sect]
  if (!item) return { robe: '#4a5450', sash: '#8a8070', sashEdge: '#c8c0ae', cape: '#3a4440' }
  const r = rarityIndex(item.rarity)
  if (r >= 5) return { robe: '#8a2428', sash: '#e8c45a', sashEdge: '#fff1c2', cape: '#6a181c' }
  if (r >= 4) return { robe: '#8a3a22', sash: '#e0b050', sashEdge: '#ffe7a8', cape: '#6a2814' }
  if (r >= 3) return { robe: '#5a3a78', sash: '#c9a24a', sashEdge: '#f0d9a0', cape: '#3a2458' }
  if (r >= 2) return { robe: '#2a4a78', sash: '#6a8ab0', sashEdge: '#d0e0f0', cape: '#1a3458' }
  if (r >= 1) return { robe: base.robe, sash: '#3dba78', sashEdge: '#d8f3e4', cape: shade(base.robe, -18) }
  return { robe: '#5a6258', sash: '#d8f3e4', sashEdge: '#f4ead4', cape: '#3a443c' }
}

function helmMetal(kind: HelmKind): { metal: string; plume: string | null } {
  if (kind === 'crown') return { metal: '#e0b84a', plume: '#c43a32' }
  if (kind === 'silver') return { metal: '#c8d4dc', plume: '#8ec8d8' }
  if (kind === 'bronze') return { metal: '#b8893e', plume: null }
  if (kind === 'band') return { metal: '#3d6a58', plume: null }
  return { metal: '#1a1612', plume: null }
}

function bootsLook(item: Item | null): { trim: string; metal: string } {
  const r = rankOf(item)
  if (r >= 4) return { trim: '#e8c45a', metal: '#c59b4e' }
  if (r >= 2) return { trim: '#8ab0c8', metal: '#6a8aa0' }
  if (r >= 0) return { trim: '#8a6a3a', metal: '#6a5430' }
  return { trim: '#4a4038', metal: '#3a342c' }
}

function bracerLook(item: Item | null): { glow: string; metal: string } {
  const r = rankOf(item)
  if (r >= 4) return { glow: 'rgba(255,210,90,0.7)', metal: '#e0b84a' }
  if (r >= 3) return { glow: 'rgba(190,140,255,0.55)', metal: '#b07ae0' }
  if (r >= 2) return { glow: 'rgba(120,190,255,0.5)', metal: '#6a9ad0' }
  if (r >= 0) return { glow: 'rgba(140,200,160,0.4)', metal: '#6a8a70' }
  return { glow: 'rgba(0,0,0,0)', metal: '#4a4038' }
}

function jadeLook(item: Item | null): { color: string; glow: string } {
  const r = rankOf(item)
  if (r >= 4) return { color: '#f0d070', glow: 'rgba(255,220,120,0.55)' }
  if (r >= 3) return { color: '#9ad0c0', glow: 'rgba(140,220,200,0.5)' }
  if (r >= 2) return { color: '#6ab0d8', glow: 'rgba(120,190,230,0.45)' }
  if (r >= 0) return { color: '#5aaa78', glow: 'rgba(110,200,150,0.4)' }
  return { color: '#3a4440', glow: 'rgba(0,0,0,0)' }
}

export function gearFingerprint(save: PersistState): string {
  const slots: SlotId[] = ['weapon', 'armor', 'helm', 'bracer', 'boots', 'jade']
  const gear = slots
    .map((slot) => {
      const item = save.equipment[slot]
      return item ? `${item.id}:${item.name}:${item.rarity}:${item.enhance}` : '-'
    })
    .join('|')
  return `${gear}|${save.artifactId ?? '-'}|${save.mountTier}|${save.mountUnlocked ? 1 : 0}|${save.sect}`
}

export function gearScore(save: PersistState): number {
  let score = 0
  for (const slot of ['weapon', 'armor', 'helm', 'bracer', 'boots', 'jade'] as SlotId[]) {
    const item = save.equipment[slot]
    if (item) score += itemPower(item)
  }
  return score
}

export function gearVisual(save: PersistState): GearVisualProfile {
  const weapon = save.equipment.weapon
  const armor = save.equipment.armor
  const helm = save.equipment.helm
  const boots = save.equipment.boots
  const bracer = save.equipment.bracer
  const jade = save.equipment.jade
  const kind = weaponKindOf(weapon)
  const pal = weaponPalette(kind, weapon?.rarity ?? null)
  const armorPal = armorPalette(save.sect, armor)
  const helmKind = helmKindOf(helm)
  const helmPal = helmMetal(helmKind)
  const bootPal = bootsLook(boots)
  const bracerPal = bracerLook(bracer)
  const jadePal = jadeLook(jade)
  const mount = MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, save.mountTier))] ?? MOUNTS[0]!
  const artId = save.artifactId ?? null
  const awakened = !!(artId && save.artifacts?.[artId]?.awakened)
  return {
    sect: save.sect,
    robe: armorPal.robe,
    robeDark: shade(armorPal.robe, -28),
    robeLite: shade(armorPal.robe, 28),
    sash: armorPal.sash,
    sashEdge: armorPal.sashEdge,
    weaponKind: kind,
    weaponName: weapon?.name ?? '空手',
    weaponRarity: weapon?.rarity ?? null,
    weaponEnhance: weapon?.enhance ?? 0,
    weaponBlade: pal.blade,
    weaponEdge: pal.edge,
    weaponGuard: pal.guard,
    weaponHilt: pal.hilt,
    weaponGlow: pal.glow,
    armorName: armor?.name ?? '布衣',
    armorRarity: armor?.rarity ?? null,
    armorRank: rankOf(armor),
    pauldrons: pauldronKindOf(armor),
    cape: rankOf(armor) >= 2,
    capeColor: armorPal.cape,
    helmKind,
    helmName: helm?.name ?? '束髮',
    helmRarity: helm?.rarity ?? null,
    helmMetal: helmPal.metal,
    helmPlume: helmPal.plume,
    bootsRank: rankOf(boots),
    bootsTrim: bootPal.trim,
    bootsMetal: bootPal.metal,
    bracerRank: rankOf(bracer),
    bracerGlow: bracerPal.glow,
    bracerMetal: bracerPal.metal,
    jadeRank: rankOf(jade),
    jadeColor: jadePal.color,
    jadeGlow: jadePal.glow,
    artifactId: artId,
    artifactAwakened: awakened,
    mountUnlocked: !!save.mountUnlocked,
    mountTier: save.mountTier,
    mountName: save.mountUnlocked ? mount.name : '步行',
    mountColor: mount.color,
    mountAccent: mount.accent,
    enhanceTier: enhanceTierOf(weapon?.enhance ?? 0),
    fingerprint: gearFingerprint(save),
  }
}
