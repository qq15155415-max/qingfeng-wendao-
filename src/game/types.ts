export type SectId = 'qinglian' | 'cangming' | 'xuanyang' | 'hanshuang'
export type MapId = 'bamboo' | 'grove' | 'desert' | 'frost' | 'altar' | 'peach' | 'valley' | 'kunlun'
export type ArtifactId = 'xuanyuan' | 'pangu' | 'donghuang' | 'lianyao' | 'kunlun'
export type HiddenId = 'jinqian' | 'feihuang' | 'shuaishou' | 'meihua' | 'ziwu' | 'bingpo' | 'kongque'
export type HiddenVisualId = 'lihua' | 'kongque' | 'xiaoli' | 'bingpo' | 'jinshe'
export type SlotId = 'weapon' | 'armor' | 'helm' | 'bracer' | 'boots' | 'jade'
export type RarityId = 'white' | 'green' | 'blue' | 'purple' | 'orange' | 'red'
export type RealmId = 'houtian' | 'xiantian' | 'zongshi' | 'dazongshi'
export type MeridianId = 'yangwei' | 'yinwei' | 'yangqiao' | 'yinqiao' | 'dai' | 'chong' | 'ren' | 'du'
export type SkillShape = 'dash' | 'line' | 'nova' | 'cone' | 'blink' | 'rain' | 'strike' | 'shield'
export type PanelId =
  | 'none'
  | 'bag'
  | 'enhance'
  | 'meridian'
  | 'mount'
  | 'qinggong'
  | 'map'
  | 'martial'
  | 'dungeon'
  | 'escort'
  | 'system'
  | 'character'
  | 'artifact'
  | 'hidden'
  | 'rank'
  | 'pet'
  | 'events'
export type PetId = 'linghu' | 'baiyuan' | 'jindiao' | 'linggui' | 'huofeng'
export type CursorKind = 'default' | 'attack' | 'talk' | 'loot' | 'portal'
export type NpcMark = '' | '!' | '?'
export type QuestKind = 'talk' | 'kill' | 'enhance' | 'boss' | 'travel' | 'upgrade' | 'daily'
export type EnemySprite = 'bandit' | 'serpent' | 'golem' | 'boss' | 'dragon' | 'wolf' | 'phoenix'
export type AiState = 'idle' | 'patrol' | 'chase' | 'attack' | 'leash' | 'dead'
export type GemId = 'ruby' | 'jade' | 'sapphire' | 'topaz' | 'amethyst' | 'moonstone'
export type DungeonId = 'combo' | 'maze' | 'beasts'
export type CartQuality = 'white' | 'green' | 'blue' | 'purple' | 'gold'
export type BeastId = 'qinglong' | 'baihu' | 'zhuque' | 'xuanwu'
export type TitleId =
  | 'churu'
  | 'bairen'
  | 'lianzhan'
  | 'qijing'
  | 'jingmai'
  | 'shenbing'
  | 'shijie'
  | 'tianxia'
  | 'zongshi'
  | 'shenqi'
  | 'qijingzun'
  | 'wanren'
  | 'jujiang'
  | 'bangshang'
export type LeaderboardTab = 'power' | 'level' | 'combo' | 'mount' | 'meridian' | 'gear'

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
  art:
    | 'maps/map_bamboo.webp'
    | 'maps/map_desert.webp'
    | 'maps/map_cliff.webp'
    | 'maps/map_altar.webp'
    | 'maps/map_peach_harbor.webp'
    | 'maps/map_bamboo_valley.webp'
    | 'maps/map_kunlun_snow.webp'
    | 'maps/map_city_hd.webp'
    | 'maps/map_qingyun_city.webp'
    | 'maps/map_bamboo_forest.webp'
    | 'maps/map_taohua_valley.webp'
    | 'maps/map_flame_peak.webp'
    | 'v3/map_city_plaza.webp'
    | 'v3/map_desert_camp.webp'
    | 'v3/map_dungeon_arena.webp'
  levelMax: number
  region: string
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
  kind?: 'equip' | 'skillbook'
  skillId?: string
  enhanceTries?: number
  enhanceFails?: number
  bonusAffixes?: { key: string; value: number }[]
}

