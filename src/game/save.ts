import { BOWS, CART_ORDER, MAP_ORDER, MERIDIAN_ORDER, MOUNTS, QINGGONG, SAVE_KEY, SECTS, WORLD_H, WORLD_W, worldSizeFor } from './data'
import { emptyArtifacts, emptyHiddens } from './relics'
import { emptyEquipment, makeStarterArmor, makeStarterWeapon } from './formulas'
import { emptyGemBag, emptySockets, ensureGems } from './gems'
import { defaultHotbar, defaultLearnedSkills, ensureSkillSave } from './skills'
import { layoutOf } from './world'
import { emptyPets, ensurePets } from './pets'
import { ensureDaily } from './events'
import { ensureForgeMats } from './forge'
import type { CartQuality, DungeonId, MeridianId, PersistState, SectId } from './types'

function emptyMeridians(): Record<MeridianId, number> {
  return { yangwei: 0, yinwei: 0, yangqiao: 0, yinqiao: 0, dai: 0, chong: 0, ren: 0, du: 0 }
}

function emptyClears(): Record<DungeonId, number> {
  return { combo: 0, maze: 0, beasts: 0 }
}

export function createNewSave(name: string, sect: SectId, portraitId = 0): PersistState {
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
    meridians: emptyMeridians(),
    realm: 'houtian',
    qinggongTier: 0,
    mountTier: 0,
    mountBlessing: 0,
    mounted: true,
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
    mountUnlocked: true,
    dailyKills: 0,
    dailyDone: false,
    talkedNpcs: [],
    learnedSkills: defaultLearnedSkills(),
    skillMastery: {},
    hotbarSkills: defaultHotbar(),
    gems: emptyGemBag(),
    sockets: emptySockets(),
    copperMen: 2,
    useCopperMan: false,
    iron: 0,
    bowTier: 0,
    bowBlessing: 0,
    bowStones: 1,
    dungeonClears: emptyClears(),
    escortQuality: 'white',
    escortRuns: 0,
    artifactId: null,
    artifacts: emptyArtifacts(),
    artifactEssence: 2,
    hiddenId: null,
    hiddenWeapons: emptyHiddens(),
    hiddenOre: 2,
    worldRev: 4,
    titleId: 'churu',
    unlockedTitles: ['churu'],
    bestRank: 99,
    portraitId,
    pets: emptyPets(),
    activePetId: 'linghu',
    luckyCrystals: 3,
    refineStones: 2,
    washStones: 2,
    upgradeStones: 1,
    dailyKey: undefined,
    dailyCounters: {},
    signInDay: 0,
    onlineSecondsToday: 0,
    onlineClaimed: [],
  }
}

