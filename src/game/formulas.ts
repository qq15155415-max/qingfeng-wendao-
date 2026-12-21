import {
  BOWS,
  COMBO_TIERS,
  MERIDIAN_ORDER,
  MOUNTS,
  REALM_ORDER,
  SECTS,
  SLOT_ORDER,
} from './data'
import { socketBonuses } from './gems'
import { relicBonuses } from './relics'
import { passiveBonuses } from './skills'
import { titleBonuses } from './titles'
import { applyPetStats } from './pets'
import type { DerivedStats, Item, PersistState, RarityId, SlotId } from './types'

export function clamp(n: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, n))
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  const dx = ax - bx
  const dy = ay - by
  return Math.hypot(dx, dy)
}

export function rand(a: number, b: number): number {
  return a + Math.random() * (b - a)
}

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!
}

let uidSeq = 0
export function uid(): string {
  uidSeq += 1
  return `${Date.now().toString(36)}-${uidSeq.toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export function expNeed(level: number): number {
  return Math.floor(36 * Math.pow(level, 1.42) + 24)
}

export function comboTier(count: number): number {
  let tier = 0
  for (let i = 0; i < COMBO_TIERS.length; i++) {
    if (count >= COMBO_TIERS[i]!.need) tier = i
  }
  return tier
}

export function enhanceMul(enhance: number): number {
  return 1 + enhance * 0.08 + Math.max(0, enhance - 9) * 0.04
}

export function itemPower(item: Item): number {
  const m = enhanceMul(item.enhance)
  return Math.floor((item.atk * 8 + item.def * 6 + item.hp * 0.35 + item.crit * 180) * m)
}

export function rarityIndex(r: RarityId): number {
  return { white: 0, green: 1, blue: 2, purple: 3, orange: 4, red: 5 }[r]
}

export function meridianCost(level: number): { qi: number; xiuwei: number } {
  return { qi: 12 + level * 10, xiuwei: 4 + level * 3 }
}

export function meridianChance(level: number, copper: boolean): number {
  if (copper) return 1
  return clamp(0.92 - level * 0.08, 0.38, 0.92)
}

export function enhanceCost(enhance: number): { stones: number; gold: number } {
  return { stones: 1 + Math.floor(enhance / 2), gold: 20 + enhance * 18 }
}

export function enhanceChance(enhance: number): number {
  return clamp(0.96 - enhance * 0.055, 0.22, 0.96)
}

export function mountChance(blessing: number, tier: number): number {
  if (blessing >= 100) return 1
  const base = MOUNTS[tier]?.baseSuccess ?? 0.42 - tier * 0.06
  return clamp(base + blessing * 0.006, 0.12, 0.95)
}

export function bowChance(blessing: number, tier: number): number {
  if (blessing >= 100) return 1
  return clamp(0.48 - tier * 0.07 + blessing * 0.006, 0.14, 0.95)
}

export function realmNeed(realmIndex: number): { meridian: number; xiuwei: number } {
  return { meridian: 6 + realmIndex * 6, xiuwei: 30 + realmIndex * 50 }
}

export function totalMeridian(save: PersistState): number {
  return MERIDIAN_ORDER.reduce((s, id) => s + (save.meridians[id] ?? 0), 0)
}

export function computeStats(save: PersistState, combo: number): DerivedStats {
  const sect = SECTS[save.sect]
  const realmIdx = REALM_ORDER.indexOf(save.realm)
  const mount = MOUNTS[save.mountTier] ?? MOUNTS[0]!
  const bow = BOWS[save.bowTier ?? 0] ?? BOWS[0]!
  const tier = COMBO_TIERS[comboTier(combo)]!
  const gems = socketBonuses(save)
  const mer = save.meridians

  let atk = (12 + save.level * 2.4) * sect.atk
  let def = (4 + save.level * 1.1) * sect.def
  let maxHp = (160 + save.level * 28) * sect.hp
  let maxMp = 60 + save.level * 6
  let crit = sect.crit
  let dodge = 0.03
  let spd = 148 * sect.spd
  let qiRegen = 0.4

  for (const slot of SLOT_ORDER) {
    const item = save.equipment[slot]
    if (!item) continue
    const m = enhanceMul(item.enhance)
    atk += item.atk * m
    def += item.def * m
    maxHp += item.hp * m
    crit += item.crit * m
  }

  maxHp += (mer.ren ?? 0) * 18 + (mer.yinwei ?? 0) * 14 + mount.hp + gems.hp + (bow.hp ?? 0)
  atk += (mer.du ?? 0) * 2.2 + (mer.yangwei ?? 0) * 1.8 + mount.atk + gems.atk + bow.atk
  def += (mer.dai ?? 0) * 1.6 + (mer.yinwei ?? 0) * 1.2 + gems.def + (mount.def ?? 0) + (bow.def ?? 0)
  crit += (mer.chong ?? 0) * 0.008 + (mer.yangwei ?? 0) * 0.006 + gems.crit + (bow.crit ?? 0)
  if (save.mountUnlocked && save.mountTier >= 2) crit += 0.04
  maxMp += (mer.chong ?? 0) * 4
  dodge += (mer.yangqiao ?? 0) * 0.012 + (mer.yinqiao ?? 0) * 0.008
  spd += (mer.yangqiao ?? 0) * 2.4
  qiRegen += (mer.yinqiao ?? 0) * 0.18

  const arts = passiveBonuses(save)
  maxHp += arts.hp
  atk += arts.atk
  def += arts.def
  crit += arts.crit
  spd += arts.spd

  const relics = relicBonuses(save)
  maxHp += relics.hp
  atk += relics.atk
  def += relics.def
  crit += relics.crit

  const titles = titleBonuses(save)
  maxHp += titles.hp
  atk += titles.atk
  def += titles.def
  crit += titles.crit

  const realmMul = 1 + realmIdx * 0.08
  atk *= realmMul
  def *= realmMul
  maxHp *= realmMul

  if (save.mountUnlocked && save.mountTier >= 7) {
    atk *= 1.08
    def *= 1.08
    maxHp *= 1.08
    spd *= 1.08
  }

  atk *= 1 + tier.atk
  crit += tier.crit
  if (save.mounted) spd *= mount.spd
  spd += save.qinggongTier * 4

  const power = Math.floor(
    atk * 8 +
      def * 6 +
      maxHp * 0.35 +
      crit * 220 +
      dodge * 180 +
      save.level * 16 +
      save.mountTier * 40 +
      (save.bowTier ?? 0) * 28 +
      totalMeridian(save) * 8 +
      save.qinggongTier * 28 +
      gems.power +
      relics.power +
      titles.power +
      SLOT_ORDER.reduce((s, slot) => s + (save.equipment[slot]?.enhance ?? 0) * 10, 0),
  )

  return applyPetStats(save, {
    maxHp: Math.floor(maxHp),
    maxMp: Math.floor(maxMp),
    atk: Math.floor(atk),
    def: Math.floor(def),
    crit: clamp(crit, 0.02, 0.75),
    dodge: clamp(dodge, 0.02, 0.45),
    spd,
    power,
    comboAtk: tier.atk,
    comboCrit: tier.crit,
    comboExp: tier.exp,
    comboEliteMul: tier.eliteMul,
    qiRegen,
  })
}

export function emptyEquipment(): Record<SlotId, Item | null> {
  return { weapon: null, armor: null, helm: null, bracer: null, boots: null, jade: null }
}

export function makeStarterWeapon(sectWeapon: string, slotAtk: number): Item {
  return {
    id: uid(),
    name: sectWeapon,
    slot: 'weapon',
    rarity: 'green',
    level: 1,
    enhance: 0,
    atk: slotAtk,
    def: 0,
    hp: 0,
    crit: 0.01,
  }
}

export function makeStarterArmor(): Item {
  return {
    id: uid(),
    name: '青布勁裝',
    slot: 'armor',
    rarity: 'white',
    level: 1,
    enhance: 0,
    atk: 0,
    def: 3,
    hp: 18,
    crit: 0,
  }
}