export interface PetState {
  id: PetId
  owned: boolean
  level: number
  exp: number
  rank: number
  insight: number
  aptAtk: number
  aptDef: number
  aptSpd: number
  aptHp: number
}

export type GemBag = Record<GemId, [number, number, number, number, number, number]>
export type SocketGem = { gem: GemId; lv: number } | null
export type SocketMap = Record<SlotId, SocketGem[]>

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
  audioVolume?: number
  playTime: number
  claimedQuests?: string[]
  mpPotions?: number
  bestCombo?: number
  px?: number
  py?: number
  mainQuest?: number
  questAccepted?: boolean
  questKills?: number
  questLooted?: boolean
  snakeGalls?: number
  mountUnlocked?: boolean
  dailyKills?: number
  dailyDone?: boolean
  talkedNpcs?: string[]
  learnedSkills?: Record<string, number>
  skillMastery?: Record<string, number>
  hotbarSkills?: [string | null, string | null, string | null, string | null, string | null]
  gems?: GemBag
  sockets?: SocketMap
  copperMen?: number
  useCopperMan?: boolean
  copperMenUse?: number
  meridianRev?: number
  iron?: number
  bowTier?: number
  bowBlessing?: number
  bowStones?: number
  dungeonClears?: Record<DungeonId, number>
  escortQuality?: CartQuality
  escortRuns?: number
  artifactId?: ArtifactId | null
  artifacts?: Partial<Record<ArtifactId, { awakened: boolean; star: number }>>
  artifactEssence?: number
  hiddenId?: HiddenId | null
  hiddenWeapons?: Partial<Record<string, { forged: boolean; rank: number }>>
  hiddenOre?: number
  hiddenTier?: number
  hiddenBlessing?: number
  hiddenRoses?: number
  hiddenTargets?: number
  worldRev?: number
  titleId?: TitleId
  unlockedTitles?: TitleId[]
  bestRank?: number
  portraitId?: number
  pets?: PetState[]
  activePetId?: PetId | null
  luckyCrystals?: number
  refineStones?: number
  washStones?: number
  upgradeStones?: number
  dailyKey?: string
  dailyCounters?: Record<string, number>
  signInDay?: number
  signInClaimedKey?: string
  onlineSecondsToday?: number
  onlineClaimed?: number[]
}

export interface DerivedStats {
  maxHp: number
  maxMp: number
  atk: number
  def: number
  crit: number
  dodge: number
  spd: number
  power: number
  comboAtk: number
  comboCrit: number
  comboExp: number
  comboEliteMul: number
  qiRegen: number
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
  accepted: boolean
  reward: string
  kind: QuestKind
  step: number
}

export interface MinimapDot {
  x: number
  y: number
  kind: 'mob' | 'boss' | 'npc' | 'portal' | 'player' | 'camp' | 'safe' | 'cart' | 'quest'
  label?: string
  mark?: '' | '!' | '?'
}

export interface MinimapFrame {
  mapId: MapId
  mapName: string
  mapArt: MapDef['art'] | 'v3/map_dungeon_arena.webp'
  px: number
  py: number
  facing: number
  worldW: number
  worldH: number
  dots: MinimapDot[]
  questTarget: { x: number; y: number } | null
  dungeon: boolean
}

export interface TargetFrame {
  id: number
  name: string
  level: number
  hp: number
  maxHp: number
  boss: boolean
  elite: boolean
}

export interface DialogueState {
  npcId: string
  name: string
  title: string
  portrait: string
  lines: string[]
  questTitle: string
  questDesc: string
  progress: string
  reward: string
  canAccept: boolean
  canTurnIn: boolean
  canEnhanceHint: boolean
  canShopSkills: boolean
  canEscort?: boolean
}

export interface DungeonHud {
  id: DungeonId
  name: string
  wave: number
  maxWave: number
  timeLeft: number
  stageLabel: string
}

export interface EscortHud {
  active: boolean
  quality: CartQuality
  qualityName: string
  destName: string
  wave: number
  maxWave: number
  cartHp: number
  cartMaxHp: number
  auto: boolean
}