function migrate(data: PersistState): PersistState {
  if (!data.name?.trim()) data.name = '無名俠客'
  if (data.level == null || data.level < 1) data.level = 1
  if (data.exp == null) data.exp = 0
  if (data.hp == null) data.hp = 160
  if (data.mp == null) data.mp = 60
  if (data.gold == null) data.gold = 80
  if (data.qi == null) data.qi = 20
  if (data.xiuwei == null) data.xiuwei = 8
  if (data.stones == null) data.stones = 0
  if (data.pills == null) data.pills = 0
  if (data.potions == null) data.potions = 3
  if (data.kills == null) data.kills = 0
  if (data.bosses == null) data.bosses = 0
  if (!data.inventory) data.inventory = []
  if (!data.equipment) data.equipment = emptyEquipment()
  else data.equipment = { ...emptyEquipment(), ...data.equipment }
  if (!data.realm) data.realm = 'houtian'
  data.qinggongTier = Math.max(0, Math.min(QINGGONG.length - 1, data.qinggongTier ?? 0))
  if (data.muted == null) data.muted = false
  if (data.playTime == null) data.playTime = 0
  if (data.autoMount == null) data.autoMount = true
  if (data.mountBlessing == null) data.mountBlessing = 0
  if (!data.unlockedMaps?.length) data.unlockedMaps = ['bamboo']
  if (!MAP_ORDER.includes(data.mapId)) data.mapId = 'bamboo'
  if (!data.claimedQuests) data.claimedQuests = []
  if (data.mpPotions == null) data.mpPotions = 3
  if (data.bestCombo == null) data.bestCombo = 0
  const spawn = layoutOf(data.mapId)
  const size = worldSizeFor(data.mapId)
  if ((data.worldRev ?? 1) < 2 && data.px != null && data.py != null) {
    data.px = Math.round(data.px * (3200 / 2240))
    data.py = Math.round(data.py * (1800 / 1260))
  }
  if ((data.worldRev ?? 1) < 3 && data.px != null && data.py != null) {
    data.px = Math.round(data.px * (WORLD_W / 3200))
    data.py = Math.round(data.py * (WORLD_H / 1800))
  }
  if ((data.worldRev ?? 1) < 4) {
    data.px = spawn.spawnX
    data.py = spawn.spawnY
  }
  if (data.px == null || data.py == null || data.px > size.w - 20 || data.py > size.h - 20) {
    data.px = spawn.spawnX
    data.py = spawn.spawnY
  }
  data.worldRev = 4
  if (data.mainQuest == null) {
    if (data.level >= 15 && data.bosses >= 3) data.mainQuest = 17
    else if (data.level >= 10) data.mainQuest = 9
    else if (data.level >= 5) data.mainQuest = 7
    else if (data.kills >= 8) data.mainQuest = 3
    else data.mainQuest = 1
    data.questAccepted = data.mainQuest > 1
  } else if (data.mainQuest === 11) {
    data.mainQuest = 17
  }
  if (data.questKills == null) data.questKills = 0
  if (data.questLooted == null) data.questLooted = false
  if (data.snakeGalls == null) data.snakeGalls = 0
  if (data.mountUnlocked == null) data.mountUnlocked = true
  data.mountUnlocked = true
  if (data.mounted == null) data.mounted = true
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
    data.hotbarSkills = ['sect-starter', 'earth-slash', 'flame-palm', 'basic-strike', null]
  }
  const mer = emptyMeridians()
  for (const id of MERIDIAN_ORDER) mer[id] = data.meridians?.[id] ?? 0
  data.meridians = mer
  ensureGems(data)
  if (data.copperMen == null) data.copperMen = 1
  if (data.useCopperMan == null) data.useCopperMan = false
  if (data.iron == null) data.iron = 0
  if (data.bowTier == null) data.bowTier = 0
  if (data.bowBlessing == null) data.bowBlessing = 0
  if (data.bowStones == null) data.bowStones = 0
  data.mountTier = Math.max(0, Math.min(MOUNTS.length - 1, data.mountTier ?? 0))
  data.bowTier = Math.max(0, Math.min(BOWS.length - 1, data.bowTier ?? 0))
  if (!data.dungeonClears) data.dungeonClears = emptyClears()
  data.dungeonClears = { ...emptyClears(), ...data.dungeonClears }
  if (!data.escortQuality || !CART_ORDER.includes(data.escortQuality as CartQuality)) data.escortQuality = 'white'
  if (data.escortRuns == null) data.escortRuns = 0
  if (data.artifactId === undefined) data.artifactId = null
  if (!data.artifacts) data.artifacts = emptyArtifacts()
  if (data.artifactEssence == null) data.artifactEssence = 1
  if (data.hiddenId === undefined) data.hiddenId = null
  if (!data.hiddenWeapons) data.hiddenWeapons = emptyHiddens()
  if (data.hiddenOre == null) data.hiddenOre = 1
  if (!data.titleId) data.titleId = 'churu'
  if (!data.unlockedTitles?.length) data.unlockedTitles = ['churu']
  if (data.bestRank == null) data.bestRank = 99
  if (data.portraitId == null) data.portraitId = 0
  ensurePets(data)
  if (data.activePetId === undefined) data.activePetId = 'linghu'
  ensureForgeMats(data)
  ensureDaily(data)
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
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save))
  } catch {
    // iOS Safari private mode / quota errors must not block entering the world.
  }
}

export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY)
}

export function hasSave(): boolean {
  return loadSave() !== null
}
