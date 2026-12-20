import { ITEM_NAMES, SLOT_ORDER } from './data'
import { pick, rand, rarityIndex, uid } from './formulas'
import type { Item, PersistState, RarityId } from './types'

export function rollRarity(boss: boolean, luck: number): RarityId {
  const r = Math.random() + luck + (boss ? 0.18 : 0)
  if (r > 0.985) return 'red'
  if (r > 0.95) return 'orange'
  if (r > 0.86) return 'purple'
  if (r > 0.68) return 'blue'
  if (r > 0.42) return 'green'
  return 'white'
}

export function makeItem(level: number, rarity: RarityId, sectWeapon?: string): Item {
  const slot = pick(SLOT_ORDER)
  const ri = rarityIndex(rarity)
  const scale = 1 + level * 0.35 + ri * 0.55
  const names = ITEM_NAMES[slot]
  const name = slot === 'weapon' && sectWeapon && Math.random() < 0.45 ? sectWeapon : pick(names)
  const item: Item = {
    id: uid(),
    name,
    slot,
    rarity,
    level,
    enhance: 0,
    atk: 0,
    def: 0,
    hp: 0,
    crit: 0,
  }
  if (slot === 'weapon') {
    item.atk = Math.round(4 * scale + rand(0, 3))
    item.crit = Number((0.004 * (ri + 1)).toFixed(3))
  } else if (slot === 'armor') {
    item.def = Math.round(2.2 * scale)
    item.hp = Math.round(10 * scale)
  } else if (slot === 'helm') {
    item.def = Math.round(1.6 * scale)
    item.hp = Math.round(7 * scale)
  } else if (slot === 'bracer') {
    item.atk = Math.round(1.6 * scale)
    item.def = Math.round(1.1 * scale)
  } else if (slot === 'boots') {
    item.def = Math.round(1.2 * scale)
    item.hp = Math.round(5 * scale)
  } else {
    item.atk = Math.round(1.2 * scale)
    item.crit = Number((0.006 * (ri + 1)).toFixed(3))
    item.hp = Math.round(4 * scale)
  }
  return item
}

export function strongerThanEquipped(item: Item, save: PersistState): boolean {
  if (item.kind === 'skillbook') return false
  const cur = save.equipment[item.slot]
  if (!cur) return true
  const score = (it: Item) =>
    it.atk * 8 + it.def * 6 + it.hp * 0.35 + it.crit * 180 + it.enhance * 12 + rarityIndex(it.rarity) * 6
  return score(item) > score(cur)
}

export function sectWeaponName(save: PersistState): string {
  return save.equipment.weapon?.name ?? '隨身兵刃'
}
