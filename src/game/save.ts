import { MAP_ORDER, SAVE_KEY, SECTS } from './data'
import { emptyEquipment, makeStarterArmor, makeStarterWeapon } from './formulas'
import { defaultHotbar, defaultLearnedSkills, ensureSkillSave } from './skills'
import { layoutOf } from './world'
import type { PersistState, SectId } from './types'

export function createNewSave(name: string, sect: SectId): PersistState {
  const def = SECTS[sect]
  const spawn = layoutOf('bamboo')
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
    stones: 6,
    pills: 1,
    potions: 5,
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
    mounted: false,
    autoMount: true,
    muted: false,
    playTime: 0,
    claimedQuests: [],
    mpPotions: 4,
    bestCombo: 0,
    px: spawn.spawnX,
    py: spawn.spawnY,
    mainQuest: 1,
    questAccepted: false,
    questKills: 0,
    questLooted: false,
    snakeGalls: 0,
    mountUnlocked: false,
    dailyKills: 0,
    dailyDone: false,
    talkedNpcs: [],
    learnedSkills: defaultLearnedSkills(),
    skillMastery: {},
    hotbarSkills: defaultHotbar(),
  }
}

function migrate(data: PersistState): PersistState {
  if (!data.unlockedMaps?.length) data.unlockedMaps = ['bamboo']
  if (!MAP_ORDER.includes(data.mapId)) data.mapId = 'bamboo'
  if (!data.claimedQuests) data.claimedQuests = []
  if (data.mpPotions == null) data.mpPotions = 3
  if (data.bestCombo == null) data.bestCombo = 0
  const spawn = layoutOf(data.mapId)
  if (data.px == null || data.py == null) {
    data.px = spawn.spawnX
    data.py = spawn.spawnY
  }
  if (data.mainQuest == null) {
    if (data.level >= 15 && data.bosses >= 3) data.mainQuest = 11
    else if (data.level >= 10) data.mainQuest = 9
    else if (data.level >= 5) data.mainQuest = 7
    else if (data.kills >= 8) data.mainQuest = 3
    else data.mainQuest = 1
    data.questAccepted = data.mainQuest > 1
  }
  if (data.questKills == null) data.questKills = 0
  if (data.questLooted == null) data.questLooted = false
  if (data.snakeGalls == null) data.snakeGalls = 0
  if (data.mountUnlocked == null) data.mountUnlocked = data.mountTier > 0 || data.mounted || (data.mainQuest ?? 1) >= 4
  if (!data.mountUnlocked) data.mounted = false
  if (data.dailyKills == null) data.dailyKills = 0
  if (data.dailyDone == null) data.dailyDone = false
  if (!data.talkedNpcs) data.talkedNpcs = []
  if (data.questAccepted == null) data.questAccepted = false
  const hadSkills = !!data.learnedSkills
  ensureSkillSave(data, !hadSkills)
  if (!hadSkills) {
    data.learnedSkills = {
      ...defaultLearnedSkills(),
      'flame-palm': 1,
      'earth-slash': 1,
      'vajra-shield': 1,
    }
    data.hotbarSkills = ['sect-starter', 'earth-slash', 'flame-palm', 'basic-strike']
  }
  return data
}

export function loadSave(): PersistState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as PersistState
    if (data.version !== 1 || !data.sect || !SECTS[data.sect]) return null
    return migrate(data)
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
