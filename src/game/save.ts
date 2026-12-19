import { MAP_ORDER, SAVE_KEY, SECTS } from './data'
import { emptyEquipment, makeStarterArmor, makeStarterWeapon } from './formulas'
import type { PersistState, SectId } from './types'

export function createNewSave(name: string, sect: SectId): PersistState {
  const def = SECTS[sect]
  return {
    version: 1,
    name: name.trim() || '無名俠客',
    sect,
    level: 1,
    exp: 0,
    hp: 160,
    mp: 60,
    gold: 80,
    qi: 20,
    xiuwei: 8,
    stones: 4,
    pills: 1,
    potions: 3,
    kills: 0,
    bosses: 0,
    mapId: 'bamboo',
    unlockedMaps: ['bamboo'],
    inventory: [],
    equipment: {
      ...emptyEquipment(),
      weapon: makeStarterWeapon(def.weapon, 6),
      armor: makeStarterArmor(),
    },
    meridians: { ren: 0, du: 0, chong: 0, dai: 0 },
    realm: 'houtian',
    qinggongTier: 0,
    mountTier: 0,
    mountBlessing: 0,
    mounted: true,
    autoMount: true,
    muted: false,
    playTime: 0,
    claimedQuests: [],
    mpPotions: 3,
    bestCombo: 0,
  }
}

export function loadSave(): PersistState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as PersistState
    if (data.version !== 1 || !data.sect || !SECTS[data.sect]) return null
    if (!data.unlockedMaps?.length) data.unlockedMaps = ['bamboo']
    if (!MAP_ORDER.includes(data.mapId)) data.mapId = 'bamboo'
    if (!data.claimedQuests) data.claimedQuests = []
    if (data.mpPotions == null) data.mpPotions = 3
    if (data.bestCombo == null) data.bestCombo = 0
    return data
  } catch {
    return null
  }
}

export function writeSave(save: PersistState): void {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save))
}

export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY)
}

export function hasSave(): boolean {
  return loadSave() !== null
}