export interface HudSnapshot {
  name: string
  sect: SectId
  sectName: string
  sectColor: string
  titleBadge: string
  titleId: TitleId
  titleName: string
  unlockedTitles: TitleId[]
  bestRank: number
  boardRanks: Record<LeaderboardTab, number>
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
  dodge: number
  spd: number
  realmName: string
  mapId: MapId
  mapName: string
  zoneName: string
  inSafeZone: boolean
  appearanceTier: 0 | 1 | 2 | 3
  unlockedMaps: MapId[]
  combo: number
  comboTimer: number
  comboMax: number
  comboTier: number
  comboLabel: string
  comboBonus: string
  autoBattle: boolean
  autoPathing: boolean
  autoQuest: boolean
  autoQuestStatus: string
  meditating: boolean
  muted: boolean
  audioVolume: number
  announceBanner: string
  mounted: boolean
  autoMount: boolean
  mountUnlocked: boolean
  mountName: string
  mountTier: number
  mountBlessing: number
  mountBlessingMax: number
  qinggongName: string
  qinggongTier: number
  stamina: number
  maxStamina: number
  skillCds: [number, number, number, number, number]
  skillMax: [number, number, number, number, number]
  skillNames: [string, string, string, string, string]
  hotbarSkills: [string | null, string | null, string | null, string | null, string | null]
  learnedSkills: Record<string, number>
  inventory: Item[]
  equipment: Record<SlotId, Item | null>
  meridians: Record<MeridianId, number>
  realm: RealmId
  kills: number
  bosses: number
  bossAlive: boolean
  bossTimer: number
  toast: string
  comboBanner: string
  dead: boolean
  savedAt: number
  px: number
  py: number
  facing: number
  worldW: number
  worldH: number
  bossName: string
  bossHp: number
  bossMaxHp: number
  logs: CombatLog[]
  quests: QuestHud[]
  minimap: MinimapDot[]
  target: TargetFrame | null
  dialogue: DialogueState | null
  cursor: CursorKind
  snakeGalls: number
  gems: GemBag
  sockets: SocketMap
  copperMen: number
  useCopperMan: boolean
  copperMenUse: number
  iron: number
  bowTier: number
  bowBlessing: number
  bowBlessingMax: number
  bowStones: number
  bowName: string
  artifactId: ArtifactId | null
  artifacts: Partial<Record<ArtifactId, { awakened: boolean; star: number }>>
  artifactEssence: number
  artifactName: string
  hiddenId: HiddenId | null
  hiddenWeapons: Partial<Record<HiddenId, { forged: boolean; rank: number }>>
  hiddenOre: number
  hiddenName: string
  hiddenTier: number
  hiddenBlessing: number
  hiddenRoses: number
  hiddenTargets: number
  upgradeDots: {
    character: boolean
    bag: boolean
    meridian: boolean
    mount: boolean
    artifact: boolean
    hidden: boolean
    martial: boolean
    enhance: boolean
    pet: boolean
    events: boolean
  }
  dungeon: DungeonHud | null
  escort: EscortHud | null
  escortQuality: CartQuality
  dungeonClears: Record<DungeonId, number>
  portraitId: number
  pets: PetState[]
  activePetId: PetId | null
  luckyCrystals: number
  refineStones: number
  washStones: number
  upgradeStones: number
  dailyKey: string
  dailyCounters: Record<string, number>
  signInDay: number
  signInClaimed: boolean
  onlineSecondsToday: number
  onlineClaimed: number[]
  eventsDot: boolean
}

export interface FloatText {
  x: number
  y: number
  vy: number
  life: number
  max?: number
  text: string
  color: string
  size: number
  crit?: boolean
}

export interface ImpactFx {
  x: number
  y: number
  life: number
  max: number
  crit: boolean
  color: string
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
  homeX: number
  homeY: number
  campId: string
  hp: number
  maxHp: number
  atk: number
  def: number
  spd: number
  radius: number
  boss: boolean
  elite: boolean
  level: number
  color: string
  accent: string
  attackCd: number
  skillCd: number
  hitFlash: number
  flinch?: number
  slow: number
  poison?: number
  bleed?: number
  burn?: number
  stun?: number
  alive: boolean
  facing: number
  faceRight: boolean
  sprite: EnemySprite
  aggro: boolean
  ai: AiState
  patrolX: number
  patrolY: number
  idleTimer: number
  respawn: number
  tagged: boolean
  beast?: BeastId
  aura?: string
  noRespawn?: boolean
  escortBandit?: boolean
  dying?: number
  attackAnim?: number
  lean?: number
}

