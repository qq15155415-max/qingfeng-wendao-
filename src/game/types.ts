export type SectId = 'qinglian' | 'cangming' | 'xuanyang' | 'hanshuang'
export type MapId = 'bamboo' | 'desert' | 'frost' | 'altar'
export type SlotId = 'weapon' | 'armor' | 'helm' | 'bracer' | 'boots' | 'jade'
export type RarityId = 'white' | 'green' | 'blue' | 'purple' | 'orange' | 'red'
export type RealmId = 'houtian' | 'xiantian' | 'zongshi' | 'dazongshi'
export type MeridianId = 'ren' | 'du' | 'chong' | 'dai'
export type SkillShape = 'dash' | 'line' | 'nova' | 'cone' | 'blink' | 'rain'
export type PanelId =
  | 'none'
  | 'bag'
  | 'enhance'
  | 'meridian'
  | 'mount'
  | 'qinggong'
  | 'map'
  | 'system'

export interface SkillDef {
  id: string
  name: string
  desc: string
  cd: number
  mp: number
  mul: number
  shape: SkillShape
  radius: number
  color: string
}

export interface SectDef {
  id: SectId
  name: string
  title: string
  desc: string
  weapon: string
  color: string
  accent: string
  robe: string
  hp: number
  atk: number
  def: number
  crit: number
  spd: number
  comboNames: [string, string, string]
  skills: [SkillDef, SkillDef, SkillDef]
}

export interface MapDef {
  id: MapId
  name: string
  desc: string
  unlockLevel: number
  sky: [string, string]
  ground: [string, string]
  fog: string
  enemies: string[]
  boss: string
  art: 'maps/map_bamboo.webp' | 'maps/map_desert.webp' | 'maps/map_cliff.webp' | 'maps/map_altar.webp'
}

export interface Item {
  id: string
  name: string
  slot: SlotId
  rarity: RarityId
  level: number
  enhance: number
  atk: number
  def: number
  hp: number
  crit: number
}

export interface PersistState {
  version: 1
  name: string
  sect: SectId
  level: number
  exp: number
  hp: number
  mp: number
  gold: number
  qi: number
  xiuwei: number
  stones: number
  pills: number
  potions: number
  kills: number
  bosses: number
  mapId: MapId
  unlockedMaps: MapId[]
  inventory: Item[]
  equipment: Record<SlotId, Item | null>
  meridians: Record<MeridianId, number>
  realm: RealmId
  qinggongTier: number
  mountTier: number
  mountBlessing: number
  mounted: boolean
  autoMount: boolean
  muted: boolean
  playTime: number
  claimedQuests?: string[]
  mpPotions?: number
  bestCombo?: number
}

export interface DerivedStats {
  maxHp: number
  maxMp: number
  atk: number
  def: number
  crit: number
  spd: number
  power: number
  comboAtk: number
  comboCrit: number
  comboExp: number
}

export interface CombatLog {
  id: number
  text: string
  tone: 'info' | 'loot' | 'combat' | 'quest'
}

export interface QuestHud {
  id: string
  title: string
  desc: string
  progress: number
  need: number
  done: boolean
  claimed: boolean
  reward: string
}

export interface MinimapDot {
  x: number
  y: number
  boss: boolean
}

export interface HudSnapshot {
  name: string
  sect: SectId
  sectName: string
  sectColor: string
  titleBadge: string
  level: number
  exp: number
  expNeed: number
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  gold: number
  qi: number
  xiuwei: number
  stones: number
  pills: number
  potions: number
  mpPotions: number
  power: number
  atk: number
  def: number
  crit: number
  realmName: string
  mapId: MapId
  mapName: string
  unlockedMaps: MapId[]
  combo: number
  comboTimer: number
  comboMax: number
  comboTier: number
  comboLabel: string
  autoBattle: boolean
  meditating: boolean
  muted: boolean
  mounted: boolean
  autoMount: boolean
  mountName: string
  mountTier: number
  mountBlessing: number
  mountBlessingMax: number
  qinggongName: string
  qinggongTier: number
  stamina: number
  maxStamina: number
  skillCds: [number, number, number]
  skillMax: [number, number, number]
  skillNames: [string, string, string]
  inventory: Item[]
  equipment: Record<SlotId, Item | null>
  meridians: Record<MeridianId, number>
  realm: RealmId
  kills: number
  bosses: number
  wave: number
  bossAlive: boolean
  toast: string
  dead: boolean
  savedAt: number
  px: number
  py: number
  worldW: number
  worldH: number
  bossName: string
  bossHp: number
  bossMaxHp: number
  logs: CombatLog[]
  quests: QuestHud[]
  minimap: MinimapDot[]
}

export interface FloatText {
  x: number
  y: number
  vy: number
  life: number
  text: string
  color: string
  size: number
  crit?: boolean
}

export interface Particle {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  max: number
  size: number
  color: string
}

export interface Enemy {
  id: number
  name: string
  x: number
  y: number
  hp: number
  maxHp: number
  atk: number
  def: number
  spd: number
  radius: number
  boss: boolean
  color: string
  accent: string
  attackCd: number
  skillCd: number
  hitFlash: number
  slow: number
  alive: boolean
  facing: number
  faceRight: boolean
  sprite: 'bandit' | 'serpent' | 'golem' | 'boss'
}

export interface LootDrop {
  id: number
  x: number
  y: number
  kind: 'item' | 'gold' | 'qi' | 'stone' | 'pill' | 'potion'
  item?: Item
  amount: number
  rarity: RarityId
  life: number
}

export interface Projectile {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  radius: number
  damage: number
  color: string
  fromPlayer: boolean
  slow?: number
}

export interface Telegraph {
  x: number
  y: number
  radius: number
  life: number
  max: number
  damage: number
}

export interface Afterimage {
  x: number
  y: number
  z: number
  facing: number
  faceRight: boolean
  life: number
  color: string
}

export type SkillFxKind = 'blade' | 'fire' | 'ice' | 'shield' | 'seal'

export interface SkillFx {
  kind: SkillFxKind
  x: number
  y: number
  facing: number
  life: number
  max: number
  size: number
  rot: number
  spin: number
}

export interface BrushPop {
  x: number
  y: number
  text: string
  life: number
  max: number
  color: string
}

export interface WorldProp {
  kind: 'pillar' | 'tree' | 'lantern'
  x: number
  y: number
  scale: number
}

export interface AmbientMote {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
  rot: number
  spin: number
}

export interface MountTrail {
  x: number
  y: number
  life: number
  color: string
  size: number
}