export interface LootDrop {
  id: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  settled: boolean
  kind:
    | 'item'
    | 'gold'
    | 'qi'
    | 'stone'
    | 'pill'
    | 'potion'
    | 'mpPotion'
    | 'gall'
    | 'mountPill'
    | 'skillbook'
    | 'gem'
    | 'copper'
    | 'bowstone'
    | 'iron'
  item?: Item
  amount: number
  rarity: RarityId
  life: number
  label: string
  gem?: GemId
  gemLv?: number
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
  bow?: boolean
  hidden?: boolean
  hiddenId?: HiddenId
  poison?: boolean
  bleed?: boolean
  pet?: boolean
  visualOnly?: boolean
  curve?: number
  age?: number
}

export interface Telegraph {
  x: number
  y: number
  radius: number
  life: number
  max: number
  damage: number
  color?: string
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

export type SkillFxKind =
  | 'blade'
  | 'fire'
  | 'ice'
  | 'shield'
  | 'seal'
  | 'crescent'
  | 'cross'
  | 'whirl'
  | 'beams'
  | 'firedragon'
  | 'lightning'
  | 'frost'
  | 'swordrain'
  | 'shock'
  | 'lotus'
  | 'needle'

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

export interface SlashVfx {
  sheet: 0 | 1 | 2 | 3
  x: number
  y: number
  facing: number
  life: number
  max: number
  scale: number
  tint: string
  flip: boolean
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
  kind: 'pillar' | 'tree' | 'lantern' | 'pavilion' | 'archway'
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

export interface HoofFx {
  kind: 'scorch' | 'wisp' | 'spark' | 'shimmer'
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  phase: number
  curl: number
}

export interface NpcActor {
  id: string
  name: string
  title: string
  x: number
  y: number
  portrait: string
  role: 'chief' | 'smith' | 'mount' | 'lore' | 'daily' | 'escort'
  faceRight: boolean
  sect: SectId
}

export interface PortalActor {
  id: string
  x: number
  y: number
  dest: MapId
  label: string
  recLevel: number
}

export interface JianghuActor {
  id: number
  name: string
  title: string
  sect: SectId
  x: number
  y: number
  destX: number
  destY: number
  faceRight: boolean
  mounted: boolean
  mountTier: number
  attackAnim: number
  targetId: number
  wait: number
  level: number
  speed: number
  gait: number
}

export interface DestRing {
  x: number
  y: number
  life: number
}

export interface ZoneDef {
  id: string
  name: string
  kind: 'safe' | 'camp' | 'boss'
  x: number
  y: number
  radius: number
}

export interface CampDef {
  id: string
  name: string
  x: number
  y: number
  radius: number
  count: number
  mobName: string
  sprite: EnemySprite
  elite?: boolean
}

export interface NpcDef {
  id: string
  name: string
  title: string
  x: number
  y: number
  portrait: string
  role: NpcActor['role']
  sect: SectId
}

export interface PortalDef {
  id: string
  x: number
  y: number
  dest: MapId
  recLevel: number
}

export interface SafeEllipseDef {
  x: number
  y: number
  rx: number
  ry: number
}

export interface MapLayout {
  spawnX: number
  spawnY: number
  safeName: string
  zones: ZoneDef[]
  camps: CampDef[]
  npcs: NpcDef[]
  portals: PortalDef[]
  roads: { x: number; y: number }[][]
  boss: { name: string; x: number; y: number }
  safeEllipse?: SafeEllipseDef | null
}

export interface PendingAction {
  kind: 'npc' | 'attack' | 'loot' | 'portal' | 'move'
  id?: number | string
  x: number
  y: number
}

export interface DungeonRun {
  id: DungeonId
  wave: number
  maxWave: number
  timeLeft: number
  returnMap: MapId
  returnX: number
  returnY: number
  viewMap: MapId
  spawnX: number
  spawnY: number
}

export interface EscortRun {
  quality: CartQuality
  cartX: number
  cartY: number
  cartHp: number
  cartMaxHp: number
  destMap: MapId
  destX: number
  destY: number
  wave: number
  maxWave: number
  traveled: number
  auto: boolean
}
