import { GameAudio } from './audio'
import {
  AGGRO_RADIUS,
  BAG_CAP,
  BOSS_RESPAWN,
  BEAST_ORDER,
  BEASTS,
  BOW_BLESSING_MAX,
  BOWS,
  BOW_STONE_PRICE,
  CART_MUL,
  CART_NAMES,
  COMBO_TIERS,
  COMBO_WINDOW,
  COPPER_MAN_PRICE,
  DUNGEONS,
  ESCORT_REFRESH_COST,
  GEM_NAMES,
  GEM_ORDER,
  GEM_PRICE,
  LEASH_RADIUS,
  MAP_ORDER,
  MAPS,
  MELEE_RANGE,
  MERIDIAN_NAMES,
  MERIDIAN_NODES,
  MOUNT_ADVANCE_COST,
  COPPER_MAN_MAX,
  SLOT_ORDER,
  MOB_RESPAWN_MAX,
  MOB_RESPAWN_MIN,
  MOUNT_BLESSING_MAX,
  MOUNTS,
  QINGGONG,
  REALM_NAMES,
  REALM_ORDER,
  SECTS,
  SKILL_RANGE,
  worldSizeFor,
} from './data'
import {
  bowChance,
  clamp,
  comboTier,
  computeStats,
  dist,
  emptyEquipment,
  enhanceCost,
  expNeed,
  meridianChance,
  meridianCost,
  mountChance,
  pick,
  rand,
  realmNeed,
  totalMeridian,
} from './formulas'
import { addGem, ensureGems, firstOpenSocket, synthesizeGems, synthesizeGemOnce, takeGem } from './gems'
import { makeItem, rollRarity, sectWeaponName, strongerThanEquipped } from './loot'
import {
  BASIC_STRIKE_ID,
  MAX_SKILL_RANK,
  SECT_STARTER_ID,
  ensureSkillSave,
  isLearned,
  isSkillBook,
  makeSkillBook,
  martialById,
  passiveBonuses,
  pickDropSkill,
  rankLabel,
  scaledSkill,
  skillRank,
  upgradeCost,
} from './skills'
import {
  DAILY_QUEST,
  MAIN_QUEST_END,
  activeQuestHud,
  autoQuestPlan,
  currentMain,
  dialogueFor,
  grantQuestRewards,
  isQuestDone,
  maxEnhance,
  nextMapHop,
  npcMark,
  npcMatchesKey,
  questViews,
  resolveNpcTarget,
  titleBadge,
} from './quests'
import { bestPlayerRank, buildLeaderboard } from './leaderboard'
import { equippedTitle, TITLES, titleUnlocked, unlockedTitles } from './titles'
import {
  ARTIFACTS,
  HIDDENS,
  HIDDEN_BREAKTHROUGHS,
  HIDDEN_GRID,
  HIDDEN_ICD,
  HIDDEN_ORDER,
  HIDDEN_VISUAL,
  artifactStarCost,
  hiddenBreakthroughChance,
  hiddenByTier,
} from './relics'
import { gaitMoving, makeRibbons, stepRibbon } from './animator'
import { slashLife } from './slashVfx'
import { dustColors } from './gearLook'
import {
  findPath,
  isBlocked,
  isWalkable,
  nearestWalkable,
  obstaclesFor,
  occlusionProps,
  resolveMove,
  snapLootPosition,
  type Rect,
} from './nav'
import { drawWorld } from './render'
import { writeSave } from './save'
import { computeHeroAppearanceTier } from './heroAppearance'
import { HERO_ATTACK_POSE_SEC } from './handpaintedAnims'
import { inSafeEllipse } from './mapSpace'
import {
  clampCamZoom,
  defaultCamZoom,
  readStoredCamZoom,
  writeStoredCamZoom,
  CAM_ZOOM_STEP,
} from './cameraZoom'
import { procDuration, volleyDuration, type RelicFx } from './relicVfx'
import {
  createOcclusionPieces,
  southPaifangStand,
  tickOcclusionFades,
  type OcclusionPiece,
} from './mapOcclusion'
import {
  PETS,
  ensurePets,
  feedCost,
  petById,
  petExpNeed,
  rankCost,
} from './pets'
import {
  ENHANCE_TRY_CAP,
  LUCKY_MAX,
  applyAffixes,
  enhanceTries,
  findGear,
  forgeEnhanceChance,
  forgeEnhanceCost,
  gemSynthChance,
  nextRarity,
  removeGear,
  resetAffixChance,
  resetEnhanceChance,
  rollAffixes,
} from './forge'
import {
  ONLINE_MILESTONES,
  SIGNIN_REWARDS,
  bumpDaily,
  dailyCount,
  ensureDaily,
  eventUnlocked,
  eventsNeedDot,
  isChestHour,
  isDoubleExpHour,
  isWorldBossHour,
  TODAY_EVENTS,
  DUNGEON_EVENTS,
} from './events'
import { JIANGHU_NAMES, layoutOf, portalLabel } from './world'
import type {
  Afterimage,
  AmbientMote,
  BrushPop,
  CartQuality,
  CombatLog,
  CursorKind,
  DerivedStats,
  DestRing,
  DungeonId,
  DungeonRun,
  Enemy,
  EscortRun,
  FloatText,
  GemId,
  HudSnapshot,
  ImpactFx,
  Item,
  JianghuActor,
  LootDrop,
  ArtifactId,
  HiddenId,
  MapId,
  MeridianId,
  MinimapFrame,
  HoofFx,
  MountTrail,
  NpcActor,
  Particle,
  PendingAction,
  PersistState,
  PortalActor,
  Projectile,
  RarityId,
  SkillFx,
  SkillFxKind,
  SlashVfx,
  SlotId,
  Telegraph,
  TitleId,
  WorldProp,
  PetId,
} from './types'

interface InputState {
  mx: number
  my: number
  attack: boolean
  skill: number
  qinggong: boolean
  potion: boolean
  mpPotion: boolean
  loot: boolean
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

const RARITY_MARK: Record<RarityId, string> = {
  white: '白',
  green: '綠',
  blue: '藍',
  purple: '紫',
  orange: '橙',
  red: '橙',
}

export class GameEngine {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  save: PersistState
  audio = new GameAudio()
  stats: DerivedStats
  running = false
  last = 0
  accHud = 0
  saveTimer = 0
  toast = ''
  toastLife = 0
  savedAt = 0
  dead = false
  reviveTimer = 0
  time = 0
  hitStop = 0
  hitStopCd = 0
  camPunchX = 0
  camPunchY = 0
  camPunchVX = 0
  camPunchVY = 0
  camPunchLife = 0
  lastHitSfx = 0
  lastPathAt = 0
  lastPathCell = ''

  px = 1120
  py = 780
  facing = 0
  faceRight = true
  z = 0
  attackCd = 0
  comboStep = 0
  attackAnim = 0
  skillCd: [number, number, number, number, number] = [0, 0, 0, 0, 0]
  iframe = 0
  qgTime = 0
  qgDur = 0.34
  qgDx = 0
  qgDy = 0
  qgGhostAcc = 0
  stamina = 100
  hitFlash = 0
  shake = 0
  moving = false
  moveBlend = 0
  moveSpeed = 0
  moveVx = 0
  moveVy = 0
  runAnim = 0
  gallopAnim = 0
  mountFrame = 0
  walkFrame = 0
  mountFlash = 0
  gearFlash = 0
  stridePhase = 0
  appearancePulse = 0
  lastAppearanceTier: 0 | 1 | 2 | 3 | -1 = -1
  wasInSafeZone: boolean | null = null
  faceBlend = 1
  ribbons: { x: number; y: number; px: number; py: number }[][] = []
  lastFootContact = 0
  footDustAcc = 0

  combo = 0
  comboTimer = 0
  autoBattle = false
  autoPathing = false
  autoQuest = false
  autoQuestStatus = ''
  autoQuestWatch = 0
  autoQuestWatchX = 0
  autoQuestWatchY = 0
  autoQuestWatchKey = ''
  autoQuestWatchDist = 0
  autoQuestWatchHp = 0
  autoPathStuckT = 0
  autoPathStuckX = 0
  autoPathStuckY = 0
  autoPathDetourSign = 1
  meditating = false
  nextId = 1
  bossTimer = 0
  portalLock = 0
  dungeon: DungeonRun | null = null
  escort: EscortRun | null = null
  bowHits = 0
  mountShield = 0
  mountDefBuff = 0
  artifactHits = 0
  hiddenHits = 0
  artifactProcCd = 0
  hiddenProcCd = 0
  hiddenFlash = 0
  rankToastCd = 0
  levelUpFx = 0
  comboBanner = ''
  comboBannerLife = 0
  announceBanner = ''
  announceBannerLife = 0

  enemies: Enemy[] = []
  npcs: NpcActor[] = []
  portals: PortalActor[] = []
  jianghu: JianghuActor[] = []
  loot: LootDrop[] = []
  particles: Particle[] = []
  floats: FloatText[] = []
  projectiles: Projectile[] = []
  telegraphs: Telegraph[] = []
  afterimages: Afterimage[] = []
  skillFx: SkillFx[] = []
  slashFxList: SlashVfx[] = []
  relicFx: RelicFx[] = []
  previewArtifactId: ArtifactId | null = null
  previewHiddenId: HiddenId | null = null
  occlusionPieces: OcclusionPiece[] = []
  relicFxHold = 0
  peacockBloom = 0
  brushPops: BrushPop[] = []
  props: WorldProp[] = []
  ambient: AmbientMote[] = []
  mountTrails: MountTrail[] = []
  hoofFx: HoofFx[] = []
  hoofStrike = [0, 0, 0, 0]
  hoofIdleAcc = 0
  petX = 0
  petY = 0
  petFaceRight = true
  petAtkCd = 0
  petDash = 0
  eventChestsReady = false
  worldBossReady = false
  logs: CombatLog[] = []
  destRing: DestRing | null = null
  pathWaypoints: { x: number; y: number }[] = []
  impacts: ImpactFx[] = []
  obstacles: Rect[] = []
  lootPickupId: number | null = null
  lootStuckTime = 0
  lootStuckDist = 0
  lootRepathCd = 0

  targetId: number | null = null
  pending: PendingAction | null = null
  dialogueNpc: NpcActor | null = null
  hoverCursor: CursorKind = 'default'
  mouseWorld = { x: 1120, y: 780 }
  queuedSkill = -2

  input: InputState = {
    mx: 0,
    my: 0,
    attack: false,
    skill: -1,
    qinggong: false,
    potion: false,
    mpPotion: false,
    loot: false,
  }
  joyX = 0
  joyY = 0
  keys = new Set<string>()
  pointerTarget: { x: number; y: number } | null = null
  camX = 0
  camY = 0
  camZoom = 1
  userCamZoom: number | null = null
  viewW = 800
  viewH = 600
  dpr = 1
  raf = 0
  onHud: ((snap: HudSnapshot) => void) | null = null

  constructor(canvas: HTMLCanvasElement, save: PersistState) {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('無法建立畫布')
    this.canvas = canvas
    this.ctx = ctx
    this.save = save
    this.audio.setMuted(!!save.muted)
    this.audio.setVolume(save.audioVolume ?? 1)
    if (!this.save.equipment) this.save.equipment = emptyEquipment()
    else this.save.equipment = { ...emptyEquipment(), ...this.save.equipment }
    this.save.qinggongTier = Math.max(0, Math.min(QINGGONG.length - 1, this.save.qinggongTier ?? 0))
    ensureSkillSave(this.save)
    ensureGems(this.save)
    ensurePets(this.save)
    ensureDaily(this.save)
    this.petX = this.save.px ?? 1120
    this.petY = this.save.py ?? 780
    this.userCamZoom = readStoredCamZoom()
    this.stats = computeStats(save, 0)
    this.save.hp = clamp(this.save.hp ?? 1, 1, this.stats.maxHp)
    this.save.mp = clamp(this.save.mp ?? 0, 0, this.stats.maxMp)
    this.syncTitlesAndRanks()
    this.stamina = (QINGGONG[this.save.qinggongTier] ?? QINGGONG[0]!).stamina
    const layout = layoutOf(this.save.mapId)
    this.px = save.px ?? layout.spawnX
    this.py = save.py ?? layout.spawnY
    this.petX = this.px - 28
    this.petY = this.py + 10
    this.mouseWorld = { x: this.px, y: this.py }
    this.loadMapActors()
    this.ribbons = makeRibbons(this.px, this.py)
    this.pushLog(`踏入${MAPS[this.save.mapId].name}，江湖路遠。`, 'info')
    this.exposeDebug()
  }

  viewMapId(): MapId {
    return this.dungeon?.viewMap ?? this.save.mapId
  }

  worldW(): number {
    return worldSizeFor(this.viewMapId(), !!this.dungeon).w
  }

  worldH(): number {
    return worldSizeFor(this.viewMapId(), !!this.dungeon).h
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.last = performance.now()
    const loop = (t: number) => {
      if (!this.running) return
      const dt = clamp((t - this.last) / 1000, 0, 0.05)
      this.last = t
      this.update(dt)
      this.draw()
      this.raf = requestAnimationFrame(loop)
    }
    this.raf = requestAnimationFrame(loop)
    this.emitHud()
  }

  stop(): void {
    this.running = false
    cancelAnimationFrame(this.raf)
    this.audio.setGallop(false)
    this.persist()
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.viewW = Math.max(320, rect.width)
    this.viewH = Math.max(320, rect.height)
    this.canvas.width = Math.floor(this.viewW * this.dpr)
    this.canvas.height = Math.floor(this.viewH * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.syncCamZoom()
  }

  worldViewW(): number {
    return this.viewW / Math.max(0.2, this.camZoom)
  }

  worldViewH(): number {
    return this.viewH / Math.max(0.2, this.camZoom)
  }

  syncCamZoom(): void {
    const target = this.userCamZoom ?? defaultCamZoom(this.viewW)
    this.camZoom = clampCamZoom(target, this.viewW, this.viewH, this.worldW(), this.worldH())
  }

  setCamZoom(zoom: number, persist = true): void {
    this.userCamZoom = zoom
    this.syncCamZoom()
    if (persist) writeStoredCamZoom(this.camZoom)
    this.updateCamera(1)
  }

  nudgeCamZoom(dir: number): void {
    this.setCamZoom(this.camZoom + dir * CAM_ZOOM_STEP)
    this.audio.ui()
  }

  setMove(mx: number, my: number): void {
    this.joyX = mx
    this.joyY = my
    if (Math.hypot(mx, my) > 0.15) {
      this.pointerTarget = null
      this.pending = null
      this.autoPathing = false
      this.meditating = false
      this.pauseAutoQuest('自動任務已暫停')
    }
  }

  pressAttack(): void {
    this.input.attack = true
    this.queuedSkill = -1
    this.meditating = false
  }

  pressSkill(i: number): void {
    this.input.skill = i
    this.queuedSkill = i
    this.meditating = false
  }

  pressQinggong(): void {
    this.input.qinggong = true
    this.meditating = false
  }

  pressPotion(): void {
    this.input.potion = true
  }

  pressMpPotion(): void {
    this.input.mpPotion = true
  }

  pressLoot(): void {
    this.input.loot = true
  }

  cycleTarget(): void {
    const living = this.enemies
      .filter((e) => e.alive)
      .sort((a, b) => dist(a.x, a.y, this.px, this.py) - dist(b.x, b.y, this.px, this.py))
    if (!living.length) {
      this.targetId = null
      return
    }
    const idx = living.findIndex((e) => e.id === this.targetId)
    const next = living[(idx + 1) % living.length]!
    this.lockTarget(next)
  }

  hoverWorld(x: number, y: number): void {
    this.mouseWorld = { x, y }
    this.hoverCursor = this.pickCursor(x, y)
    this.canvas.style.cursor = cursorCss(this.hoverCursor)
  }

  clickWorld(x: number, y: number): void {
    this.mouseWorld = { x, y }
    this.meditating = false
    this.autoPathing = false
    this.pauseAutoQuest('自動任務已暫停')
    const loot = this.loot.find((d) => d.settled && dist(d.x, d.y, x, y) < 42)
    if (loot) {
      this.beginLootPickup(loot)
      return
    }
    const npc = this.npcs.find((n) => dist(n.x, n.y, x, y) < 42)
    if (npc) {
      this.pending = { kind: 'npc', id: npc.id, x: npc.x, y: npc.y }
      this.setPath(npc.x, npc.y + 18)
      this.destRing = { x: npc.x, y: npc.y, life: 0.8 }
      if (dist(npc.x, npc.y, this.px, this.py) < 70) this.openDialogue(npc)
      return
    }
    const portal = this.portals.find((p) => dist(p.x, p.y, x, y) < 72)
    if (portal) {
      this.pending = { kind: 'portal', id: portal.id, x: portal.x, y: portal.y }
      this.setPath(portal.x, portal.y)
      this.destRing = { x: portal.x, y: portal.y, life: 0.8 }
      return
    }
    const enemy = this.enemyAt(x, y)
    if (enemy) {
      if (this.targetId === enemy.id) {
        this.pending = { kind: 'attack', id: enemy.id, x: enemy.x, y: enemy.y }
        this.queuedSkill = -1
        this.setPath(enemy.x, enemy.y)
      } else {
        this.lockTarget(enemy)
      }
      return
    }
      this.pending = { kind: 'move', x, y }
    this.setPath(x, y)
    this.destRing = { x, y, life: 0.9 }
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return { x: sx / this.camZoom + this.camX, y: sy / this.camZoom + this.camY }
  }

  worldToScreen(x: number, y: number): { x: number; y: number } {
    return { x: (x - this.camX) * this.camZoom, y: (y - this.camY) * this.camZoom }
  }

  toggleAuto(): void {
    this.pauseAutoQuest('自動任務已暫停')
    this.autoBattle = !this.autoBattle
    if (this.autoBattle) {
      this.meditating = false
      this.autoPathing = false
    }
    this.note(this.autoBattle ? '掛機開啟：鎖定營地妖邪、施展武學、拾取戰利品' : '掛機關閉')
    this.audio.ui()
  }

  toggleAutoQuest(): void {
    if (this.autoQuest) {
      this.pauseAutoQuest('自動任務已暫停')
      this.audio.ui()
      return
    }
    this.startAutoQuest()
  }

  startAutoQuest(): void {
    if (this.dungeon) this.exitDungeon(false)
    this.autoQuest = true
    this.meditating = false
    this.dialogueNpc = null
    this.autoBattle = false
    this.autoPathing = true
    this.resetAutoQuestWatch()
    if (this.save.mountUnlocked && this.save.autoMount) {
      this.save.mounted = true
      this.refreshStatsSoft()
    }
    const plan = autoQuestPlan(this.save)
    this.autoQuestStatus = plan?.status ?? '自動任務 · 追蹤中'
    this.note(this.autoQuestStatus)
    this.pushLog('開啟一鍵自動任務', 'quest')
    this.audio.ui()
  }

  pauseAutoQuest(reason = '自動任務已暫停'): void {
    if (!this.autoQuest) return
    this.autoQuest = false
    this.autoBattle = false
    this.autoPathing = false
    this.autoQuestStatus = ''
    this.resetAutoQuestWatch()
    this.pending = null
    this.note(reason)
  }

  clickMinimap(x: number, y: number): void {
    this.meditating = false
    this.autoPathing = false
    this.pauseAutoQuest('自動任務已暫停')
    const gx = clamp(x, 24, this.worldW() - 24)
    const gy = clamp(y, 24, this.worldH() - 24)
    this.pending = { kind: 'move', x: gx, y: gy }
    this.setPath(gx, gy)
    this.destRing = { x: gx, y: gy, life: 0.9 }
  }

  minimapFrame(): MinimapFrame {
    const plan = autoQuestPlan(this.save)
    let questTarget: { x: number; y: number } | null = null
    if (plan) {
      if (plan.mapId !== this.save.mapId && !this.dungeon) {
        const hop = nextMapHop(this.save.mapId, plan.mapId)
        const portal = this.portals.find((p) => p.dest === hop) ?? this.portals[0]
        if (portal) questTarget = { x: portal.x, y: portal.y }
      } else {
        questTarget = { x: plan.x, y: plan.y }
      }
    }
    return {
      mapId: this.viewMapId(),
      mapName: this.dungeon ? DUNGEONS[this.dungeon.id].name : MAPS[this.save.mapId].name,
      mapArt: this.dungeon ? 'v3/map_dungeon_arena.webp' : MAPS[this.viewMapId()].art,
      px: this.px,
      py: this.py,
      facing: this.facing,
      worldW: this.worldW(),
      worldH: this.worldH(),
      dots: this.minimapDots(),
      questTarget,
      dungeon: !!this.dungeon,
    }
  }

  toggleMeditate(): void {
    if (this.autoBattle) {
      this.note('掛機中無法打坐')
      return
    }
    if (this.dungeon) {
      this.note('副本之中殺機四伏，無法打坐')
      return
    }
    this.meditating = !this.meditating
    if (this.meditating) {
      this.pointerTarget = null
      this.pending = null
      this.pauseAutoQuest('自動任務已暫停')
    }
    const town = this.inSafeZone(this.px, this.py)
    this.note(this.meditating ? (town ? '於村鎮打坐，真氣加倍凝聚' : '開始打坐，真氣緩緩凝聚') : '結束打坐')
    this.audio.ui()
  }

  toggleMute(): void {
    this.save.muted = !this.save.muted
    this.audio.setMuted(this.save.muted)
    this.persist()
  }

  setAudioVolume(volume: number): void {
    this.save.audioVolume = Math.max(0, Math.min(1, volume))
    this.audio.setVolume(this.save.audioVolume)
    this.persist()
  }

  showAnnounce(text: string, life = 2.2): void {
    this.announceBanner = text
    this.announceBannerLife = life
  }

  toggleMount(): void {
    if (!this.save.mountUnlocked) {
      this.note('尚未獲得坐騎')
      return
    }
    this.save.mounted = !this.save.mounted
    this.mountFlash = 0.48
    this.note(this.save.mounted ? `翻身上馬：${MOUNTS[this.save.mountTier]!.name}` : '下馬步行')
    this.refreshStats()
    if (!this.save.mounted) this.audio.setGallop(false)
    if (this.save.mounted) this.audio.mountAdvance()
    else this.audio.ui()
  }

  setAutoMount(v: boolean): void {
    this.save.autoMount = v
    this.persist()
  }

  switchMap(id: MapId, arrive?: { x: number; y: number }): void {
    if (this.dungeon) {
      this.note('身在副本，無法傳送')
      return
    }
    if (!this.save.unlockedMaps.includes(id) && !(this.escort && id === 'desert')) {
      this.note('此地尚未解鎖，先完成主線或提升等級')
      return
    }
    this.save.mapId = id
    this.syncCamZoom()
    const layout = layoutOf(id)
    this.px = arrive?.x ?? layout.spawnX
    this.py = arrive?.y ?? layout.spawnY
    this.save.px = this.px
    this.save.py = this.py
    this.enemies = []
    this.loot = []
    this.lootPickupId = null
    this.lootStuckTime = 0
    this.telegraphs = []
    this.projectiles = []
    this.skillFx = []
    this.slashFxList = []
    this.targetId = null
    this.pending = null
    this.pointerTarget = null
    this.pathWaypoints = []
    this.dialogueNpc = null
    this.bossTimer = 0
    this.portalLock = 1.1
    this.wasInSafeZone = null
    this.loadMapActors()
    if (this.escort) {
      this.escort.cartX = this.px - 36
      this.escort.cartY = this.py + 18
    }
    this.note(`抵達${MAPS[id].name}`)
    this.showAnnounce(MAPS[id].name)
    this.pushLog(`穿過傳送陣，抵達${MAPS[id].name}`, 'info')
    this.persist()
    this.audio.ui()
  }

  closeDialogue(): void {
    this.dialogueNpc = null
  }

  acceptQuest(): void {
    const npc = this.dialogueNpc
    if (!npc) return
    this.acceptQuestFrom(npc, false)
  }

  turnInQuest(): void {
    const npc = this.dialogueNpc
    if (!npc) return
    this.turnInQuestFrom(npc, false)
  }

  private acceptQuestFrom(npc: NpcActor, silent: boolean): boolean {
    const dlg = dialogueFor(this.save, npc)
    if (!dlg.canAccept) return false
    const step = this.save.mainQuest ?? 1
    if (step > MAIN_QUEST_END) {
      this.save.dailyDone = false
      this.save.dailyKills = 0
      this.note('接下日常除魔懸賞')
      this.pushLog('接下日常除魔懸賞', 'quest')
      this.audio.success()
      this.persist()
      if (!silent) this.openDialogue(npc)
      else this.dialogueNpc = null
      return true
    }
    const def = currentMain(this.save)
    if (!def) return false
    this.save.questAccepted = true
    this.save.questKills = 0
    this.save.questLooted = false
    if (def.kind === 'talk') {
      this.note(`接下任務：${def.title}`)
    } else {
      this.note(`接受任務：${def.title}`)
    }
    this.pushLog(`接受任務：${def.title}`, 'quest')
    this.audio.ui()
    this.persist()
    if (!silent) this.openDialogue(npc)
    else this.dialogueNpc = null
    return true
  }

  private turnInQuestFrom(npc: NpcActor, silent: boolean): boolean {
    const dlg = dialogueFor(this.save, npc)
    if (!dlg.canTurnIn) {
      if (!silent) this.note('任務尚未完成')
      return false
    }
    const step = this.save.mainQuest ?? 1
    if (step > MAIN_QUEST_END) {
      if ((this.save.dailyKills ?? 0) < DAILY_QUEST.need) {
        this.note('懸賞尚未完成')
        return false
      }
      this.save.gold += DAILY_QUEST.gold
      this.save.qi += DAILY_QUEST.qi
      this.save.xiuwei += DAILY_QUEST.xiuwei
      this.gainExp(DAILY_QUEST.exp)
      this.save.dailyDone = true
      bumpDaily(this.save, 'daily-hunt')
      this.note('日常懸賞已了')
      this.pushLog('完成日常除魔懸賞', 'quest')
      this.audio.questComplete()
      this.persist()
      if (!silent) this.openDialogue(npc)
      else this.dialogueNpc = null
      return true
    }
    const def = currentMain(this.save)
    if (!def || !isQuestDone(this.save, def)) {
      this.note('任務尚未完成')
      return false
    }
    grantQuestRewards(this.save, def)
    this.gainExp(0)
    if (def.step === 1) {
      const weapon = makeItem(2, 'green', SECTS[this.save.sect].weapon)
      weapon.slot = 'weapon'
      weapon.name = SECTS[this.save.sect].weapon
      weapon.atk = Math.max(weapon.atk, 10)
      if (this.save.inventory.length < BAG_CAP) this.save.inventory.push(weapon)
      this.save.gold += 80
      this.save.potions += 3
    }
    if (def.step === 3) {
      this.save.mountUnlocked = true
      this.save.mountTier = 0
      this.save.mounted = true
      this.refreshStats()
      this.note('獲得坐騎：的盧！')
    }
    if (def.step === 4) this.save.snakeGalls = 0
    if (def.step === 1) this.grantSkillBook('earth-slash', true)
    if (def.step === 2) this.grantSkillBook('vajra-shield', true)
    this.save.mainQuest = def.step + 1
    this.save.questAccepted = def.step + 1 > MAIN_QUEST_END
    this.save.questKills = 0
    this.save.questLooted = false
    this.unlockMaps()
    this.autoEquipSilent()
    this.note(`完成任務：${def.title}`)
    this.pushLog(`完成主線：${def.title}`, 'quest')
    this.audio.questComplete()
    this.persist()
    if (!silent) this.openDialogue(npc)
    else this.dialogueNpc = null
    return true
  }

  autoPathQuest(): void {
    this.startAutoQuest()
  }

  claimQuestReward(_id: string): void {
    this.startAutoQuest()
  }

  equipItem(id: string): void {
    const idx = this.save.inventory.findIndex((i) => i.id === id)
    if (idx < 0) return
    const item = this.save.inventory[idx]!
    if (isSkillBook(item)) {
      this.note('秘笈需研習，不可當作裝備')
      return
    }
    const prev = this.save.equipment[item.slot]
    this.save.inventory.splice(idx, 1)
    this.save.equipment[item.slot] = item
    if (prev) this.save.inventory.push(prev)
    this.refreshStats()
    this.syncAppearancePulse()
    this.gearFlash = 0.7
    this.note(`換裝成功 · ${item.name}`)
    this.persist()
    this.audio.equipGear()
    this.emitHud()
  }

  unequip(slot: SlotId): void {
    const item = this.save.equipment[slot]
    if (!item) return
    if (this.save.inventory.length >= BAG_CAP) {
      this.note('背包已滿')
      return
    }
    this.save.equipment[slot] = null
    this.save.inventory.push(item)
    this.refreshStats()
    this.syncAppearancePulse()
    this.gearFlash = 0.7
    this.note(`卸下${item.name}`)
    this.persist()
    this.emitHud()
  }

  autoEquip(): void {
    const n = this.autoEquipSilent()
    if (n) this.gearFlash = 0.7
    this.note(n ? `換裝成功 · 更換${n}件` : '目前已是最佳裝備')
    this.emitHud()
  }

  private autoEquipSilent(): number {
    let n = 0
    const bag = [...this.save.inventory]
    for (const item of bag) {
      if (!strongerThanEquipped(item, this.save)) continue
      const idx = this.save.inventory.findIndex((i) => i.id === item.id)
      if (idx < 0) continue
      const prev = this.save.equipment[item.slot]
      this.save.inventory.splice(idx, 1)
      this.save.equipment[item.slot] = item
      if (prev) this.save.inventory.push(prev)
      n++
    }
    if (n) this.refreshStats()
    return n
  }

  sellWeak(): void {
    const gained = this.sellWeakSilent()
    this.note(gained.gold ? `出售低階裝，獲得銅幣${gained.gold}、強化石${gained.stones}` : '沒有可出售的低階裝')
    this.persist()
    this.audio.ui()
  }

  salvageWeak(): void {
    this.sellWeak()
  }

  private sellWeakSilent(): { stones: number; gold: number } {
    const keep: Item[] = []
    let stones = 0
    let gold = 0
    for (const item of this.save.inventory) {
      if (isSkillBook(item)) {
        keep.push(item)
        continue
      }
      const low = item.rarity === 'white' || item.rarity === 'green'
      if (low && !strongerThanEquipped(item, this.save)) {
        stones += 1 + Math.floor(item.level / 4) + item.enhance
        gold += 8 + item.level * 3
      } else keep.push(item)
    }
    this.save.inventory = keep
    this.save.stones += stones
    this.save.gold += gold
    return { stones, gold }
  }

  salvageOne(id: string): void {
    const idx = this.save.inventory.findIndex((i) => i.id === id)
    if (idx < 0) return
    const item = this.save.inventory[idx]!
    if (isSkillBook(item)) {
      this.note('秘笈不可出售，請研習或留作突破')
      return
    }
    this.save.inventory.splice(idx, 1)
    const stones = 1 + Math.floor(item.level / 4) + item.enhance
    const gold = 8 + item.level * 3
    this.save.stones += stones
    this.save.gold += gold
    this.note(`出售${item.name}，銅幣+${gold}`)
    this.persist()
  }

  enhanceSlot(slot: SlotId): void {
    const item = this.save.equipment[slot]
    if (!item) {
      this.note('此部位尚未裝備')
      return
    }
    this.forgeEnhance(item.id, 0)
  }

  upgradeMeridian(id: MeridianId): void {
    const lv = this.save.meridians[id] ?? 0
    const nodes = MERIDIAN_NODES[id]
    if (lv >= nodes) {
      this.note('此脈已貫通')
      return
    }
    const cost = meridianCost(lv)
    if (this.save.qi < cost.qi) {
      this.note('真氣不足，沖穴需 500 真氣')
      this.audio.fail()
      return
    }
    const want = Math.max(0, Math.min(COPPER_MAN_MAX, this.save.copperMenUse ?? 0))
    const have = this.save.copperMen ?? 0
    const copper = Math.min(want, have)
    if (want > 0 && have < want) {
      this.note('經脈銅人不足，改以現有銅人運功')
    }
    this.save.qi -= cost.qi
    if (copper > 0) this.save.copperMen = have - copper
    const chance = meridianChance(lv, copper, nodes)
    if (Math.random() <= chance) {
      this.save.meridians[id] = lv + 1
      this.refreshStats()
      this.note(`${MERIDIAN_NAMES[id]}穴位貫通${copper ? `（銅人×${copper}）` : ''}`)
      this.audio.meridianBreakthrough()
      this.audio.highlight()
    } else {
      this.note(`${MERIDIAN_NAMES[id]}沖穴未成，真氣已耗`)
      this.audio.fail()
    }
    this.persist()
  }

  setUseCopperMan(v: boolean): void {
    this.save.useCopperMan = v
    this.save.copperMenUse = v ? Math.max(1, this.save.copperMenUse ?? 1) : 0
    this.persist()
  }

  setCopperMenUse(n: number): void {
    this.save.copperMenUse = Math.max(0, Math.min(COPPER_MAN_MAX, Math.floor(n)))
    this.save.useCopperMan = this.save.copperMenUse > 0
    this.persist()
  }

  buyCopperMan(): void {
    if (this.save.gold < COPPER_MAN_PRICE) {
      this.note('銀兩不足')
      this.audio.fail()
      return
    }
    this.save.gold -= COPPER_MAN_PRICE
    this.save.copperMen = (this.save.copperMen ?? 0) + 1
    this.note('購得經脈銅人')
    this.audio.success()
    this.persist()
  }

  breakthroughRealm(): void {
    const idx = REALM_ORDER.indexOf(this.save.realm)
    if (idx >= REALM_ORDER.length - 1) {
      this.note('已至大宗師之境')
      return
    }
    const need = realmNeed(idx)
    if (totalMeridian(this.save) < need.meridian || this.save.xiuwei < need.xiuwei) {
      this.note(`需經脈總重${need.meridian}、修為${need.xiuwei}`)
      this.audio.fail()
      return
    }
    this.save.xiuwei -= need.xiuwei
    this.save.realm = REALM_ORDER[idx + 1]!
    this.refreshStats()
    this.save.hp = this.stats.maxHp
    this.note(`境界突破：${REALM_NAMES[this.save.realm]}`)
    this.showAnnounce(`突破・${REALM_NAMES[this.save.realm]}`, 2.6)
    this.audio.levelup()
    this.persist()
  }

  upgradeQinggong(): void {
    const next = this.save.qinggongTier + 1
    if (next >= QINGGONG.length) {
      this.note('輕功已至御風登仙')
      return
    }
    const def = QINGGONG[next]!
    if (this.save.xiuwei < def.costXiuwei || this.save.gold < def.costGold) {
      this.note('修為或銅幣不足')
      this.audio.fail()
      return
    }
    this.save.xiuwei -= def.costXiuwei
    this.save.gold -= def.costGold
    this.save.qinggongTier = next
    this.stamina = def.stamina
    this.refreshStats()
    this.note(`輕功精進：${def.name}`)
    this.audio.success()
    this.persist()
  }

  upgradeMount(): void {
    if (!this.save.mountUnlocked) {
      this.note('尚未獲得坐騎')
      return
    }
    if (this.save.mountTier >= MOUNTS.length - 1) {
      this.note('坐騎已是龍鱗聖獸')
      return
    }
    const cost = MOUNT_ADVANCE_COST[this.save.mountTier] ?? MOUNT_ADVANCE_COST[0]!
    if (this.save.pills < cost.pills) {
      this.note(`煉骨丹不足，需 ${cost.pills} 顆`)
      this.audio.fail()
      return
    }
    if (this.save.gold < cost.gold) {
      this.note(`銅錢不足，需 ${cost.gold}`)
      this.audio.fail()
      return
    }
    this.save.pills -= cost.pills
    this.save.gold -= cost.gold
    const chance = mountChance(this.save.mountBlessing, this.save.mountTier)
    if (Math.random() <= chance) {
      this.save.mountTier += 1
      this.save.mountBlessing = 0
      this.save.mounted = true
      this.refreshStats()
      this.note(`坐騎進階成功：${MOUNTS[this.save.mountTier]!.name}`)
      this.audio.mountAdvance()
    } else {
      this.save.mountBlessing = clamp(this.save.mountBlessing + 18, 0, MOUNT_BLESSING_MAX)
      this.note(`進階失敗，祝福值提升至${this.save.mountBlessing}`)
      this.audio.fail()
    }
    this.persist()
  }

  learnSkillBook(itemId: string): boolean {
    const idx = this.save.inventory.findIndex((i) => i.id === itemId)
    if (idx < 0) return false
    const item = this.save.inventory[idx]!
    if (!isSkillBook(item) || !item.skillId) {
      this.note('此物並非武學秘笈')
      return false
    }
    return this.consumeSkillBook(idx, item.skillId)
  }

  upgradeSkill(skillId: string): boolean {
    const def = martialById(skillId)
    if (!def) return false
    const rank = skillRank(this.save, skillId)
    if (rank <= 0) {
      this.note('尚未學會此武學')
      return false
    }
    if (rank >= MAX_SKILL_RANK) {
      this.note('此武學已至第十重')
      return false
    }
    const dup = this.save.inventory.findIndex((i) => isSkillBook(i) && i.skillId === skillId)
    if (dup >= 0) return this.consumeSkillBook(dup, skillId)
    const cost = upgradeCost(rank)
    if (this.save.qi < cost.qi || this.save.gold < cost.gold) {
      this.note('真氣或銀兩不足，亦可使用重複秘笈突破')
      this.audio.fail()
      return false
    }
    this.save.qi -= cost.qi
    this.save.gold -= cost.gold
    this.save.learnedSkills = { ...(this.save.learnedSkills ?? {}), [skillId]: rank + 1 }
    this.refreshStats()
    this.note(`${def.name} 突破至${rankLabel(rank + 1)}`)
    this.pushLog(`${def.name} 突破至${rankLabel(rank + 1)}`, 'quest')
    this.audio.skillLearn()
    this.persist()
    return true
  }

  assignHotbar(slot: number, skillId: string | null): void {
    if (slot < 0 || slot > 4) return
    if (skillId && !isLearned(this.save, skillId)) {
      this.note('尚未學會此武學')
      return
    }
    if (skillId) {
      const def = martialById(skillId)
      if (!def || def.kind !== 'active') {
        this.note('內功心法無法裝配至快捷欄')
        return
      }
    }
    const bar = [...(this.save.hotbarSkills ?? [SECT_STARTER_ID, null, null, BASIC_STRIKE_ID, null])] as [
      string | null,
      string | null,
      string | null,
      string | null,
      string | null,
    ]
    if (skillId) {
      for (let i = 0; i < 5; i++) if (bar[i] === skillId) bar[i] = null
    }
    bar[slot] = skillId
    this.save.hotbarSkills = bar
    this.note(skillId ? `已將${martialById(skillId)?.name ?? '武學'}裝配至快捷欄${slot + 1}` : `快捷欄${slot + 1}已卸下`)
    this.persist()
    this.audio.ui()
  }

  buySkillBook(skillId: string): boolean {
    const def = martialById(skillId)
    if (!def || def.shopPrice <= 0) return false
    if (this.save.gold < def.shopPrice) {
      this.note('銀兩不足')
      this.audio.fail()
      return false
    }
    if (this.save.inventory.length >= BAG_CAP) {
      this.note('背包已滿')
      return false
    }
    this.save.gold -= def.shopPrice
    this.save.inventory.push(makeSkillBook(skillId))
    this.note(`購得${def.bookName}`)
    this.pushLog(`購得${def.bookName}`, 'loot')
    this.audio.success()
    this.persist()
    return true
  }

  grantSkillBook(skillId: string, toBag = true): void {
    const def = martialById(skillId)
    if (!def) return
    if (this.save.inventory.length >= BAG_CAP) {
      this.note('背包已滿，秘笈未能收入')
      return
    }
    const book = makeSkillBook(skillId)
    if (toBag) this.save.inventory.push(book)
    this.note(`獲得${def.bookName}`)
    this.pushLog(`獲得${def.bookName}`, 'loot')
    if (this.autoQuest) this.autoLearnBooks()
  }

  private consumeSkillBook(idx: number, skillId: string): boolean {
    const def = martialById(skillId)
    if (!def) return false
    this.save.inventory.splice(idx, 1)
    const rank = skillRank(this.save, skillId)
    if (rank <= 0) {
      this.save.learnedSkills = { ...(this.save.learnedSkills ?? {}), [skillId]: 1 }
      if (def.kind === 'active') this.autoAssignHotbar(skillId)
      this.refreshStats()
      this.note(`研習${def.bookName}，領悟${def.name}（第一重）`)
      this.pushLog(`學會武學：${def.name}`, 'quest')
      this.spawnFx(def.vfx === 'shield' ? 'seal' : def.vfx, this.px, this.py - 20, 140, 0.4, 0)
      this.audio.skillLearn()
    } else if (rank < MAX_SKILL_RANK) {
      this.save.learnedSkills = { ...(this.save.learnedSkills ?? {}), [skillId]: rank + 1 }
      this.refreshStats()
      this.note(`${def.name} 以秘笈突破至${rankLabel(rank + 1)}`)
      this.pushLog(`${def.name} 突破至${rankLabel(rank + 1)}`, 'quest')
      this.audio.skillLearn()
    } else {
      this.save.qi += 240
      this.note(`${def.bookName}已臻化境，化為真氣`)
    }
    this.persist()
    return true
  }

  private autoAssignHotbar(skillId: string): void {
    const bar = [...(this.save.hotbarSkills ?? [SECT_STARTER_ID, null, null, BASIC_STRIKE_ID, null])] as [
      string | null,
      string | null,
      string | null,
      string | null,
      string | null,
    ]
    if (bar.includes(skillId)) return
    const empty = bar.findIndex((s) => !s)
    if (empty >= 0) {
      bar[empty] = skillId
      this.save.hotbarSkills = bar
    }
  }

  private autoLearnBooks(): void {
    const books = this.save.inventory.filter((i) => isSkillBook(i) && i.skillId && !isLearned(this.save, i.skillId))
    for (const book of books) this.learnSkillBook(book.id)
  }

  private hotbarResolved() {
    const bar = this.save.hotbarSkills ?? [SECT_STARTER_ID, null, null, BASIC_STRIKE_ID, null]
    return bar.map((id) => {
      if (!id) return null
      const def = martialById(id)
      if (!def) return null
      return scaledSkill(def, skillRank(this.save, id), this.save.sect)
    })
  }

  persist(): void {
    ensureDaily(this.save)
    if (this.dungeon) {
      this.save.mapId = this.dungeon.returnMap
      this.save.px = this.dungeon.returnX
      this.save.py = this.dungeon.returnY
    } else {
      this.save.px = this.px
      this.save.py = this.py
    }
    writeSave(this.save)
    this.savedAt = Date.now()
  }

  snapshot(): HudSnapshot {
    const sect = SECTS[this.save.sect]
    const qg = QINGGONG[this.save.qinggongTier]!
    const mount = MOUNTS[this.save.mountTier]!
    const tier = comboTier(this.combo)
    const boss = this.enemies.find((e) => e.alive && e.boss)
    const target = this.enemies.find((e) => e.alive && e.id === this.targetId) ?? null
    const layout = layoutOf(this.viewMapId())
    const bow = BOWS[this.save.bowTier ?? 0] ?? BOWS[0]!
    const escortQ = this.escort?.quality ?? this.save.escortQuality ?? 'white'
    return {
      name: this.save.name,
      sect: this.save.sect,
      sectName: sect.name,
      sectColor: sect.color,
      titleBadge: titleBadge(this.save),
      titleId: equippedTitle(this.save),
      titleName: TITLES[equippedTitle(this.save)].name,
      unlockedTitles: unlockedTitles(this.save),
      bestRank: this.save.bestRank ?? 99,
      boardRanks: {
        power: buildLeaderboard(this.save, 'power', this.stats.power).playerRank,
        level: buildLeaderboard(this.save, 'level', this.stats.power).playerRank,
        combo: buildLeaderboard(this.save, 'combo', this.stats.power).playerRank,
        mount: buildLeaderboard(this.save, 'mount', this.stats.power).playerRank,
        meridian: buildLeaderboard(this.save, 'meridian', this.stats.power).playerRank,
        gear: buildLeaderboard(this.save, 'gear', this.stats.power).playerRank,
      },
      level: this.save.level,
      exp: this.save.exp,
      expNeed: expNeed(this.save.level),
      hp: this.save.hp,
      maxHp: this.stats.maxHp,
      mp: this.save.mp,
      maxMp: this.stats.maxMp,
      gold: this.save.gold,
      qi: this.save.qi,
      xiuwei: this.save.xiuwei,
      stones: this.save.stones,
      pills: this.save.pills,
      potions: this.save.potions,
      mpPotions: this.save.mpPotions ?? 0,
      power: this.stats.power,
      atk: this.stats.atk,
      def: this.stats.def,
      crit: this.stats.crit,
      dodge: this.stats.dodge,
      spd: this.stats.spd,
      realmName: REALM_NAMES[this.save.realm],
      mapId: this.viewMapId(),
      mapName: this.dungeon ? DUNGEONS[this.dungeon.id].name : MAPS[this.save.mapId].name,
      zoneName: this.currentZoneName(),
      inSafeZone: this.inSafeZone(this.px, this.py),
      appearanceTier: computeHeroAppearanceTier(this.save),
      unlockedMaps: [...this.save.unlockedMaps],
      combo: this.combo,
      comboTimer: this.comboTimer,
      comboMax: COMBO_WINDOW + passiveBonuses(this.save).combo + (this.dungeon?.id === 'combo' ? 1.4 : 0),
      comboTier: tier,
      comboLabel: COMBO_TIERS[tier]!.label,
      comboBonus: COMBO_TIERS[tier]!.bonus,
      autoBattle: this.autoBattle,
      autoPathing: this.autoPathing,
      autoQuest: this.autoQuest,
      autoQuestStatus: this.autoQuestStatus,
      meditating: this.meditating,
      muted: this.save.muted,
      audioVolume: this.save.audioVolume ?? 1,
      announceBanner: this.announceBannerLife > 0 ? this.announceBanner : '',
      mounted: this.save.mounted,
      autoMount: this.save.autoMount,
      mountUnlocked: !!this.save.mountUnlocked,
      mountName: this.save.mountUnlocked ? mount.name : '尚未獲得',
      mountTier: this.save.mountTier,
      mountBlessing: this.save.mountBlessing,
      mountBlessingMax: MOUNT_BLESSING_MAX,
      qinggongName: qg.name,
      qinggongTier: this.save.qinggongTier,
      stamina: this.stamina,
      maxStamina: qg.stamina,
      skillCds: [...this.skillCd] as [number, number, number, number, number],
      skillMax: this.hotbarResolved().map((s) => s?.cd ?? 1) as [number, number, number, number, number],
      skillNames: this.hotbarResolved().map((s) => s?.name ?? '空') as [string, string, string, string, string],
      hotbarSkills: [...(this.save.hotbarSkills ?? [SECT_STARTER_ID, null, null, BASIC_STRIKE_ID, null])] as [
        string | null,
        string | null,
        string | null,
        string | null,
        string | null,
      ],
      learnedSkills: { ...(this.save.learnedSkills ?? {}) },
      inventory: this.save.inventory.map((i) => ({ ...i })),
      equipment: {
        weapon: this.save.equipment.weapon ? { ...this.save.equipment.weapon } : null,
        armor: this.save.equipment.armor ? { ...this.save.equipment.armor } : null,
        helm: this.save.equipment.helm ? { ...this.save.equipment.helm } : null,
        bracer: this.save.equipment.bracer ? { ...this.save.equipment.bracer } : null,
        boots: this.save.equipment.boots ? { ...this.save.equipment.boots } : null,
        jade: this.save.equipment.jade ? { ...this.save.equipment.jade } : null,
      },
      meridians: { ...this.save.meridians },
      realm: this.save.realm,
      kills: this.save.kills,
      bosses: this.save.bosses,
      bossAlive: !!boss,
      bossTimer: this.bossTimer,
      toast: this.toastLife > 0 ? this.toast : '',
      comboBanner: this.comboBannerLife > 0 ? this.comboBanner : '',
      dead: this.dead,
      savedAt: this.savedAt,
      px: this.px,
      py: this.py,
      facing: this.facing,
      worldW: this.worldW(),
      worldH: this.worldH(),
      bossName: boss?.name ?? layout.boss.name,
      bossHp: boss?.hp ?? 0,
      bossMaxHp: boss?.maxHp ?? 1,
      logs: this.logs.slice(-18),
      quests: questViews(this.save),
      minimap: this.minimapDots(),
      target: target
        ? {
            id: target.id,
            name: target.name,
            level: target.level,
            hp: target.hp,
            maxHp: target.maxHp,
            boss: target.boss,
            elite: target.elite,
          }
        : null,
      dialogue: this.dialogueNpc ? dialogueFor(this.save, this.dialogueNpc) : null,
      cursor: this.hoverCursor,
      snakeGalls: this.save.snakeGalls ?? 0,
      gems: {
        ruby: [...(this.save.gems?.ruby ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
        jade: [...(this.save.gems?.jade ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
        sapphire: [...(this.save.gems?.sapphire ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
        topaz: [...(this.save.gems?.topaz ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
        amethyst: [...(this.save.gems?.amethyst ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
        moonstone: [...(this.save.gems?.moonstone ?? [0, 0, 0, 0, 0, 0])] as [number, number, number, number, number, number],
      },
      sockets: {
        weapon: [...(this.save.sockets?.weapon ?? [])],
        armor: [...(this.save.sockets?.armor ?? [])],
        helm: [...(this.save.sockets?.helm ?? [])],
        bracer: [...(this.save.sockets?.bracer ?? [])],
        boots: [...(this.save.sockets?.boots ?? [])],
        jade: [...(this.save.sockets?.jade ?? [])],
      },
      copperMen: this.save.copperMen ?? 0,
      useCopperMan: !!this.save.useCopperMan,
      copperMenUse: this.save.copperMenUse ?? 0,
      iron: this.save.iron ?? 0,
      bowTier: this.save.bowTier ?? 0,
      bowBlessing: this.save.bowBlessing ?? 0,
      bowBlessingMax: BOW_BLESSING_MAX,
      bowStones: this.save.bowStones ?? 0,
      bowName: bow.name,
      artifactId: this.save.artifactId ?? null,
      artifacts: { ...(this.save.artifacts ?? {}) },
      artifactEssence: this.save.artifactEssence ?? 0,
      artifactName: this.save.artifactId ? ARTIFACTS[this.save.artifactId].name : '尚未覺醒',
      hiddenId: this.save.hiddenId && HIDDENS[this.save.hiddenId] ? this.save.hiddenId : hiddenByTier(this.save.hiddenTier ?? 0),
      hiddenWeapons: { ...(this.save.hiddenWeapons ?? {}) } as HudSnapshot['hiddenWeapons'],
      hiddenOre: this.save.hiddenOre ?? 0,
      hiddenName: HIDDENS[hiddenByTier(this.save.hiddenTier ?? 0)].name,
      hiddenTier: this.save.hiddenTier ?? 0,
      hiddenBlessing: this.save.hiddenBlessing ?? 0,
      hiddenRoses: this.save.hiddenRoses ?? 0,
      hiddenTargets: this.save.hiddenTargets ?? 0,
      upgradeDots: this.upgradeDots(),
      dungeon: this.dungeon
        ? {
            id: this.dungeon.id,
            name: DUNGEONS[this.dungeon.id].name,
            wave: this.dungeon.wave,
            maxWave: this.dungeon.maxWave,
            timeLeft: this.dungeon.timeLeft,
            stageLabel:
              this.dungeon.id === 'beasts'
                ? BEASTS[BEAST_ORDER[Math.max(0, this.dungeon.wave - 1)]!]!.name
                : this.dungeon.id === 'maze'
                  ? `第${this.dungeon.wave}陣`
                  : `波次 ${this.dungeon.wave}/${this.dungeon.maxWave}`,
          }
        : null,
      escort: this.escort
        ? {
            active: true,
            quality: this.escort.quality,
            qualityName: CART_NAMES[this.escort.quality],
            destName: '大漠孤煙・黃沙鏢局',
            wave: this.escort.wave,
            maxWave: this.escort.maxWave,
            cartHp: this.escort.cartHp,
            cartMaxHp: this.escort.cartMaxHp,
            auto: this.escort.auto,
          }
        : null,
      escortQuality: escortQ,
      dungeonClears: { combo: 0, maze: 0, beasts: 0, ...(this.save.dungeonClears ?? {}) },
      portraitId: this.save.portraitId ?? 0,
      pets: (this.save.pets ?? []).map((p) => ({ ...p })),
      activePetId: this.save.activePetId ?? null,
      luckyCrystals: this.save.luckyCrystals ?? 0,
      refineStones: this.save.refineStones ?? 0,
      washStones: this.save.washStones ?? 0,
      upgradeStones: this.save.upgradeStones ?? 0,
      dailyKey: this.save.dailyKey ?? '',
      dailyCounters: { ...(this.save.dailyCounters ?? {}) },
      signInDay: this.save.signInDay ?? 0,
      signInClaimed: this.save.signInClaimedKey === this.save.dailyKey,
      onlineSecondsToday: this.save.onlineSecondsToday ?? 0,
      onlineClaimed: [...(this.save.onlineClaimed ?? [])],
      eventsDot: eventsNeedDot(this.save),
    }
  }

  debugInfo(): Record<string, unknown> {
    return {
      mapId: this.save.mapId,
      px: this.px,
      py: this.py,
      camX: this.camX,
      camY: this.camY,
      camZoom: this.camZoom,
      viewW: this.viewW,
      viewH: this.viewH,
      targetId: this.targetId,
      autoPathing: this.autoPathing,
      autoBattle: this.autoBattle,
      autoQuest: this.autoQuest,
      autoQuestStatus: this.autoQuestStatus,
      moveSpeed: this.moveSpeed,
      mountFrame: this.mountFrame,
      walkFrame: this.walkFrame,
      mounted: this.save.mounted,
      appearanceTier: computeHeroAppearanceTier(this.save),
      inSafeZone: this.inSafeZone(this.px, this.py),
      hoofFx: this.hoofFx.length,
      shake: this.shake,
      occlusion: this.occlusionPieces.map((p) => ({ id: p.id, alpha: p.currentAlpha, sortY: p.sortY })),
      relicFx: this.relicFx.map((fx) => ({ family: fx.family, id: fx.id, life: fx.life })),
      meditating: this.meditating,
      qi: this.save.qi,
      combo: this.combo,
      dungeon: this.dungeon,
      escort: this.escort,
      gems: this.save.gems,
      sockets: this.save.sockets,
      bowTier: this.save.bowTier,
      copperMen: this.save.copperMen,
      meridians: this.save.meridians,
      power: this.stats.power,
      mainQuest: this.save.mainQuest,
      questAccepted: this.save.questAccepted,
      questKills: this.save.questKills,
      dialogue: this.dialogueNpc?.id ?? null,
      npcs: this.npcs.map((n) => ({ id: n.id, name: n.name, x: n.x, y: n.y, sx: (n.x - this.camX) * this.camZoom, sy: (n.y - this.camY) * this.camZoom })),
      portals: this.portals.map((p) => ({ id: p.id, dest: p.dest, x: p.x, y: p.y, sx: (p.x - this.camX) * this.camZoom, sy: (p.y - this.camY) * this.camZoom })),
      enemies: this.enemies
        .filter((e) => e.alive)
        .map((e) => ({ id: e.id, name: e.name, x: e.x, y: e.y, sx: (e.x - this.camX) * this.camZoom, sy: (e.y - this.camY) * this.camZoom, boss: e.boss, campId: e.campId })),
      loot: this.loot.map((d) => ({ id: d.id, label: d.label, x: d.x, y: d.y, sx: (d.x - this.camX) * this.camZoom, sy: (d.y - this.camY) * this.camZoom })),
      camps: layoutOf(this.save.mapId).camps,
      jianghu: this.jianghu.map((p) => ({
        name: p.name,
        title: p.title,
        mounted: p.mounted,
        speed: p.speed,
        gait: p.gait,
        frame: p.speed < 6 ? 0 : Math.floor(p.gait),
        x: p.x,
        y: p.y,
      })),
    }
  }

  private exposeDebug(): void {
    const w = window as Window & { __qfEngine?: GameEngine }
    w.__qfEngine = this
  }

  debugTownShot(): void {
    this.save.mounted = true
    this.save.mountUnlocked = true
    this.save.exp = Math.max(this.save.exp, 18)
    this.px = layoutOf(this.save.mapId).spawnX
    this.py = layoutOf(this.save.mapId).spawnY
    this.faceRight = true
    this.moveSpeed = 0
    this.mountFrame = 0
    this.walkFrame = 0
    this.pointerTarget = null
    this.pending = null
    this.pathWaypoints = []
    this.targetId = null
    this.autoBattle = false
    this.autoQuest = false
    this.autoPathing = false
    const town = layoutOf(this.save.mapId)
    const spots = [
      { x: town.spawnX - 210, y: town.spawnY - 70 },
      { x: town.spawnX + 200, y: town.spawnY - 50 },
      { x: town.spawnX - 190, y: town.spawnY + 110 },
      { x: town.spawnX + 210, y: town.spawnY + 120 },
      { x: town.spawnX - 40, y: town.spawnY - 190 },
      { x: town.spawnX + 50, y: town.spawnY + 200 },
    ]
    this.jianghu.forEach((p, i) => {
      const spot = nearestWalkable(this.obstacles, spots[i % spots.length]!.x, spots[i % spots.length]!.y, !!this.dungeon, this.viewMapId())
      p.x = spot.x
      p.y = spot.y
      p.destX = spot.x
      p.destY = spot.y
      p.wait = 8
      p.mounted = JIANGHU_NAMES[i]?.mounted ?? p.mounted
      p.speed = 0
      p.gait = 0
    })
    this.updateCamera(1)
    this.emitHud()
  }

  debugCombatShot(): void {
    const camp = layoutOf(this.save.mapId).camps[0]
    const mobHint = this.enemies.find((e) => e.alive && !e.boss)
    const standX = camp ? camp.x - 36 : (mobHint?.x ?? this.px) - 36
    const standY = camp ? camp.y + 42 : (mobHint?.y ?? this.py) + 28
    const stand = nearestWalkable(this.obstacles, standX, standY, !!this.dungeon, this.viewMapId())
    this.px = stand.x
    this.py = stand.y
    this.save.mounted = false
    this.save.exp = Math.max(this.save.exp, 22)
    this.combo = 42
    this.comboTimer = 4
    this.autoBattle = false
    this.faceRight = true
    const mob = (camp ? this.enemies.find((e) => e.alive && !e.boss && e.campId === camp.id) : null) ?? this.enemies.find((e) => e.alive && !e.boss)
    if (mob) {
      this.lockTarget(mob)
      this.hurtEnemy(mob, 0.4, false)
      this.attackAnim = HERO_ATTACK_POSE_SEC
      this.spawnAttackAfterimages()
      this.spawnFx('blade', this.px + 34, this.py - 18, 168, 1.2, 0.2)
      this.floats.push({ x: mob.x, y: mob.y - 40, vy: -18, life: 3, text: '128', color: '#fff8ee', size: 18 })
      this.floats.push({ x: mob.x + 18, y: mob.y - 58, vy: -16, life: 3, text: '246', color: '#ffcf4a', size: 24, crit: true })
    }
    this.loot.push({
      id: this.nextId++,
      x: this.px + 46,
      y: this.py + 10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      settled: true,
      kind: 'item',
      amount: 1,
      rarity: 'purple',
      life: 20,
      label: '青鋒長劍',
    })
    const cx = this.worldW() * 0.5
    const cy = this.worldH() * 0.48
    const foe =
      this.enemies
        .filter((e) => e.alive && !e.boss)
        .sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0] ??
      this.enemies.find((e) => e.alive)
    if (foe) {
      const stand = nearestWalkable(this.obstacles, foe.x - 42, foe.y + 8, !!this.dungeon, this.viewMapId())
      this.px = stand.x
      this.py = stand.y
      this.facing = Math.atan2(foe.y - this.py, foe.x - this.px)
      this.faceRight = foe.x >= this.px
      this.lockTarget(foe)
    }
    this.slashFxList = []
    this.spawnSlashVfx(0, this.px + Math.cos(this.facing) * 40, this.py - 46, this.facing, 2.05, '#9fe7ff', false, 8)
    this.spawnSlashVfx(2, this.px + Math.cos(this.facing) * 54, this.py - 52, this.facing, 2.15, '#ffe7a8', !this.faceRight, 8)
    this.spawnSlashVfx(1, this.px + Math.cos(this.facing) * 34, this.py - 38, this.facing, 1.9, '#f4fbff', !this.faceRight, 8)
    for (const fx of this.slashFxList) fx.life = fx.max * 0.55
    this.combo = 100
    this.comboTimer = 6
    this.comboBanner = '百連斬'
    this.comboBannerLife = 8
    this.showAnnounce(MAPS[this.save.mapId].name, 8)
    this.popBrush(this.px, this.py - 110, '「百連斬」', '#ffe08a')
    this.attackAnim = HERO_ATTACK_POSE_SEC
    this.updateCamera(1)
    this.camX = this.px - this.worldViewW() * 0.5
    this.camY = this.py - this.worldViewH() * 0.42
    this.emitHud()
  }

  debugDungeonShot(): void {
    if (!this.dungeon) this.enterDungeon('combo')
    this.save.exp = Math.max(this.save.exp, 28)
    this.combo = 56
    this.comboTimer = 4
    this.autoBattle = false
    const stand = nearestWalkable(this.obstacles, this.dungeon!.spawnX - 28, this.dungeon!.spawnY + 36, true, this.viewMapId())
    this.px = stand.x
    this.py = stand.y
    const mob = this.enemies.find((e) => e.alive)
    if (mob) {
      this.lockTarget(mob)
      this.hurtEnemy(mob, 0.35, false)
      this.attackAnim = HERO_ATTACK_POSE_SEC
      this.spawnAttackAfterimages()
      this.spawnFx('blade', this.px + 30, this.py - 16, 168, 1.2, 0)
      this.floats.push({ x: mob.x, y: mob.y - 42, vy: -16, life: 3, text: '188', color: '#fff8ee', size: 18 })
    }
    this.updateCamera(1)
    this.emitHud()
  }

  private refreshStats(): void {
    const hpRatio = this.stats.maxHp ? this.save.hp / this.stats.maxHp : 1
    const mpRatio = this.stats.maxMp ? this.save.mp / this.stats.maxMp : 1
    this.stats = computeStats(this.save, this.combo)
    this.save.hp = clamp(Math.round(this.stats.maxHp * hpRatio), 1, this.stats.maxHp)
    this.save.mp = clamp(Math.round(this.stats.maxMp * mpRatio), 0, this.stats.maxMp)
    this.syncTitlesAndRanks()
  }

  equipTitle(id: TitleId): void {
    if (!titleUnlocked(this.save, id) && !(this.save.unlockedTitles ?? []).includes(id)) {
      this.note('此稱號尚未解鎖')
      this.audio.fail()
      return
    }
    this.save.titleId = id
    this.refreshStats()
    this.note(`佩戴稱號：${TITLES[id].name}`)
    this.audio.ui()
    this.persist()
    this.emitHud()
  }

  private syncTitlesAndRanks(): void {
    const unlocked = new Set<TitleId>(this.save.unlockedTitles ?? ['churu'])
    unlocked.add('churu')
    for (const id of unlockedTitles(this.save)) unlocked.add(id)
    const rank = bestPlayerRank(this.save, this.stats.power)
    const prev = this.save.bestRank ?? 99
    if (prev >= 99) {
      this.save.bestRank = rank
    } else if (rank < prev) {
      this.save.bestRank = rank
      if (this.rankToastCd <= 0) {
        if (rank <= 1) this.note('恭喜登上江湖榜首！解鎖稱號【天下第一】')
        else if (rank <= 10) this.note(`恭喜躋身江湖十傑！目前最佳第 ${rank} 名`)
        else this.note(`江湖排名上升至第 ${rank} 名`)
        this.rankToastCd = 4
      }
    }
    if ((this.save.bestRank ?? 99) <= 10) unlocked.add('shijie')
    if ((this.save.bestRank ?? 99) <= 1) unlocked.add('tianxia')
    if (titleUnlocked(this.save, 'bairen')) unlocked.add('bairen')
    if (titleUnlocked(this.save, 'lianzhan')) unlocked.add('lianzhan')
    if (titleUnlocked(this.save, 'qijing')) unlocked.add('qijing')
    if (titleUnlocked(this.save, 'jingmai')) unlocked.add('jingmai')
    if (titleUnlocked(this.save, 'shenbing')) unlocked.add('shenbing')
    const ranks = {
      power: buildLeaderboard(this.save, 'power', this.stats.power).playerRank,
      level: buildLeaderboard(this.save, 'level', this.stats.power).playerRank,
      combo: buildLeaderboard(this.save, 'combo', this.stats.power).playerRank,
      mount: buildLeaderboard(this.save, 'mount', this.stats.power).playerRank,
      meridian: buildLeaderboard(this.save, 'meridian', this.stats.power).playerRank,
      gear: buildLeaderboard(this.save, 'gear', this.stats.power).playerRank,
    }
    if (ranks.power <= 1) unlocked.add('tianxia')
    if (ranks.level <= 1) unlocked.add('zongshi')
    if (ranks.mount <= 1) unlocked.add('shenqi')
    if (ranks.meridian <= 1) unlocked.add('qijingzun')
    if (ranks.combo <= 1) unlocked.add('wanren')
    if (ranks.gear <= 1) unlocked.add('jujiang')
    if (ranks.power <= 3 || ranks.level <= 3 || ranks.combo <= 3 || ranks.mount <= 3 || ranks.meridian <= 3 || ranks.gear <= 3) {
      unlocked.add('bangshang')
    }
    this.save.unlockedTitles = [...unlocked] as TitleId[]
    if (!this.save.titleId || !unlocked.has(this.save.titleId)) this.save.titleId = 'churu'
  }

  note(text: string): void {
    this.toast = text
    this.toastLife = 2.4
  }

  private pushLog(text: string, tone: CombatLog['tone']): void {
    this.logs.push({ id: this.nextId++, text, tone })
    if (this.logs.length > 40) this.logs.splice(0, this.logs.length - 40)
  }

  private emitHud(): void {
    this.onHud?.(this.snapshot())
  }

  private update(dt: number): void {
    this.time += dt
    this.save.playTime += dt
    ensureDaily(this.save)
    this.save.onlineSecondsToday = (this.save.onlineSecondsToday ?? 0) + dt
    this.updateCompanion(dt)
    this.updateTimedEvents()
    this.toastLife = Math.max(0, this.toastLife - dt)
    this.appearancePulse = Math.max(0, this.appearancePulse - dt)
    this.syncAppearancePulse()
    this.tickSafeZoneToast()
    tickOcclusionFades(this.occlusionPieces, this.px, this.py, dt)
    this.relicFxHold = Math.max(0, this.relicFxHold - dt)
    this.hiddenFlash = Math.max(0, this.hiddenFlash - dt)
    this.peacockBloom = Math.max(0, this.peacockBloom - dt)
    this.rankToastCd = Math.max(0, this.rankToastCd - dt)
    this.portalLock = Math.max(0, this.portalLock - dt)
    this.saveTimer += dt
    if (this.saveTimer > 5) {
      this.saveTimer = 0
      this.persist()
    }
    if (this.destRing) {
      this.destRing.life -= dt
      if (this.destRing.life <= 0) this.destRing = null
    }

    this.updateAmbient(dt)

    if (this.hitStop > 0) {
      this.hitStop -= dt
      this.hitStopCd = Math.max(0, this.hitStopCd - dt)
      this.shake = Math.max(0, this.shake - dt * 18)
      this.updateCameraPunch(dt)
      this.updateFx(dt * 0.25)
      this.accHud += dt
      if (this.accHud >= 0.1) {
        this.accHud = 0
        this.emitHud()
      }
      return
    }

    if (this.dead) {
      this.reviveTimer -= dt
      if (this.reviveTimer <= 0) this.revive()
      this.updateFx(dt)
      this.updateCameraPunch(dt)
      this.accHud += dt
      if (this.accHud >= 0.1) {
        this.accHud = 0
        this.emitHud()
      }
      return
    }

    this.readKeys()
    this.audio.setScene(this.dungeon || !this.inSafeZone(this.px, this.py) ? 'battle' : 'town')
    this.audio.tick(dt)
    this.refreshStatsSoft()
    this.hitStopCd = Math.max(0, this.hitStopCd - dt)
    this.updateCameraPunch(dt)
    this.updatePlayer(dt)
    this.updatePending()
    this.updateAutoQuest(dt)
    this.updateAuto(dt)
    this.updateEnemies(dt)
    this.updateJianghu(dt)
    this.updateProjectiles(dt)
    this.updateTelegraphs(dt)
    this.updateLoot(dt)
    this.updateFx(dt)
    this.updateRespawn(dt)
    this.updateCombo(dt)
    this.updateMeditate(dt)
    this.updateDungeon(dt)
    this.updateEscort(dt)
    this.updateRelics(dt)
    this.updatePortals()
    this.unlockMaps()
    if (this.levelUpFx > 0) this.levelUpFx = Math.max(0, this.levelUpFx - dt)
    if (this.comboBannerLife > 0) this.comboBannerLife = Math.max(0, this.comboBannerLife - dt)
    if (this.announceBannerLife > 0) this.announceBannerLife = Math.max(0, this.announceBannerLife - dt)

    this.input.attack = false
    this.input.skill = -1
    this.input.qinggong = false
    this.input.potion = false
    this.input.mpPotion = false
    this.input.loot = false

    this.accHud += dt
    if (this.accHud >= 0.1) {
      this.accHud = 0
      this.emitHud()
    }
  }

  private refreshStatsSoft(): void {
    this.stats = computeStats(this.save, this.combo)
    this.save.hp = clamp(this.save.hp, 0, this.stats.maxHp)
    this.save.mp = clamp(this.save.mp, 0, this.stats.maxMp)
  }

  private readKeys(): void {
    let mx = this.joyX
    let my = this.joyY
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1
    const len = Math.hypot(mx, my)
    if (len > 1) {
      mx /= len
      my /= len
    }
    this.input.mx = mx
    this.input.my = my
    if (len > 0.15) {
      this.pointerTarget = null
      this.pending = null
      this.autoPathing = false
      this.meditating = false
      this.pauseAutoQuest('自動任務已暫停')
    }
  }

  private updatePlayer(dt: number): void {
    const qg = QINGGONG[this.save.qinggongTier]!
    this.stamina = clamp(this.stamina + dt * 18, 0, qg.stamina)
    this.iframe = Math.max(0, this.iframe - dt)
    this.mountDefBuff = Math.max(0, this.mountDefBuff - dt)
    this.tickMountWard()
    this.attackCd = Math.max(0, this.attackCd - dt)
    this.attackAnim = Math.max(0, this.attackAnim - dt)
    this.mountFlash = Math.max(0, this.mountFlash - dt)
    this.gearFlash = Math.max(0, this.gearFlash - dt)
    if (this.ribbons.length < 3) this.ribbons = makeRibbons(this.px, this.py)
    const mounted = this.save.mounted && this.save.mountUnlocked
    const back = this.faceRight ? -1 : 1
    const trailX = this.moving ? this.moveVx : back
    const trailY = this.moving ? this.moveVy : 0
    const baseY = this.py - (mounted ? 78 : 58) - this.z
    const anchors = [
      [this.px + back * (mounted ? 8 : 5), baseY - 16],
      [this.px + back * (mounted ? 4 : 2), baseY - 4],
      [this.px + back * (mounted ? 10 : 6), baseY + 8],
    ] as const
    this.ribbons.forEach((nodes, i) => {
      const anchor = anchors[i] ?? anchors[0]!
      stepRibbon(nodes, anchor[0], anchor[1], trailX, trailY, this.moving, this.time, i * 1.3)
    })
    this.hitFlash = Math.max(0, this.hitFlash - dt)
    this.shake = Math.max(0, this.shake - dt * 18)
    for (let i = 0; i < this.skillCd.length; i++) this.skillCd[i] = Math.max(0, this.skillCd[i]! - dt)
    this.save.mp = clamp(this.save.mp + dt * 4.5, 0, this.stats.maxMp)
    const regen = 1.6 + passiveBonuses(this.save).regen
    if (this.save.hp < this.stats.maxHp) this.save.hp = clamp(this.save.hp + dt * regen, 0, this.stats.maxHp)
    if (!this.meditating) this.save.qi += dt * this.stats.qiRegen * 6

    if (this.input.potion) this.usePotion()
    if (this.input.mpPotion) this.useMpPotion()
    if (this.input.loot) this.lootNearby()

    if (this.qgTime > 0) {
      this.qgTime -= dt
      const t = 1 - this.qgTime / this.qgDur
      this.z = Math.sin(t * Math.PI) * (qg.jump + 22)
      const stepped = resolveMove(this.obstacles, this.px, this.py, this.px + this.qgDx * dt, this.py + this.qgDy * dt, 10, !!this.dungeon, this.viewMapId())
      this.px = stepped.x
      this.py = stepped.y
      this.qgGhostAcc += dt
      if (this.qgGhostAcc >= 0.07) {
        this.qgGhostAcc = 0
        this.afterimages.push({
          x: this.px,
          y: this.py,
          z: this.z,
          facing: this.facing,
          faceRight: this.faceRight,
          life: 0.46,
          color: '#e7fff4',
        })
        if (this.afterimages.length > 5) this.afterimages.splice(0, this.afterimages.length - 5)
      }
      this.moveSpeed = Math.hypot(this.qgDx, this.qgDy)
      this.tickGait(dt)
      this.clampPlayer()
      if (this.qgTime <= 0) {
        this.z = 0
        this.spawnFx('shock', this.px, this.py, 210, 0.5, 0)
        this.ring(this.px, this.py, 92, '#e7fff4')
        this.burst(this.px, this.py, 'rgba(214,196,160,0.95)', 18)
        this.burst(this.px, this.py, '#d8f3e4', 12)
      }
      this.updateCamera(dt)
      return
    }

    this.z = 0
    if (this.input.qinggong) this.tryQinggong()
    if (this.input.attack || this.input.skill >= 0) this.tryCombatAction()

    let mx = this.input.mx
    let my = this.input.my
    const chase = this.chasePoint()
    if (chase && Math.hypot(mx, my) < 0.1) {
      const dx = chase.x - this.px
      const dy = chase.y - this.py
      const d = Math.hypot(dx, dy)
      if (d < chase.stop) {
        this.pointerTarget = null
      } else {
        mx = dx / d
        my = dy / d
      }
    } else if (this.pointerTarget && Math.hypot(mx, my) < 0.1) {
      const wp = this.pathWaypoints[0] ?? this.pointerTarget
      const dx = wp.x - this.px
      const dy = wp.y - this.py
      const d = Math.hypot(dx, dy)
      if (d < 10) {
        this.pathWaypoints.shift()
        if (!this.pathWaypoints.length) {
          const remain = Math.hypot(this.pointerTarget.x - this.px, this.pointerTarget.y - this.py)
          if (remain < 12) {
            this.pointerTarget = null
            if (this.autoPathing && !this.pending) this.autoPathing = false
          }
        }
      } else {
        mx = dx / d
        my = dy / d
      }
    }

    const wantMove = Math.hypot(mx, my) > 0.08 && !this.meditating
    this.moveBlend += ((wantMove ? 1 : 0) - this.moveBlend) * Math.min(1, dt * 8)
    this.moving = this.moveBlend > 0.08 && !this.meditating
    this.stridePhase += dt * (this.save.mounted ? 11 : 13) * (0.35 + this.moveBlend)
    this.faceBlend += ((this.faceRight ? 1 : -1) - this.faceBlend) * Math.min(1, dt * 10)
    if (this.save.mountUnlocked && this.save.autoMount && this.moving && !this.save.mounted) {
      this.save.mounted = true
      this.mountFlash = 0.48
      this.refreshStatsSoft()
    }
    const ox = this.px
    const oy = this.py
    if (wantMove) {
      this.facing = Math.atan2(my, mx)
      if (Math.abs(mx) > 0.08) this.faceRight = mx > 0
      const spd = this.stats.spd * (this.save.mounted ? 1 : 0.92) * (0.35 + this.moveBlend * 0.65)
      const next = resolveMove(this.obstacles, this.px, this.py, this.px + mx * spd * dt, this.py + my * spd * dt, 10, !!this.dungeon, this.viewMapId())
      this.px = next.x
      this.py = next.y
      const contact = Math.sin(this.stridePhase)
      if (this.save.mounted && this.lastFootContact <= 0 && contact > 0) {
        this.particles.push({
          x: this.px + (this.faceRight ? 6 : -6),
          y: this.py + 3,
          z: 1,
          vx: rand(-10, 10),
          vy: rand(-6, 2),
          vz: rand(6, 14),
          life: 0.32,
          max: 0.32,
          size: 3.4,
          color: this.viewMapId() === 'desert' ? 'rgba(214,176,104,0.75)' : 'rgba(90,70,48,0.5)',
        })
      }
      this.lastFootContact = contact
      if (!this.save.mounted) {
        this.footDustAcc += dt
        if (this.footDustAcc >= 0.28) {
          this.footDustAcc = 0
          const backX = this.faceRight ? -1 : 1
          const dust = dustColors(this.save)
          for (let i = 0; i < 5; i++) {
            this.particles.push({
              x: this.px + backX * (5 + i * 2.4) + rand(-3, 3),
              y: this.py + 3,
              z: 0.8,
              vx: backX * rand(14, 24) + rand(-3, 3),
              vy: rand(-2, 2),
              vz: rand(7, 13),
              life: 0.35,
              max: 0.35,
              size: rand(7.2, 10.4),
              color: i === 0 ? dust[0] : dust[1],
            })
          }
        }
      } else if (Math.random() < 0.35) {
        this.particles.push({
          x: this.px + rand(-6, 6),
          y: this.py + 2,
          z: 2,
          vx: rand(-12, 12),
          vy: rand(-8, 4),
          vz: rand(8, 18),
          life: 0.28,
          max: 0.28,
          size: 3.2,
          color: this.viewMapId() === 'desert' ? 'rgba(214,176,104,0.7)' : 'rgba(90,70,48,0.45)',
        })
      }
    } else if (!this.save.mounted) {
      this.footDustAcc = 0.28
    }
    const traveled = dt > 0 ? Math.hypot(this.px - ox, this.py - oy) / dt : 0
    const ease = 1 - Math.exp(-9 * dt)
    this.moveSpeed += (traveled - this.moveSpeed) * ease
    const ivx = dt > 0 ? (this.px - ox) / dt : 0
    const ivy = dt > 0 ? (this.py - oy) / dt : 0
    this.moveVx += (ivx - this.moveVx) * ease
    this.moveVy += (ivy - this.moveVy) * ease
    this.tickGait(dt)
    if (this.save.mounted && gaitMoving(this.moveSpeed)) this.spawnHoofGallop(mx, my)
    else this.hoofIdleAcc = 0
    this.audio.setGallop(!!(this.save.mounted && this.save.mountUnlocked && gaitMoving(this.moveSpeed)))
    this.tickAutoPathStuck(dt, wantMove)
    this.clampPlayer()
    if (!(this.autoPathing || this.autoQuest)) this.separatePlayerFromMobs()
    this.updateCamera(dt)
  }

  private separatePlayerFromMobs(): void {
    for (const e of this.enemies) {
      if (!e.alive) continue
      const dx = this.px - e.x
      const dy = this.py - e.y
      const d = Math.hypot(dx, dy) || 0.001
      const min = e.radius + 12
      if (d >= min) continue
      const push = (min - d) * 0.55
      const next = resolveMove(
        this.obstacles,
        this.px,
        this.py,
        this.px + (dx / d) * push,
        this.py + (dy / d) * push,
        10,
        !!this.dungeon,
        this.viewMapId(),
      )
      this.px = next.x
      this.py = next.y
    }
  }

  private tickGait(dt: number): void {
    if (gaitMoving(this.moveSpeed)) {
      const fps = 8.6 + Math.min(3.4, this.moveSpeed / 48)
      this.gallopAnim += dt * fps
      this.runAnim += dt * (fps * 0.94)
    }
    this.mountFrame = this.save.mounted && gaitMoving(this.moveSpeed) ? Math.floor(this.gallopAnim) % 4 : 0
    this.walkFrame = !this.save.mounted && gaitMoving(this.moveSpeed) ? Math.floor(this.runAnim) % 4 : 0
  }

  private tickAutoPathStuck(dt: number, wantMove: boolean): void {
    const pathing = (this.autoPathing || this.autoQuest) && !!this.pointerTarget
    const fighting =
      this.autoBattle &&
      !!this.enemies.find((e) => e.alive && e.id === this.targetId && Math.hypot(e.x - this.px, e.y - this.py) < 70)
    if (!pathing || !wantMove || fighting) {
      this.autoPathStuckT = 0
      this.autoPathStuckX = this.px
      this.autoPathStuckY = this.py
      return
    }
    this.autoPathStuckT += dt
    if (this.autoPathStuckT < 0.6) return
    const moved = Math.hypot(this.px - this.autoPathStuckX, this.py - this.autoPathStuckY)
    this.autoPathStuckT = 0
    this.autoPathStuckX = this.px
    this.autoPathStuckY = this.py
    const goal = this.pointerTarget
    if (!goal || moved >= 4) return
    if (Math.hypot(goal.x - this.px, goal.y - this.py) < 16) return
    const dx = goal.x - this.px
    const dy = goal.y - this.py
    const len = Math.hypot(dx, dy) || 1
    const tx = (-dy / len) * this.autoPathDetourSign
    const ty = (dx / len) * this.autoPathDetourSign
    this.autoPathDetourSign *= -1
    const nudged = resolveMove(this.obstacles, this.px, this.py, this.px + tx * 22, this.py + ty * 22, 10, !!this.dungeon, this.viewMapId())
    this.px = nudged.x
    this.py = nudged.y
    this.pathWaypoints = []
    this.setPath(goal.x, goal.y, true)
  }

  private chasePoint(): { x: number; y: number; stop: number } | null {
    if (this.pending?.kind === 'attack') {
      const e = this.enemies.find((x) => x.alive && x.id === this.pending!.id)
      if (!e) {
        this.pending = null
        return null
      }
      return { x: e.x, y: e.y, stop: MELEE_RANGE }
    }
    if (this.queuedSkill >= -1 && this.targetId) {
      const e = this.enemies.find((x) => x.alive && x.id === this.targetId)
      if (e) {
        const range = this.queuedSkill >= 0 ? SKILL_RANGE : MELEE_RANGE
        if (dist(e.x, e.y, this.px, this.py) > range) return { x: e.x, y: e.y, stop: range - 6 }
      }
    }
    return null
  }

  private tryCombatAction(): void {
    const target = this.enemies.find((e) => e.alive && e.id === this.targetId)
    if (target) {
      const range = this.input.skill >= 0 ? SKILL_RANGE : MELEE_RANGE + 8
      const d = dist(target.x, target.y, this.px, this.py)
      this.facing = Math.atan2(target.y - this.py, target.x - this.px)
      if (Math.abs(target.x - this.px) > 4) this.faceRight = target.x >= this.px
      if (d > range) {
        this.pending = { kind: 'attack', id: target.id, x: target.x, y: target.y }
        this.setPath(target.x, target.y, false)
        return
      }
    }
    if (this.input.skill >= 0) this.trySkill(this.input.skill)
    else this.tryAttack()
    this.queuedSkill = -2
  }

  private tryQinggong(dirX?: number, dirY?: number): void {
    const qg = QINGGONG[this.save.qinggongTier]!
    const cost = 34 - this.save.qinggongTier * 3
    if (this.stamina < cost || this.qgTime > 0) return
    let dx = dirX ?? this.mouseWorld.x - this.px
    let dy = dirY ?? this.mouseWorld.y - this.py
    if (dirX == null && Math.hypot(this.input.mx, this.input.my) > 0.15) {
      dx = this.input.mx
      dy = this.input.my
    }
    if (Math.hypot(dx, dy) < 8) {
      dx = Math.cos(this.facing)
      dy = Math.sin(this.facing)
    }
    const len = Math.hypot(dx, dy) || 1
    dx /= len
    dy /= len
    this.stamina -= cost
    this.qgDur = 0.46 + this.save.qinggongTier * 0.03
    this.qgTime = this.qgDur
    this.qgGhostAcc = 0.07
    this.qgDx = (dx * qg.dist) / this.qgDur
    this.qgDy = (dy * qg.dist) / this.qgDur
    this.iframe = qg.iframe
    this.facing = Math.atan2(dy, dx)
    if (Math.abs(dx) > 0.08) this.faceRight = dx > 0
    this.note(`施展輕功：${qg.name}`)
    this.audio.qinggong()
    this.burst(this.px, this.py, this.save.qinggongTier >= 2 ? '#f0d9a0' : '#d8f3e4', 10)
    this.spawnFx('blade', this.px, this.py - 16, 120, 0.22, this.facing)
  }

  private tryAttack(): void {
    if (this.attackCd > 0) return
    const sect = SECTS[this.save.sect]
    this.comboStep = (this.comboStep + 1) % 3
    this.attackCd = this.comboStep === 2 ? 0.42 : 0.28
    this.attackAnim = HERO_ATTACK_POSE_SEC
    const reach = 62 + this.comboStep * 8
    const mul = 1 + this.comboStep * 0.18
    this.audio.slash()
    this.slashFx(reach, sect.color)
    this.spawnAttackAfterimages()
    const slashKind = this.comboStep === 1 ? 'crescent' : this.comboStep === 2 ? 'cross' : 'whirl'
    this.spawnFx(slashKind, this.px + Math.cos(this.facing) * 28, this.py - 18, this.comboStep === 0 ? 190 : 168, 0.32, this.facing)
    const sheet = (this.comboStep === 1 ? 1 : this.comboStep === 2 ? 2 : 0) as 0 | 1 | 2 | 3
    this.spawnSlashVfx(sheet, this.px + Math.cos(this.facing) * 34, this.py - 20, this.facing, this.comboStep === 2 ? 1.38 : 1.28, sect.color, !this.faceRight)
    if (this.comboStep === 2) {
      this.spawnSlashVfx(3, this.px + Math.cos(this.facing) * 28, this.py - 24, this.facing, 1.05, '#ffe7a8', !this.faceRight)
    }
    if (this.combo >= 10) {
      this.spawnSlashVfx(0, this.px + Math.cos(this.facing) * 22, this.py - 16, this.facing, 0.92, '#7ef0ff', false)
    }
    if (this.comboStep === 0) {
      this.applyHitFeel(false, this.facing, 0.015, 2.4)
    }
    const locked = this.enemies.find((e) => e.alive && e.id === this.targetId)
    if (locked && dist(locked.x, locked.y, this.px, this.py) <= reach + locked.radius + 10) {
      this.hurtEnemy(locked, mul, false)
      this.tryBowProc()
      this.tryRelicProc()
      return
    }
    for (const e of this.enemies) {
      if (!e.alive) continue
      if (dist(e.x, e.y, this.px, this.py) <= reach + e.radius) {
        const ang = Math.atan2(e.y - this.py, e.x - this.px)
        let diff = Math.abs(ang - this.facing)
        if (diff > Math.PI) diff = Math.PI * 2 - diff
        if (diff < 1.25 || dist(e.x, e.y, this.px, this.py) < 36) this.hurtEnemy(e, mul, false)
      }
    }
    this.tryBowProc()
    this.tryRelicProc()
  }

  private trySkill(index: number): void {
    const skillId = this.save.hotbarSkills?.[index]
    if (!skillId) {
      this.note('此快捷欄尚未裝配武學')
      return
    }
    const def = martialById(skillId)
    if (!def || !isLearned(this.save, skillId)) {
      this.note('尚未學會此武學')
      return
    }
    if (def.shape === 'strike' || skillId === BASIC_STRIKE_ID) {
      this.tryAttack()
      this.emitSlotFx(index)
      return
    }
    const skill = scaledSkill(def, skillRank(this.save, skillId), this.save.sect)
    if (this.skillCd[index]! > 0) return
    if (this.save.mp < skill.mp) {
      this.note('內力不足')
      return
    }
    this.save.mp -= skill.mp
    this.skillCd[index] = skill.cd
    this.audio.skill(index, def.shape)
    this.attackAnim = HERO_ATTACK_POSE_SEC
    const dmgMul = skill.mul
    this.popBrush(this.px, this.py - 70, '「攻」', '#ffe7a0')
    const locked = this.enemies.find((e) => e.alive && e.id === this.targetId)
    if (locked) {
      this.facing = Math.atan2(locked.y - this.py, locked.x - this.px)
      if (Math.abs(locked.x - this.px) > 4) this.faceRight = locked.x >= this.px
    }

    if (def.shape === 'shield' || skillId === 'vajra-shield') {
      this.iframe = Math.max(this.iframe, 0.85)
      this.hitArc(skill.radius, dmgMul, Math.PI)
      this.ring(this.px, this.py, skill.radius, skill.color)
      this.spawnFx('shield', this.px, this.py - 10, 140, 0.4, 0)
    } else if (skill.shape === 'dash') {
      this.tryQinggong(Math.cos(this.facing), Math.sin(this.facing))
      this.hitArc(skill.radius, dmgMul, 1.4)
      this.spawnFx('blade', this.px, this.py - 24, 150, 0.32, this.facing)
      this.spawnSlashVfx(2, this.px + Math.cos(this.facing) * 36, this.py - 20, this.facing, 1.08, skill.color, !this.faceRight)
    } else if (skill.shape === 'line') {
      this.projectiles.push({
        x: this.px,
        y: this.py,
        vx: Math.cos(this.facing) * 420,
        vy: Math.sin(this.facing) * 420,
        life: skill.radius / 420,
        radius: 16,
        damage: this.stats.atk * dmgMul,
        color: skill.color,
        fromPlayer: true,
        slow: skillId === 'ice-art' || this.save.sect === 'hanshuang' ? 1.4 : 0,
      })
      this.burst(this.px, this.py, skill.color, 12)
      this.spawnFx(def.vfx === 'ice' ? 'ice' : 'blade', this.px + Math.cos(this.facing) * 50, this.py - 20, 150, 0.34, this.facing)
      this.spawnSlashVfx(1, this.px + Math.cos(this.facing) * 40, this.py - 18, this.facing, 1.05, skill.color, !this.faceRight)
    } else if (skill.shape === 'blink') {
      const target = locked ?? this.nearestEnemy(skill.radius + 40)
      if (target) {
        this.px = target.x - Math.cos(this.facing) * 28
        this.py = target.y - Math.sin(this.facing) * 28
        this.iframe = 0.25
        this.hurtEnemy(target, dmgMul, true)
      }
      this.hitArc(90, dmgMul * 0.7, Math.PI)
      this.burst(this.px, this.py, skill.color, 16)
      this.spawnFx('blade', this.px, this.py - 20, 150, 0.3, this.facing + 0.6)
      this.spawnSlashVfx(2, this.px, this.py - 18, this.facing, 1.1, skill.color, !this.faceRight)
    } else if (skill.shape === 'cone') {
      this.hitArc(skill.radius, dmgMul, 0.9)
      this.burst(this.px + Math.cos(this.facing) * 50, this.py + Math.sin(this.facing) * 50, skill.color, 18)
      this.spawnFx(def.vfx === 'fire' ? 'fire' : 'blade', this.px + Math.cos(this.facing) * 40, this.py - 10, 160, 0.36, this.facing)
      this.spawnSlashVfx(0, this.px + Math.cos(this.facing) * 28, this.py - 14, this.facing, 1.15, skill.color, false)
    } else if (skill.shape === 'nova' || skill.shape === 'rain') {
      this.hitArc(skill.radius, dmgMul, Math.PI)
      this.ring(this.px, this.py, skill.radius, skill.color)
      this.spawnFx(def.vfx === 'shield' ? 'seal' : def.vfx, this.px, this.py - 8, skill.shape === 'rain' ? 180 : 160, 0.45, 0)
      this.spawnFx('seal', this.px, this.py, 170, 0.5, 0)
      this.spawnSlashVfx(0, this.px, this.py - 12, this.facing, 1.2, skill.color, false)
      this.spawnSlashVfx(3, this.px + Math.cos(this.facing) * 30, this.py - 18, this.facing, 1.1, '#ffe7a8', !this.faceRight)
      if (skillId === 'ice-art' || this.save.sect === 'hanshuang') {
        for (const e of this.enemies) {
          if (e.alive && dist(e.x, e.y, this.px, this.py) < skill.radius + e.radius) e.slow = 1.8
        }
      }
    }
    this.emitSlotFx(index)
  }

  private emitSlotFx(index: number): void {
    const slotFx = (['beams', 'firedragon', 'lightning', 'frost', 'swordrain'] as const)[index] ?? 'beams'
    this.spawnFx(slotFx, this.px, this.py - 8, slotFx === 'swordrain' ? 280 : 250, 0.95, this.facing)
    if (slotFx === 'lightning' || slotFx === 'swordrain') {
      for (const e of this.enemies) {
        if (e.alive && dist(e.x, e.y, this.px, this.py) < 200) {
          this.spawnFx(slotFx === 'lightning' ? 'lightning' : 'shock', e.x, e.y, 140, 0.5, 0)
        }
      }
    }
    this.applyHitFeel(true, this.facing, 0.034, 4.2)
  }

  private hitArc(radius: number, mul: number, half: number): void {
    for (const e of this.enemies) {
      if (!e.alive) continue
      if (dist(e.x, e.y, this.px, this.py) > radius + e.radius) continue
      if (half < Math.PI) {
        const ang = Math.atan2(e.y - this.py, e.x - this.px)
        let diff = Math.abs(ang - this.facing)
        if (diff > Math.PI) diff = Math.PI * 2 - diff
        if (diff > half) continue
      }
      this.hurtEnemy(e, mul, false)
    }
  }

  private hurtEnemy(e: Enemy, mul: number, forceCrit: boolean, fromSkill = false): void {
    e.tagged = true
    e.aggro = true
    e.ai = 'chase'
    const crit = forceCrit || Math.random() < this.stats.crit
    const bow = BOWS[this.save.bowTier ?? 0] ?? BOWS[0]!
    const pierce = bow.ignoreDef ?? 0
    let dmg = Math.max(1, this.stats.atk * mul * rand(0.9, 1.12) - e.def * 0.45 * (1 - pierce))
    if (crit) dmg *= 1.85
    if ((e.elite || e.boss) && this.stats.comboEliteMul > 1) dmg *= this.stats.comboEliteMul
    if (this.save.mountUnlocked && this.save.mountTier >= 2 && e.hp < e.maxHp * 0.35) dmg *= 1.06
    e.hp -= dmg
    e.hitFlash = 0.2
    e.flinch = 0.12
    const ang = Math.atan2(e.y - this.py, e.x - this.px)
    e.x += Math.cos(ang) * (e.boss ? 10 : 22)
    e.y += Math.sin(ang) * (e.boss ? 10 : 22)
    e.lean = (e.faceRight ? -1 : 1) * 0.18
    this.floats.push({
      x: e.x,
      y: e.y - 36,
      vy: crit ? -48 : -36,
      life: crit ? 0.9 : 0.7,
      max: crit ? 0.9 : 0.7,
      text: `${Math.floor(dmg)}`,
      color: crit ? '#ffcf4a' : '#fff8ee',
      size: crit ? 26 : 15,
      crit,
    })
    this.burst(e.x, e.y, crit ? '#ffd36a' : '#f2e2c4', crit ? 10 : 4)
    this.impacts.push({
      x: e.x,
      y: e.y - 16,
      life: crit ? 0.22 : 0.16,
      max: crit ? 0.22 : 0.16,
      crit,
      color: crit ? '#ffd36a' : '#f0d9a0',
    })
    if (crit) {
      this.playHitSfx(true)
      this.popBrush(e.x, e.y - 58, Math.random() < 0.5 ? '「暴」' : '「斬」', '#ffb347')
      this.applyHitFeel(true, ang, 0.036, 4.6)
    } else {
      this.playHitSfx(false)
      this.applyHitFeel(false, ang, 0.015, 2.4)
    }
    if (e.hp <= 0) this.killEnemy(e, true)
    else if (!fromSkill) this.procMountSkills(e)
  }

  private killEnemy(e: Enemy, byPlayer: boolean): void {
    e.alive = false
    e.hp = 0
    e.ai = 'dead'
    e.dying = 0.45
    e.respawn = e.boss ? BOSS_RESPAWN : rand(MOB_RESPAWN_MIN, MOB_RESPAWN_MAX)
    if (e.boss && !this.dungeon) this.bossTimer = e.respawn
    if (e.noRespawn) e.respawn = 9999
    if (this.targetId === e.id) this.targetId = null
    if (!byPlayer) return
    this.save.kills += 1
    this.combo += 1
    this.comboTimer = COMBO_WINDOW + passiveBonuses(this.save).combo
    this.save.bestCombo = Math.max(this.save.bestCombo ?? 0, this.combo)
    const prevTier = comboTier(this.combo - 1)
    const nowTier = comboTier(this.combo)
    if (nowTier > prevTier) {
      const label = COMBO_TIERS[nowTier]!.label
      this.note(`${label}！${COMBO_TIERS[nowTier]!.bonus}`)
      this.audio.combo()
      if (nowTier >= 5) this.audio.gong()
      this.applyHitFeel(true, this.facing, 0.03, nowTier >= 4 ? 5 : 3.6)
      const brush = nowTier >= 7 ? '「無敵」' : nowTier >= 6 ? '「如麻」' : nowTier >= 5 ? '「百連斬」' : nowTier >= 4 ? '「破竹」' : '「斬」'
      const color = nowTier >= 7 ? '#ff4d4d' : nowTier >= 5 ? '#ffe08a' : '#ffd27a'
      this.popBrush(this.px, this.py - 90, brush, color)
      if (nowTier >= 5) {
        this.comboBanner = '百連斬'
        this.comboBannerLife = 1.8
      }
      if (nowTier >= 6) {
        this.comboBanner = '如麻'
        this.comboBannerLife = 2.2
        this.popBrush(this.px, this.py - 120, '「如麻」', '#ff6a3a')
      }
      if (nowTier >= 7) {
        this.comboBanner = '五百連斬・無敵'
        this.comboBannerLife = 2.8
        this.popBrush(this.px, this.py - 148, '「無敵」', '#ff3b3b')
      }
      this.hitStop = Math.max(this.hitStop, 0.055)
    }
    if (this.dungeon) this.onDungeonKill()
    const exp = Math.floor((e.boss ? 48 : 10) * (1 + this.save.level * 0.08) * (1 + this.stats.comboExp) * (isDoubleExpHour() ? 2 : 1))
    this.gainExp(exp)
    if (e.boss && isWorldBossHour() && dailyCount(this.save, 'worldboss') < 1) {
      bumpDaily(this.save, 'worldboss')
      addGem(this.save, 'ruby', 3, 1)
      this.save.refineStones = (this.save.refineStones ?? 0) + 1
      this.note('世界首領伏誅，獲得高階寶石與精煉石')
    }
    this.save.gold += e.boss ? 800 + this.save.level * 40 : 48 + Math.floor(this.save.level * 6)
    this.save.qi += e.boss ? 280 : 42 + Math.floor(this.save.level * 2) + (Math.random() < 0.35 ? 18 : 0)
    this.save.xiuwei += e.boss ? 6 : Math.random() < 0.25 ? 1 : 0
    this.trackQuestKill(e)
    this.audio.death()
    this.dropLoot(e)
    this.audio.loot()
    this.burst(e.x, e.y, e.accent, e.boss ? 18 : 8)
    this.popBrush(e.x, e.y - 40, '「破」', '#f0d9a0')
    if (e.boss) {
      this.save.bosses += 1
      this.note(`${e.name} 伏誅！寶光沖天`)
      this.pushLog(`${e.name} 伏誅，寶光沖天`, 'combat')
      this.spawnFx('fire', e.x, e.y - 20, 180, 0.5, 0)
    }
  }

  private trackQuestKill(e: Enemy): void {
    const def = currentMain(this.save)
    if ((this.save.mainQuest ?? 1) > 10) {
      this.save.dailyKills = (this.save.dailyKills ?? 0) + 1
      return
    }
    if (!def || !this.save.questAccepted) return
    if (def.kind === 'kill' && e.name === def.mobName) {
      this.save.questKills = (this.save.questKills ?? 0) + 1
    }
    if (def.kind === 'boss' && e.boss && this.save.mapId === def.mapId) {
      this.save.questKills = 1
    }
  }

  private dropLoot(e: Enemy): void {
    const n = e.boss ? 6 : Math.random() < 0.62 ? 1 : 0
    for (let i = 0; i < n; i++) {
      const rarity = rollRarity(e.boss, this.combo / 800)
      const item = makeItem(this.save.level + (e.boss ? 2 : 0), rarity, sectWeaponName(this.save))
      this.spawnLoot({
        kind: 'item',
        item,
        amount: 1,
        rarity,
        label: `【${RARITY_MARK[rarity]}】${item.name}`,
        x: e.x,
        y: e.y,
      })
    }
    this.spawnLoot({
      kind: 'gold',
      amount: e.boss ? 1600 + this.save.level * 80 : 90 + this.save.level * 12,
      rarity: 'orange',
      label: `銅錢 ×${e.boss ? 1600 + this.save.level * 80 : 90 + this.save.level * 12}`,
      x: e.x,
      y: e.y,
    })
    if (e.boss || Math.random() < 0.28) {
      this.spawnLoot({
        kind: 'stone',
        amount: e.boss ? 3 : 1,
        rarity: 'blue',
        label: '強化石',
        x: e.x,
        y: e.y,
      })
    }
    if (e.name === '碧鱗妖蛇' || Math.random() < 0.12) {
      if (e.name === '碧鱗妖蛇') {
        this.spawnLoot({ kind: 'gall', amount: 1, rarity: 'green', label: '蛇膽', x: e.x, y: e.y })
      }
    }
    if (e.boss || Math.random() < 0.22) {
      this.spawnLoot({ kind: 'pill', amount: e.boss ? 3 : 1, rarity: 'orange', label: '煉骨丹', x: e.x, y: e.y })
    }
    if (e.boss || Math.random() < 0.16) {
      this.save.hiddenRoses = (this.save.hiddenRoses ?? 0) + (e.boss ? 2 : 1)
    }
    if (e.boss || e.elite || Math.random() < 0.2) {
      this.save.hiddenTargets = (this.save.hiddenTargets ?? 0) + (e.boss ? 8 : 2)
    }
    if (e.boss || e.elite || Math.random() < 0.14) {
      this.save.artifactEssence = (this.save.artifactEssence ?? 0) + (e.boss ? 2 : 1)
    }
    if (e.boss || e.elite || Math.random() < 0.14) {
      this.save.hiddenOre = (this.save.hiddenOre ?? 0) + (e.boss ? 2 : 1)
    }
    if (Math.random() < 0.16) {
      this.spawnLoot({ kind: 'qi', amount: 120, rarity: 'purple', label: '真氣丹', x: e.x, y: e.y })
    }
    if (Math.random() < 0.18) {
      this.spawnLoot({ kind: 'potion', amount: 1, rarity: 'green', label: '金創藥', x: e.x, y: e.y })
    }
    const bookId = pickDropSkill(e.boss, e.elite)
    if (bookId) {
      const book = makeSkillBook(bookId)
      this.spawnLoot({
        kind: 'skillbook',
        item: book,
        amount: 1,
        rarity: book.rarity,
        label: `【秘笈】${book.name}`,
        x: e.x,
        y: e.y,
      })
    }
    const gemChance = e.boss ? 0.85 : e.elite ? 0.28 : 0.12
    if (Math.random() < gemChance) {
      const gem = pick(GEM_ORDER)
      const lv = e.boss ? (Math.random() < 0.35 ? 2 : 1) : 1
      this.spawnLoot({
        kind: 'gem',
        gem,
        gemLv: lv,
        amount: 1,
        rarity: lv >= 2 ? 'blue' : 'green',
        label: `${GEM_NAMES[gem]} Lv.${lv}`,
        x: e.x,
        y: e.y,
      })
    }
    if (e.boss || Math.random() < 0.08) {
      this.spawnLoot({ kind: 'bowstone', amount: 1, rarity: 'orange', label: '神弓進階石', x: e.x, y: e.y })
    }
    if (e.boss && Math.random() < 0.35) {
      this.spawnLoot({ kind: 'copper', amount: 1, rarity: 'purple', label: '經脈銅人', x: e.x, y: e.y })
    }
    if (e.boss || Math.random() < 0.1) {
      this.spawnLoot({ kind: 'iron', amount: e.boss ? 2 : 1, rarity: 'blue', label: '精鐵', x: e.x, y: e.y })
    }
  }

  private spawnLoot(partial: Omit<LootDrop, 'id' | 'z' | 'vx' | 'vy' | 'vz' | 'settled' | 'life'>): void {
    const origin = snapLootPosition(this.obstacles, partial.x, partial.y, !!this.dungeon, this.viewMapId())
    const ang = rand(0, Math.PI * 2)
    const spd = rand(28, 78)
    this.loot.push({
      ...partial,
      id: this.nextId++,
      x: origin.x,
      y: origin.y,
      z: 8,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd * 0.55,
      vz: rand(160, 240),
      settled: false,
      life: 36,
    })
  }

  private settleLoot(drop: LootDrop): void {
    const snapped = snapLootPosition(this.obstacles, drop.x, drop.y, !!this.dungeon, this.viewMapId())
    drop.x = snapped.x
    drop.y = snapped.y
    drop.z = 0
    drop.settled = true
    drop.vx = 0
    drop.vy = 0
  }

  private beginLootPickup(drop: LootDrop): void {
    const same = this.lootPickupId === drop.id
    this.pending = { kind: 'loot', id: drop.id, x: drop.x, y: drop.y }
    this.lootPickupId = drop.id
    const needPath = !same || (!this.pointerTarget && dist(drop.x, drop.y, this.px, this.py) >= 58)
    if (needPath) {
      this.setPath(drop.x, drop.y)
      this.destRing = { x: drop.x, y: drop.y, life: 0.7 }
    }
    if (!same) {
      this.lootStuckTime = 0
      this.lootStuckDist = dist(drop.x, drop.y, this.px, this.py)
    }
    if (dist(drop.x, drop.y, this.px, this.py) < 58) this.pickup(drop)
  }

  private pickup(drop: LootDrop): void {
    if (drop.life <= 0) return
    drop.life = 0
    if ((drop.kind === 'item' || drop.kind === 'skillbook') && drop.item) {
      if (this.save.inventory.length >= BAG_CAP && (this.autoBattle || this.autoQuest)) {
        this.autoEquipSilent()
        this.sellWeakSilent()
      }
      if (this.save.inventory.length >= BAG_CAP) {
        drop.life = 18
        this.note('背包已滿，請先出售低階裝')
        return
      }
      this.save.inventory.push(drop.item)
      this.note(`拾取 ${drop.label}`)
      this.pushLog(`拾取 ${drop.label}`, 'loot')
      const def = currentMain(this.save)
      if (def?.step === 6 && this.save.questAccepted && drop.kind === 'item') this.save.questLooted = true
      if (drop.kind === 'skillbook' && this.autoQuest) this.autoLearnBooks()
    } else if (drop.kind === 'stone') {
      this.save.stones += drop.amount
      this.note(`拾取強化石 ×${drop.amount}`)
    } else if (drop.kind === 'pill') {
      this.save.pills += drop.amount
      this.note('拾取煉骨丹')
    } else if (drop.kind === 'potion') {
      this.save.potions += drop.amount
      this.note('拾取金創藥')
    } else if (drop.kind === 'mpPotion') {
      this.save.mpPotions = (this.save.mpPotions ?? 0) + drop.amount
    } else if (drop.kind === 'gold') {
      this.save.gold += drop.amount
      this.note(`拾取銅錢 ×${drop.amount}`)
      if (drop.label === '天降寶箱') {
        bumpDaily(this.save, 'chests')
        if (Math.random() < 0.45) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) + 1
      }
    } else if (drop.kind === 'qi') {
      this.save.qi += drop.amount
      this.note('拾取真氣丹')
    } else if (drop.kind === 'gall') {
      this.save.snakeGalls = (this.save.snakeGalls ?? 0) + drop.amount
      this.note('拾取蛇膽')
    } else if (drop.kind === 'gem' && drop.gem) {
      addGem(this.save, drop.gem, drop.gemLv ?? 1, drop.amount)
      this.note(`拾取 ${drop.label}`)
      if (drop.label === '天降寶箱') {
        bumpDaily(this.save, 'chests')
        if (Math.random() < 0.45) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) + 1
      }
    } else if (drop.kind === 'copper') {
      this.save.copperMen = (this.save.copperMen ?? 0) + drop.amount
      this.note('拾取經脈銅人')
    } else if (drop.kind === 'bowstone') {
      this.save.bowStones = (this.save.bowStones ?? 0) + drop.amount
      this.note('拾取神弓進階石')
    } else if (drop.kind === 'iron') {
      this.save.iron = (this.save.iron ?? 0) + drop.amount
      this.note(`拾取精鐵 ×${drop.amount}`)
    }
    this.audio.pickup()
    if (this.lootPickupId === drop.id) {
      this.lootPickupId = null
      this.lootStuckTime = 0
    }
  }

  private lootNearby(): void {
    const drop = this.loot.find((d) => d.settled && dist(d.x, d.y, this.px, this.py) < 96)
    if (drop) this.pickup(drop)
    else this.note('附近沒有可拾取的戰利品')
  }

  private gainExp(amount: number): void {
    this.save.exp += amount
    while (this.save.exp >= expNeed(this.save.level)) {
      this.save.exp -= expNeed(this.save.level)
      this.save.level += 1
      this.refreshStats()
      this.save.hp = this.stats.maxHp
      this.save.mp = this.stats.maxMp
      this.note(`境界提升，等級 ${this.save.level}`)
      this.showAnnounce(`境界提升・${this.save.level}`, 2.4)
      this.audio.levelup()
      this.levelUpFx = 1.35
      this.spawnFx('lotus', this.px, this.py - 10, 220, 1.2, 0)
      this.spawnFx('shock', this.px, this.py, 180, 0.7, 0)
      this.ring(this.px, this.py, 90, '#ffe7a8')
    }
  }

  private usePotion(): void {
    if (this.save.potions <= 0) {
      this.note('金創藥已用盡')
      return
    }
    if (this.save.hp >= this.stats.maxHp) return
    this.save.potions -= 1
    this.save.hp = clamp(this.save.hp + this.stats.maxHp * 0.4, 0, this.stats.maxHp)
    this.floats.push({ x: this.px, y: this.py - 30, vy: -24, life: 0.7, text: '回春', color: '#8dffb0', size: 16 })
    this.audio.success()
  }

  private useMpPotion(): void {
    const n = this.save.mpPotions ?? 0
    if (n <= 0) {
      this.note('凝神散已用盡')
      return
    }
    if (this.save.mp >= this.stats.maxMp) return
    this.save.mpPotions = n - 1
    this.save.mp = clamp(this.save.mp + this.stats.maxMp * 0.45, 0, this.stats.maxMp)
    this.floats.push({ x: this.px, y: this.py - 30, vy: -24, life: 0.7, text: '凝神', color: '#8fd4ff', size: 16 })
    this.audio.success()
  }

  private updatePending(): void {
    if (!this.pending) return
    if (this.pending.kind === 'npc') {
      const npc = this.npcs.find((n) => n.id === this.pending!.id)
      if (npc && dist(npc.x, npc.y, this.px, this.py) < 110) {
        this.openDialogue(npc)
        this.pending = null
        this.pointerTarget = null
      }
    } else if (this.pending.kind === 'loot') {
      const drop = this.loot.find((d) => d.id === this.pending!.id)
      if (!drop) {
        this.pending = null
        this.lootPickupId = null
        return
      }
      if (dist(drop.x, drop.y, this.px, this.py) < 58) {
        this.pickup(drop)
        this.pending = null
        this.pointerTarget = null
        this.pathWaypoints = []
      }
    } else if (this.pending.kind === 'attack') {
      const e = this.enemies.find((x) => x.alive && x.id === this.pending!.id)
      if (!e) {
        this.pending = null
        return
      }
      if (dist(e.x, e.y, this.px, this.py) <= MELEE_RANGE + 8) {
        this.tryAttack()
      }
    }
  }

  private updateAutoQuest(dt: number): void {
    if (this.escort?.auto) {
      this.updateAutoEscort()
      return
    }
    if (!this.autoQuest || this.dead) return
    if (this.dungeon) {
      this.autoQuestStatus = '自動任務 · 離開副本'
      this.exitDungeon(false)
      return
    }
    this.autoLearnBooks()
    this.autoUpgradeBooks()
    this.dialogueNpc = null
    if (this.save.mountUnlocked && !this.save.mounted) {
      this.save.mounted = true
      this.refreshStatsSoft()
    }
    if (this.save.hp < this.stats.maxHp * 0.42 && this.save.potions > 0) this.usePotion()
    if (this.save.mp < this.stats.maxMp * 0.28 && (this.save.mpPotions ?? 0) > 0) this.useMpPotion()
    const danger = this.telegraphs.find((t) => dist(t.x, t.y, this.px, this.py) < t.radius + 12)
    if (danger) this.tryQinggong(this.px - danger.x, this.py - danger.y)

    if (this.save.inventory.length >= BAG_CAP - 2) {
      this.autoEquipSilent()
      this.sellWeakSilent()
    }

    const plan = autoQuestPlan(this.save)
    if (!plan) {
      this.autoQuestStatus = '自動任務 · 暫無追蹤目標'
      this.autoBattle = false
      this.tickAutoQuestWatchdog(dt, null)
      return
    }
    this.autoQuestStatus = plan.status

    const traveling = plan.mapId !== this.save.mapId
    const bagHasRoom = this.save.inventory.length < BAG_CAP
    const nearbyLoot = bagHasRoom ? this.nearestLoot(plan.phase === 'boss' ? 280 : 150) : null
    if (nearbyLoot?.settled) {
      const lootDist = dist(nearbyLoot.x, nearbyLoot.y, this.px, this.py)
      const questLoot = plan.phase === 'boss'
      if (questLoot || (!traveling && lootDist < 150)) {
        this.autoBattle = false
        this.beginLootPickup(nearbyLoot)
        if (lootDist < 58) this.pickup(nearbyLoot)
        if (questLoot || lootDist > 58) {
          this.tickAutoQuestWatchdog(dt, plan)
          return
        }
      }
    }

    if (traveling) {
      this.autoBattle = false
      this.travelTowardMap(plan.mapId)
      this.tickAutoQuestWatchdog(dt, plan)
      return
    }

    if (plan.phase === 'accept' || plan.phase === 'turnin' || plan.phase === 'daily-accept' || plan.phase === 'daily-turnin') {
      this.autoBattle = false
      this.handleAutoTalk(plan.npcKey ?? 'chief', plan.x, plan.y)
      this.tickAutoQuestWatchdog(dt, plan)
      return
    }

    if (plan.phase === 'enhance') {
      this.handleAutoEnhance(plan.x, plan.y)
      this.tickAutoQuestWatchdog(dt, plan)
      return
    }

    if (plan.phase === 'upgrade') {
      this.handleAutoUpgrade(plan.x, plan.y)
      this.tickAutoQuestWatchdog(dt, plan)
      return
    }

    if (plan.phase === 'boss') {
      this.handleAutoBoss(plan.x, plan.y)
      this.tickAutoQuestWatchdog(dt, plan)
      return
    }

    this.autoBattle = true
    this.autoPathing = true
    const prey = this.huntTarget()
    if (prey) this.lockTargetSilent(prey)
    const campDist = dist(plan.x, plan.y, this.px, this.py)
    if (campDist > 70 && !prey) this.pathTo(plan.x, plan.y)
    this.tickAutoQuestWatchdog(dt, plan)
  }

  private handleAutoTalk(npcKey: string, x: number, y: number): void {
    const npc =
      this.npcs.find((n) => npcMatchesKey(n, npcKey) || n.id === npcKey) ??
      this.npcs.find((n) => dist(n.x, n.y, x, y) < 18)
    if (!npc) {
      this.pathTo(x, y)
      return
    }
    if (dist(npc.x, npc.y, this.px, this.py) > 108) {
      this.pathTo(npc.x, npc.y + 12)
      return
    }
    this.pointerTarget = null
    this.pending = null
    this.pathWaypoints = []
    const dlg = dialogueFor(this.save, npc)
    if (dlg.canTurnIn) {
      this.turnInQuestFrom(npc, true)
      const next = dialogueFor(this.save, npc)
      if (next.canAccept) this.acceptQuestFrom(npc, true)
      const after = currentMain(this.save)
      if (after?.kind === 'talk' && this.save.questAccepted && isQuestDone(this.save, after)) {
        this.turnInQuestFrom(npc, true)
        const chained = dialogueFor(this.save, npc)
        if (chained.canAccept) this.acceptQuestFrom(npc, true)
      }
      this.resetAutoQuestWatch()
      return
    }
    if (dlg.canAccept) {
      this.acceptQuestFrom(npc, true)
      const afterDlg = dialogueFor(this.save, npc)
      if (afterDlg.canTurnIn) {
        this.turnInQuestFrom(npc, true)
        const chained = dialogueFor(this.save, npc)
        if (chained.canAccept) this.acceptQuestFrom(npc, true)
      }
      this.resetAutoQuestWatch()
    }
  }

  private handleAutoEnhance(x: number, y: number): void {
    this.autoEquipSilent()
    if (maxEnhance(this.save) >= 1) {
      this.autoBattle = false
      const npc = this.npcs.find((n) => n.role === 'smith')
      if (npc) this.handleAutoTalk('smith', npc.x, npc.y)
      return
    }
    const slot = SLOT_ORDER.find((s) => this.save.equipment[s])
    const item = slot ? this.save.equipment[slot] : null
    const cost = item ? enhanceCost(item.enhance) : { stones: 1, gold: 20 }
    if (!item || this.save.stones < cost.stones || this.save.gold < cost.gold) {
      this.autoQuestStatus = '自動任務 · 籌備強化石與銅幣'
      this.farmNearby()
      return
    }
    if (dist(x, y, this.px, this.py) > 108) {
      this.autoBattle = false
      this.pathTo(x, y)
      return
    }
    this.autoBattle = false
    this.pointerTarget = null
    this.autoQuestStatus = '自動任務 · 開爐強化裝備'
    if (slot) this.enhanceSlot(slot)
  }

  private handleAutoUpgrade(x: number, y: number): void {
    const mountOk = (this.save.mountTier ?? 0) >= 1
    const merOk = (this.save.meridians.ren ?? 0) >= 1 && (this.save.meridians.du ?? 0) >= 1
    if (mountOk || merOk) {
      this.autoBattle = false
      const npc = this.npcs.find((n) => n.role === 'mount')
      if (npc) this.handleAutoTalk('tamer', npc.x, npc.y)
      return
    }
    const renCost = meridianCost(this.save.meridians.ren)
    const duCost = meridianCost(this.save.meridians.du)
    const canRen = this.save.meridians.ren < 1 && this.save.qi >= renCost.qi
    const canDu =
      this.save.meridians.ren >= 1 &&
      this.save.meridians.du < 1 &&
      this.save.qi >= duCost.qi
    const mountCost = MOUNT_ADVANCE_COST[this.save.mountTier] ?? MOUNT_ADVANCE_COST[0]!
    const canMount = !!this.save.mountUnlocked && this.save.mountTier < MOUNTS.length - 1 && this.save.pills >= mountCost.pills && this.save.gold >= mountCost.gold
    if (!canRen && !canDu && !canMount) {
      this.autoQuestStatus = '自動任務 · 籌備經脈或坐騎材料'
      this.farmNearby()
      return
    }
    if (dist(x, y, this.px, this.py) > 108) {
      this.autoBattle = false
      this.pathTo(x, y)
      return
    }
    this.autoBattle = false
    this.pointerTarget = null
    if ((this.save.copperMen ?? 0) > 0) {
      this.save.useCopperMan = true
      this.save.copperMenUse = Math.max(this.save.copperMenUse ?? 0, 1)
    }
    this.autoQuestStatus = canMount && !canRen && !canDu ? '自動任務 · 進階坐騎' : '自動任務 · 打通經脈'
    if (canRen) this.upgradeMeridian('ren')
    else if (canDu) this.upgradeMeridian('du')
    else if (canMount) this.upgradeMount()
  }

  private handleAutoBoss(x: number, y: number): void {
    const def = currentMain(this.save)
    const boss = this.enemies.find((e) => e.alive && e.boss)
    const killed = (this.save.questKills ?? 0) >= 1
    if (killed && def?.step === 6 && !this.save.questLooted) {
      const loot = this.loot.find((d) => d.kind === 'item')
      if (loot) {
        this.autoBattle = false
        this.beginLootPickup(loot)
        if (loot.settled && dist(loot.x, loot.y, this.px, this.py) < 72) this.pickup(loot)
        return
      }
      this.save.questLooted = true
    }
    if (boss) {
      this.autoBattle = true
      this.autoPathing = true
      this.lockTargetSilent(boss)
      return
    }
    if (dist(x, y, this.px, this.py) > 80) {
      this.autoBattle = false
      this.autoQuestStatus = `自動任務 · 前往${layoutBossName(this.save.mapId)}祭壇`
      this.pathTo(x, y)
      return
    }
    this.autoQuestStatus = '自動任務 · 等待魔頭重臨'
    this.farmNearby()
  }

  private farmNearby(): void {
    this.autoBattle = true
    this.autoPathing = true
    const prey = this.huntTarget()
    if (prey) {
      this.lockTargetSilent(prey)
      return
    }
    const camp = this.preferredCamp()
    if (camp && dist(camp.x, camp.y, this.px, this.py) > 70) {
      this.pathTo(camp.x, camp.y)
    }
  }

  private travelTowardMap(dest: MapId): void {
    const hop = nextMapHop(this.save.mapId, dest)
    const portal = this.portals.find((p) => p.dest === hop) ?? this.portals[0]
    if (!portal) return
    if (!this.save.unlockedMaps.includes(portal.dest) && !(this.escort && portal.dest === 'desert')) {
      this.autoQuestStatus = `自動任務 · 提升實力以開啟${MAPS[portal.dest].name}`
      this.farmNearby()
      return
    }
    this.autoQuestStatus = `自動任務 · 趕赴${MAPS[dest].name}`
    const approach = nearestWalkable(this.obstacles, portal.x, portal.y, false, this.save.mapId)
    if (dist(portal.x, portal.y, this.px, this.py) < 96 || dist(approach.x, approach.y, this.px, this.py) < 28) {
      this.enterPortal(portal)
      return
    }
    this.autoPathing = true
    this.pathTo(approach.x, approach.y)
  }

  private enterPortal(portal: PortalActor): void {
    if (this.portalLock > 0 || this.dungeon) return
    if (!this.save.unlockedMaps.includes(portal.dest) && !(this.escort && portal.dest === 'desert')) {
      this.note(`${MAPS[portal.dest].name}尚未開啟`)
      return
    }
    const destLayout = layoutOf(portal.dest)
    const back = destLayout.portals.find((x) => x.dest === this.save.mapId)
    const arrive = back
      ? nearestWalkable(
          obstaclesFor(portal.dest, false),
          back.x + (back.x < this.worldW() * 0.2 ? 70 : -70),
          back.y,
          false,
          portal.dest,
        )
      : undefined
    this.switchMap(portal.dest, arrive)
    this.resetAutoQuestWatch()
  }

  private resetAutoQuestWatch(): void {
    this.autoQuestWatch = 0
    this.autoQuestWatchX = this.px
    this.autoQuestWatchY = this.py
    this.autoQuestWatchKey = ''
    this.autoQuestWatchDist = 0
    this.autoQuestWatchHp = 0
  }

  private autoQuestProgressKey(): string {
    const def = currentMain(this.save)
    return [
      this.save.mapId,
      this.save.mainQuest ?? 1,
      this.save.questAccepted ? 1 : 0,
      this.save.questKills ?? 0,
      this.save.questLooted ? 1 : 0,
      this.save.dailyKills ?? 0,
      this.save.dailyDone ? 1 : 0,
      maxEnhance(this.save),
      this.save.mountTier ?? 0,
      this.save.meridians.ren ?? 0,
      this.save.meridians.du ?? 0,
      def?.step ?? 0,
    ].join('|')
  }

  private tickAutoQuestWatchdog(dt: number, plan: ReturnType<typeof autoQuestPlan>): void {
    if (!this.autoQuest) return
    const key = this.autoQuestProgressKey()
    const goal = plan
      ? plan.mapId !== this.save.mapId
        ? this.portals.find((p) => p.dest === nextMapHop(this.save.mapId, plan.mapId)) ?? { x: plan.x, y: plan.y }
        : { x: plan.x, y: plan.y }
      : { x: this.px, y: this.py }
    const goalDist = dist(goal.x, goal.y, this.px, this.py)
    const target = this.enemies.find((e) => e.alive && e.id === this.targetId)
    const fighting = !!(this.autoBattle && target && dist(target.x, target.y, this.px, this.py) < 220)
    const moved = dist(this.px, this.py, this.autoQuestWatchX, this.autoQuestWatchY)
    const closed = this.autoQuestWatchDist - goalDist
    const hurt = fighting && target ? this.autoQuestWatchHp - target.hp : 0

    if (
      key !== this.autoQuestWatchKey ||
      moved > 10 ||
      closed > 8 ||
      hurt > 1 ||
      (fighting && target && target.hp < this.autoQuestWatchHp)
    ) {
      this.autoQuestWatch = 0
      this.autoQuestWatchX = this.px
      this.autoQuestWatchY = this.py
      this.autoQuestWatchKey = key
      this.autoQuestWatchDist = goalDist
      this.autoQuestWatchHp = target?.hp ?? 0
      return
    }

    this.autoQuestWatch += dt
    if (this.autoQuestWatch < 1.5) return
    this.autoQuestWatch = 0
    this.recoverAutoQuest(plan)
  }

  private recoverAutoQuest(plan: ReturnType<typeof autoQuestPlan>): void {
    this.pending = this.pending?.kind === 'loot' && this.save.inventory.length >= BAG_CAP ? null : this.pending
    this.pathWaypoints = []
    this.pointerTarget = null
    if (!plan) {
      const camp = this.preferredCamp()
      if (camp) this.pathTo(camp.x, camp.y)
      return
    }
    if (plan.mapId !== this.save.mapId) {
      this.travelTowardMap(plan.mapId)
      const hop = nextMapHop(this.save.mapId, plan.mapId)
      const portal = this.portals.find((p) => p.dest === hop)
      if (portal && dist(portal.x, portal.y, this.px, this.py) < 160) this.enterPortal(portal)
      return
    }
    if (plan.phase === 'accept' || plan.phase === 'turnin' || plan.phase === 'daily-accept' || plan.phase === 'daily-turnin') {
      this.handleAutoTalk(plan.npcKey ?? 'chief', plan.x, plan.y)
      if (dist(plan.x, plan.y, this.px, this.py) > 40) this.pathTo(plan.x, plan.y)
      return
    }
    if (plan.phase === 'kill' || plan.phase === 'daily-hunt' || plan.phase === 'boss') {
      const prey = this.huntTarget()
      if (prey) {
        this.lockTargetSilent(prey)
        this.pathTo(prey.x, prey.y)
        return
      }
    }
    const approach = nearestWalkable(this.obstacles, plan.x, plan.y, !!this.dungeon, this.viewMapId())
    const nudged = nearestWalkable(
      this.obstacles,
      this.px + Math.sign(approach.x - this.px) * 36,
      this.py + Math.sign(approach.y - this.py) * 36,
      !!this.dungeon,
      this.viewMapId(),
    )
    if (dist(nudged.x, nudged.y, this.px, this.py) > 8) {
      this.px = nudged.x
      this.py = nudged.y
    }
    this.pathTo(approach.x, approach.y)
  }

  private autoUpgradeBooks(): void {
    const books = this.save.inventory.filter((i) => isSkillBook(i) && i.skillId && isLearned(this.save, i.skillId))
    for (const book of books) this.learnSkillBook(book.id)
  }

  private pathTo(x: number, y: number): void {
    this.autoPathing = true
    this.setPath(x, y)
    this.pending = { kind: 'move', x, y }
    this.destRing = { x, y, life: 0.8 }
  }

  private setPath(x: number, y: number, force = true): void {
    const goal = nearestWalkable(this.obstacles, x, y, !!this.dungeon, this.viewMapId())
    this.pointerTarget = { x: goal.x, y: goal.y }
    const cell = `${Math.floor(goal.x / 30)},${Math.floor(goal.y / 30)}`
    if (!force && cell === this.lastPathCell && this.time - this.lastPathAt < 0.25 && this.pathWaypoints.length) {
      return
    }
    this.lastPathCell = cell
    this.lastPathAt = this.time
    this.pathWaypoints = findPath(this.obstacles, this.px, this.py, goal.x, goal.y, !!this.dungeon, this.viewMapId())
  }

  layoutNow() {
    return layoutOf(this.viewMapId())
  }

  private lockTargetSilent(e: Enemy): void {
    this.targetId = e.id
  }

  private updateAuto(dt: number): void {
    if (!this.autoBattle || this.dead) return
    const danger = this.telegraphs.find((t) => dist(t.x, t.y, this.px, this.py) < t.radius + 10)
    if (danger) {
      this.tryQinggong(this.px - danger.x, this.py - danger.y)
    }
    if (this.save.hp < this.stats.maxHp * 0.38 && this.save.potions > 0) this.usePotion()
    if (this.save.mp < this.stats.maxMp * 0.28 && (this.save.mpPotions ?? 0) > 0) this.useMpPotion()

    const loot = this.nearestLoot(240)
    if (loot && loot.settled) {
      if ((loot.kind === 'item' || loot.kind === 'skillbook') && this.save.inventory.length >= BAG_CAP) {
        this.autoEquipSilent()
        this.sellWeakSilent()
      }
      if (!((loot.kind === 'item' || loot.kind === 'skillbook') && this.save.inventory.length >= BAG_CAP)) {
        this.beginLootPickup(loot)
        if (dist(loot.x, loot.y, this.px, this.py) < 58) this.pickup(loot)
        return
      }
    }

    let enemy = this.enemies.find((e) => e.alive && e.id === this.targetId) ?? null
    if (!enemy) enemy = this.huntTarget()
    if (enemy) {
      this.lockTarget(enemy)
      const d = dist(enemy.x, enemy.y, this.px, this.py)
      this.facing = Math.atan2(enemy.y - this.py, enemy.x - this.px)
      if (Math.abs(enemy.x - this.px) > 4) this.faceRight = enemy.x >= this.px
      if (d > 54) this.setPath(enemy.x, enemy.y, false)
      else {
        this.pointerTarget = null
        this.tryAttack()
      }
        for (let i = 4; i >= 0; i--) {
        const id = this.save.hotbarSkills?.[i]
        if (!id || id === BASIC_STRIKE_ID) continue
        const def = martialById(id)
        if (!def) continue
        const skill = scaledSkill(def, skillRank(this.save, id), this.save.sect)
        if (this.skillCd[i] === 0 && this.save.mp >= skill.mp && d < 200) {
          this.trySkill(i)
          break
        }
      }
    } else {
      if (this.dungeon) {
        const foe = this.enemies.find((e) => e.alive)
        if (foe) this.pointerTarget = { x: foe.x, y: foe.y }
      } else {
        const camp = this.preferredCamp()
        if (camp && dist(camp.x, camp.y, this.px, this.py) > 40) {
          this.pointerTarget = { x: camp.x, y: camp.y }
        }
      }
    }
    void dt
  }

  private huntTarget(): Enemy | null {
    if (this.dungeon) {
      let best: Enemy | null = null
      let bestD = 9999
      for (const e of this.enemies) {
        if (!e.alive) continue
        const d = dist(e.x, e.y, this.px, this.py)
        if (d < bestD) {
          bestD = d
          best = e
        }
      }
      return best
    }
    const def = currentMain(this.save)
    if (this.autoQuest && def?.kind === 'kill' && def.mobName && this.save.questAccepted && def.mapId === this.save.mapId) {
      const named = this.enemies.filter((e) => e.alive && e.name === def.mobName)
      let namedBest: Enemy | null = null
      let namedD = 9999
      for (const e of named) {
        const d = dist(e.x, e.y, this.px, this.py)
        if (d < namedD) {
          namedD = d
          namedBest = e
        }
      }
      if (namedBest) return namedBest
    }
    const camp = this.preferredCamp()
    const pool = this.enemies.filter((e) => e.alive && (!camp || e.campId === camp.id || e.boss))
    let best: Enemy | null = null
    let bestD = 9999
    for (const e of pool.length ? pool : this.enemies.filter((x) => x.alive)) {
      const d = dist(e.x, e.y, this.px, this.py)
      if (d < bestD) {
        bestD = d
        best = e
      }
    }
    return best
  }

  private preferredCamp(): { id: string; x: number; y: number } | null {
    const def = currentMain(this.save)
    const layout = layoutOf(this.save.mapId)
    if (def?.campId && def.mapId === this.save.mapId && this.save.questAccepted) {
      const camp = layout.camps.find((c) => c.id === def.campId)
      if (camp) return camp
    }
    if (def?.kind === 'boss' && def.mapId === this.save.mapId && this.save.questAccepted) {
      return { id: 'boss', x: layout.boss.x, y: layout.boss.y }
    }
    let best = layout.camps[0] ?? null
    let bestD = 99999
    for (const c of layout.camps) {
      const d = dist(c.x, c.y, this.px, this.py)
      if (d < bestD) {
        bestD = d
        best = c
      }
    }
    return best
  }

  private updateEnemies(dt: number): void {
    const inSafe = this.inSafeZone(this.px, this.py)
    for (const e of this.enemies) {
      if (!e.alive) {
        if (e.dying && e.dying > 0) e.dying = Math.max(0, e.dying - dt)
        continue
      }
      e.hitFlash = Math.max(0, e.hitFlash - dt)
      e.flinch = Math.max(0, (e.flinch ?? 0) - dt)
      e.attackAnim = Math.max(0, (e.attackAnim ?? 0) - dt)
      e.lean = (e.lean ?? 0) * Math.max(0, 1 - dt * 6)
      e.slow = Math.max(0, e.slow - dt)
      e.stun = Math.max(0, (e.stun ?? 0) - dt)
      if ((e.burn ?? 0) > 0) {
        e.burn = Math.max(0, (e.burn ?? 0) - dt)
        e.hp -= Math.max(1, this.stats.atk * 0.03) * dt
        if (e.hp <= 0) this.killEnemy(e, true)
      }
      if ((e.poison ?? 0) > 0) {
        e.poison = Math.max(0, (e.poison ?? 0) - dt)
        e.hp -= Math.max(1, this.stats.atk * 0.08) * dt
        if (e.hp <= 0) this.killEnemy(e, true)
      }
      if ((e.bleed ?? 0) > 0) {
        e.bleed = Math.max(0, (e.bleed ?? 0) - dt)
        e.hp -= Math.max(1, this.stats.atk * 0.1) * dt
        if (e.hp <= 0) this.killEnemy(e, true)
      }
      e.attackCd = Math.max(0, e.attackCd - dt)
      e.skillCd = Math.max(0, e.skillCd - dt)
      e.idleTimer -= dt
      const homeD = dist(e.x, e.y, e.homeX, e.homeY)
      const playerD = dist(e.x, e.y, this.px, this.py)
      if (e.aggro && !this.dungeon && (homeD > LEASH_RADIUS || inSafe || this.inSafeZone(e.x, e.y))) {
        e.ai = 'leash'
        e.aggro = false
      } else if (!e.aggro && !inSafe && (playerD < AGGRO_RADIUS || e.tagged || !!this.dungeon || !!e.escortBandit)) {
        e.aggro = true
        e.ai = 'chase'
      }

      const spd = (e.stun ?? 0) > 0 ? 0 : e.spd * (e.slow > 0 ? 0.45 : 1)
      if (e.ai === 'leash') {
        this.stepToward(e, e.homeX, e.homeY, spd * 1.15, dt)
        e.hp = clamp(e.hp + e.maxHp * 0.12 * dt, 0, e.maxHp)
        if (homeD < 18) {
          e.ai = 'idle'
          e.tagged = false
        }
      } else if (e.aggro) {
        if (playerD > e.radius + 28) {
          this.stepToward(e, this.px, this.py, spd, dt)
          e.ai = 'chase'
        } else if (e.attackCd <= 0 && (e.stun ?? 0) <= 0) {
          e.attackCd = e.boss ? 1.15 : 1.45
          e.ai = 'attack'
          e.attackAnim = 0.28
          e.lean = e.faceRight ? 0.16 : -0.16
          this.hurtPlayer(e.atk, e.x, e.y)
        }
        if (e.boss && e.skillCd <= 0) {
          e.skillCd = 4.6
          this.telegraphs.push({
            x: this.px + rand(-30, 30),
            y: this.py + rand(-30, 30),
            radius: e.beast ? 98 : 86,
            life: 1.35,
            max: 1.35,
            damage: e.atk * (e.beast ? 2.05 : 1.8),
            color: e.aura,
          })
          this.note(`${e.name} 蓄力範圍殺招！`)
        }
      } else {
        if (e.idleTimer <= 0) {
          const ang = rand(0, Math.PI * 2)
          const rad = rand(18, e.boss ? 70 : 88)
          e.patrolX = e.homeX + Math.cos(ang) * rad
          e.patrolY = e.homeY + Math.sin(ang) * rad
          e.idleTimer = rand(1.6, 3.4)
          e.ai = 'patrol'
        }
        if (e.ai === 'patrol') this.stepToward(e, e.patrolX, e.patrolY, spd * 0.38, dt)
      }
      e.x = clamp(e.x, 30, this.worldW() - 30)
      e.y = clamp(e.y, 30, this.worldH() - 30)
    }
    this.separateMobs()
  }

  private separateMobs(): void {
    const living = this.enemies.filter((e) => e.alive)
    for (let i = 0; i < living.length; i++) {
      const a = living[i]!
      for (let j = i + 1; j < living.length; j++) {
        const b = living[j]!
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 0.001
        const min = (a.radius + b.radius) * 0.72
        if (d >= min) continue
        const push = (min - d) * 0.28
        const nx = dx / d
        const ny = dy / d
        const aNext = resolveMove(this.obstacles, a.x, a.y, a.x - nx * push, a.y - ny * push, 8, !!this.dungeon, this.viewMapId())
        const bNext = resolveMove(this.obstacles, b.x, b.y, b.x + nx * push, b.y + ny * push, 8, !!this.dungeon, this.viewMapId())
        a.x = aNext.x
        a.y = aNext.y
        b.x = bNext.x
        b.y = bNext.y
      }
    }
  }

  private stepToward(e: Enemy, tx: number, ty: number, spd: number, dt: number): void {
    const d = dist(e.x, e.y, tx, ty) || 1
    const dx = (tx - e.x) / d
    const dy = (ty - e.y) / d
    const next = resolveMove(
      this.obstacles,
      e.x,
      e.y,
      e.x + dx * spd * dt,
      e.y + dy * spd * dt,
      8,
      !!this.dungeon,
      this.viewMapId(),
    )
    if (!this.dungeon && this.inSafeZone(next.x, next.y) && !this.inSafeZone(e.homeX, e.homeY)) {
      e.aggro = false
      e.ai = 'leash'
      e.facing = Math.atan2(e.homeY - e.y, e.homeX - e.x)
      e.faceRight = e.homeX >= e.x
      return
    }
    e.x = next.x
    e.y = next.y
    e.facing = Math.atan2(dy, dx)
    if (Math.abs(dx) > 0.05) e.faceRight = dx > 0
  }

  private updateJianghu(dt: number): void {
    for (const p of this.jianghu) {
      p.attackAnim = Math.max(0, p.attackAnim - dt)
      p.wait -= dt
      const ox = p.x
      const oy = p.y
      const target = this.enemies.find((e) => e.alive && e.id === p.targetId)
      if (target && dist(target.x, target.y, p.x, p.y) < 220) {
        const d = dist(target.x, target.y, p.x, p.y)
        if (d > 50) this.stepActor(p, target.x, target.y, 92, dt)
        else if (p.wait <= 0) {
          p.attackAnim = 0.24
          p.wait = 0.7
          target.hp -= 4 + p.level
          target.hitFlash = 0.1
          target.aggro = true
          if (target.hp <= 8) target.hp = 8
        }
        this.tickActorGait(p, dt, ox, oy)
        continue
      }
      const nearby = this.enemies.find((e) => e.alive && !e.boss && dist(e.x, e.y, p.x, p.y) < 160)
      if (nearby) {
        p.targetId = nearby.id
        this.tickActorGait(p, dt, ox, oy)
        continue
      }
      const arrived = dist(p.x, p.y, p.destX, p.destY) < 16
      if (arrived && p.wait > 0) {
        this.tickActorGait(p, dt, ox, oy)
        continue
      }
      if (arrived || p.wait <= 0) {
        const layout = layoutOf(this.save.mapId)
        const town = layout.zones.find((z) => z.kind === 'safe') ?? { x: layout.spawnX, y: layout.spawnY }
        const dest = nearestWalkable(
          this.obstacles,
          town.x + rand(-220, 220),
          town.y + rand(-160, 160),
          !!this.dungeon,
          this.viewMapId(),
        )
        p.destX = dest.x
        p.destY = dest.y
        p.wait = rand(2.2, 4.5)
        p.targetId = 0
      }
      this.stepActor(p, p.destX, p.destY, p.mounted ? 118 : 86, dt)
      this.tickActorGait(p, dt, ox, oy)
    }
  }

  private stepActor(p: JianghuActor, tx: number, ty: number, spd: number, dt: number): void {
    const d = dist(p.x, p.y, tx, ty) || 1
    if (d < 10) return
    const dx = (tx - p.x) / d
    const dy = (ty - p.y) / d
    const next = resolveMove(this.obstacles, p.x, p.y, p.x + dx * spd * dt, p.y + dy * spd * dt, 8, !!this.dungeon, this.viewMapId())
    p.x = next.x
    p.y = next.y
    if (Math.abs(dx) > 0.05) p.faceRight = dx > 0
  }

  private tickActorGait(p: JianghuActor, dt: number, ox: number, oy: number): void {
    const traveled = dt > 0 ? Math.hypot(p.x - ox, p.y - oy) / dt : 0
    p.speed += (traveled - p.speed) * (1 - Math.exp(-10 * dt))
    if (gaitMoving(p.speed)) p.gait += dt * (7.2 + Math.min(3.2, p.speed / 42))
    else p.gait = 0
  }

  private hurtPlayer(raw: number, _sx: number, _sy: number): void {
    if (this.iframe > 0 || this.dead) return
    if (this.inSafeZone(this.px, this.py)) return
    if (Math.random() < this.stats.dodge) {
      this.floats.push({ x: this.px, y: this.py - 28, vy: -28, life: 0.6, text: '閃避', color: '#9be7c4', size: 14 })
      return
    }
    const defNow = this.stats.def + (this.mountDefBuff > 0 ? this.stats.def * 0.18 : 0)
    let dmg = Math.max(1, (raw - defNow * 0.5) * (1 - passiveBonuses(this.save).dr))
    if (this.mountShield > 0) {
      const absorb = Math.min(this.mountShield, dmg)
      this.mountShield -= absorb
      dmg -= absorb
    }
    this.save.hp -= dmg
    this.tryMountGuard()
    this.hitFlash = 0.15
    this.floats.push({
      x: this.px,
      y: this.py - 28,
      vy: -30,
      life: 0.65,
      text: `${Math.floor(dmg)}`,
      color: '#ff8a8a',
      size: 15,
    })
    this.audio.hit()
    if (this.save.hp <= 0) this.die()
  }

  private die(): void {
    this.dead = true
    this.save.hp = 0
    this.combo = 0
    this.comboTimer = 0
    this.autoBattle = false
    this.autoPathing = false
    this.reviveTimer = 3.2
    this.save.gold = Math.max(0, this.save.gold - 12)
    this.note('力竭倒地，即將於安全區醒來')
    this.persist()
  }

  private revive(): void {
    this.dead = false
    if (this.dungeon) {
      this.px = this.dungeon.spawnX
      this.py = this.dungeon.spawnY
    } else {
      const layout = layoutOf(this.save.mapId)
      this.px = layout.spawnX
      this.py = layout.spawnY
    }
    this.refreshStats()
    this.save.hp = this.stats.maxHp
    this.save.mp = this.stats.maxMp
    this.iframe = 1.5
    this.note('於安全區調息完畢，再入江湖')
    if (this.autoQuest) {
      this.autoPathing = true
      this.note(this.autoQuestStatus || '自動任務繼續')
    }
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      p.age = (p.age ?? 0) + dt
      if (p.curve) {
        const spd = Math.hypot(p.vx, p.vy) || 1
        const nx = -p.vy / spd
        const ny = p.vx / spd
        p.vx += nx * p.curve * dt
        p.vy += ny * p.curve * dt
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
      if (!p.fromPlayer || p.visualOnly) continue
      for (const e of this.enemies) {
        if (!e.alive) continue
        if (dist(p.x, p.y, e.x, e.y) < p.radius + e.radius) {
          const mul = p.damage / Math.max(1, this.stats.atk)
          this.hurtEnemy(e, mul, false)
          if (p.slow) e.slow = p.slow
          if (p.poison) e.poison = Math.max(e.poison ?? 0, 3.2)
          if (p.bleed) e.bleed = Math.max(e.bleed ?? 0, 3.4)
          if (p.bow && (this.save.bowTier ?? 0) >= 2) e.burn = Math.max(e.burn ?? 0, 3)
          if (p.hidden) {
            this.relicFx.push({
              family: 'hidden',
              id: p.hiddenId ?? 'jinqian',
              x: e.x,
              y: e.y - 12,
              tx: e.x,
              ty: e.y,
              facing: Math.atan2(p.vy, p.vx),
              life: 0.32,
              max: 0.32,
              size: 80,
              seed: this.time,
            })
            this.shake = Math.max(this.shake, 2.4)
          }
          p.life = 0
          break
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.life > 0)
  }

  private updateTelegraphs(dt: number): void {
    for (const t of this.telegraphs) {
      t.life -= dt
      if (t.life <= 0) {
        this.ring(t.x, t.y, t.radius, '#ff5a4a')
        this.burst(t.x, t.y, '#ff7a4a', 16)
        this.spawnFx('fire', t.x, t.y - 10, 150, 0.32, 0)
        if (dist(t.x, t.y, this.px, this.py) < t.radius && this.iframe <= 0) {
          this.hurtPlayer(t.damage, t.x, t.y)
        }
        this.applyHitFeel(true, Math.atan2(this.py - t.y, this.px - t.x), 0.028, 4.4)
      }
    }
    this.telegraphs = this.telegraphs.filter((t) => t.life > 0)
  }

  private updateLoot(dt: number): void {
    this.lootRepathCd = Math.max(0, this.lootRepathCd - dt)
    for (const d of this.loot) {
      d.life -= dt
      if (!d.settled) {
        const nx = d.x + d.vx * dt
        const ny = d.y + d.vy * dt
        if (!isWalkable(this.obstacles, nx, ny, 8, !!this.dungeon, this.viewMapId())) {
          d.vx *= -0.35
          d.vy *= -0.35
        } else {
          d.x = nx
          d.y = ny
        }
        d.z += d.vz * dt
        d.vz -= 520 * dt
        d.vx *= 0.98
        d.vy *= 0.98
        if (d.z <= 0) this.settleLoot(d)
      } else {
        const gap = dist(d.x, d.y, this.px, this.py)
        if (gap < 92 && gap > 1) {
          const pull = Math.min(1, dt * 7.5)
          const tx = d.x + (this.px - d.x) * pull
          const ty = d.y + (this.py - d.y) * pull
          if (isWalkable(this.obstacles, tx, ty, 8, !!this.dungeon, this.viewMapId())) {
            d.x = tx
            d.y = ty
          }
        }
        if (dist(d.x, d.y, this.px, this.py) < 58) this.pickup(d)
      }
    }
    this.loot = this.loot.filter((d) => d.life > 0)
    this.updateLootStuck(dt)
  }

  private updateLootStuck(dt: number): void {
    const collecting =
      this.pending?.kind === 'loot' || this.lootPickupId != null || ((this.autoBattle || this.autoQuest) && this.nearestLoot(240)?.settled)
    if (!collecting) {
      this.lootStuckTime = 0
      return
    }
    const drop =
      (this.pending?.kind === 'loot' ? this.loot.find((d) => d.id === this.pending!.id) : null) ??
      (this.lootPickupId != null ? this.loot.find((d) => d.id === this.lootPickupId) : null) ??
      this.nearestLoot(240)
    if (!drop || !drop.settled) {
      this.lootStuckTime = 0
      return
    }
    const gap = dist(drop.x, drop.y, this.px, this.py)
    if (gap < 58) {
      this.pickup(drop)
      this.pending = this.pending?.kind === 'loot' ? null : this.pending
      this.lootStuckTime = 0
      return
    }
    if (this.lootStuckDist - gap > 3.5) {
      this.lootStuckTime = 0
      this.lootStuckDist = gap
      return
    }
    this.lootStuckTime += dt
    this.lootStuckDist = Math.min(this.lootStuckDist || gap, gap)
    if (this.lootStuckTime < 0.5) return
    this.lootStuckTime = 0
    if (gap < 128) {
      this.pickup(drop)
      this.pending = this.pending?.kind === 'loot' ? null : this.pending
      this.pointerTarget = null
      this.pathWaypoints = []
      return
    }
    if (this.lootRepathCd <= 0) {
      this.setPath(drop.x, drop.y)
      this.lootRepathCd = 0.45
    }
  }

  private updateFx(dt: number): void {
    for (const p of this.particles) {
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      p.vz -= 40 * dt
    }
    this.particles = this.particles.filter((p) => p.life > 0).slice(-140)
    for (const f of this.floats) {
      f.life -= dt
      f.y += f.vy * dt
    }
    this.floats = this.floats.filter((f) => f.life > 0)
    for (const a of this.afterimages) a.life -= dt
    this.afterimages = this.afterimages.filter((a) => a.life > 0).slice(-12)
    for (const fx of this.skillFx) fx.life -= dt
    this.skillFx = this.skillFx.filter((fx) => fx.life > 0).slice(-24)
    for (const fx of this.slashFxList) fx.life -= dt
    this.slashFxList = this.slashFxList.filter((fx) => fx.life > 0).slice(-16)
    if (this.relicFxHold <= 0) {
      for (const fx of this.relicFx) fx.life -= dt
    }
    this.relicFx = this.relicFx.filter((fx) => fx.life > 0).slice(-28)
    for (const hit of this.impacts) hit.life -= dt
    this.impacts = this.impacts.filter((hit) => hit.life > 0).slice(-18)
    for (const b of this.brushPops) b.life -= dt
    this.brushPops = this.brushPops.filter((b) => b.life > 0).slice(-8)
    for (const t of this.mountTrails) t.life -= dt
    this.mountTrails = this.mountTrails.filter((t) => t.life > 0).slice(-24)
    for (const h of this.hoofFx) {
      h.life -= dt
      h.phase += dt
      if (h.kind === 'wisp') {
        h.x += h.vx * dt + Math.sin(h.phase * 8 + h.curl) * 10 * dt
        h.y += h.vy * dt - 6 * dt
      } else if (h.kind === 'spark') {
        h.x += h.vx * dt
        h.y += h.vy * dt
        h.vy -= 10 * dt
      }
    }
    this.hoofFx = this.hoofFx.filter((h) => h.life > 0).slice(-48)
  }

  private hoofPoints(): { x: number; y: number }[] {
    const dir = this.faceRight ? 1 : -1
    return [
      { x: this.px + dir * 24, y: this.py + 3 },
      { x: this.px + dir * 12, y: this.py + 7 },
      { x: this.px - dir * 14, y: this.py + 4 },
      { x: this.px - dir * 26, y: this.py + 8 },
    ]
  }

  private spawnHoofGallop(mx: number, my: number): void {
    const hooves = this.hoofPoints()
    const phase = this.gallopAnim
    for (let i = 0; i < 4; i++) {
      const strike = Math.sin((phase / 12) * Math.PI * 2 + i * 1.55)
      const hoof = hooves[i]!
      if (this.hoofStrike[i]! <= 0.55 && strike > 0.55) {
        this.hoofFx.push({
          kind: 'scorch',
          x: hoof.x,
          y: hoof.y,
          vx: 0,
          vy: 0,
          life: 0.35,
          max: 0.35,
          size: 11,
          phase: 0,
          curl: 0,
        })
        this.hoofFx.push({
          kind: 'wisp',
          x: hoof.x,
          y: hoof.y - 2,
          vx: -mx * 28 + rand(-6, 6),
          vy: -my * 16 + rand(-4, 4),
          life: 0.48,
          max: 0.48,
          size: 8.5,
          phase: rand(0, 6),
          curl: rand(0, 6),
        })
        for (let s = 0; s < 3; s++) {
          this.hoofFx.push({
            kind: 'spark',
            x: hoof.x + rand(-2, 2),
            y: hoof.y,
            vx: -mx * 18 + rand(-16, 16),
            vy: rand(-32, -12),
            life: 0.32,
            max: 0.32,
            size: rand(1.8, 3.2),
            phase: 0,
            curl: 0,
          })
        }
      }
      this.hoofStrike[i] = strike
    }
  }

  private updateRespawn(dt: number): void {
    if (this.dungeon) return
    if (this.bossTimer > 0) this.bossTimer = Math.max(0, this.bossTimer - dt)
    for (const e of this.enemies) {
      if (e.alive || e.noRespawn) continue
      e.respawn -= dt
      if (e.respawn <= 0) this.reviveEnemy(e)
    }
  }

  private updateCombo(dt: number): void {
    if (this.combo <= 0) return
    this.comboTimer -= dt
    if (this.comboTimer <= 0) {
      this.combo = 0
      this.comboTimer = 0
      this.comboBanner = ''
      this.comboBannerLife = 0
    }
  }

  private updateMeditate(dt: number): void {
    if (!this.meditating) return
    const mul = this.inSafeZone(this.px, this.py) ? 2 : 1
    this.save.qi += dt * (88 + this.stats.qiRegen * 8) * mul
    this.save.xiuwei += dt * 0.25 * mul
    this.save.mp = clamp(this.save.mp + dt * 14 * mul, 0, this.stats.maxMp)
    this.save.hp = clamp(this.save.hp + dt * this.stats.maxHp * 0.08 * mul, 0, this.stats.maxHp)
  }

  private updatePortals(): void {
    if (this.portalLock > 0 || this.dungeon) return
    for (const p of this.portals) {
      if (dist(p.x, p.y, this.px, this.py) < 72) {
        if (!this.save.unlockedMaps.includes(p.dest) && !(this.escort && p.dest === 'desert')) {
          this.note(`${MAPS[p.dest].name}尚未開啟`)
          this.px -= 36
          return
        }
        this.enterPortal(p)
        return
      }
    }
  }

  private unlockMaps(): void {
    const step = this.save.mainQuest ?? 1
    for (const id of MAP_ORDER) {
      const byLevel = this.save.level >= MAPS[id].unlockLevel
      const byQuest =
        (id === 'desert' && step >= 7) ||
        (id === 'frost' && step >= 9) ||
        (id === 'altar' && step >= 10) ||
        (id === 'grove' && step >= 6) ||
        (id === 'peach' && step >= 11) ||
        (id === 'valley' && step >= 13) ||
        (id === 'kunlun' && step >= 15)
      if ((byLevel || byQuest || id === 'bamboo') && !this.save.unlockedMaps.includes(id)) {
        this.save.unlockedMaps.push(id)
        this.note(`新地圖開啟：${MAPS[id].name}`)
      }
    }
  }

  private nearestEnemy(range: number): Enemy | null {
    let best: Enemy | null = null
    let bestD = range
    for (const e of this.enemies) {
      if (!e.alive) continue
      const d = dist(e.x, e.y, this.px, this.py)
      if (d < bestD) {
        bestD = d
        best = e
      }
    }
    return best
  }

  private nearestLoot(range: number): LootDrop | null {
    let best: LootDrop | null = null
    let bestD = range
    for (const d of this.loot) {
      const distn = dist(d.x, d.y, this.px, this.py)
      if (distn < bestD) {
        bestD = distn
        best = d
      }
    }
    return best
  }

  private clampPlayer(): void {
    this.px = clamp(this.px, 24, this.worldW() - 24)
    this.py = clamp(this.py, 24, this.worldH() - 24)
    if (isBlocked(this.obstacles, this.px, this.py, 10, !!this.dungeon, this.viewMapId())) {
      const safe = nearestWalkable(this.obstacles, this.px, this.py, !!this.dungeon, this.viewMapId())
      this.px = safe.x
      this.py = safe.y
    }
  }

  private updateCamera(dt: number): void {
    this.syncCamZoom()
    const worldW = this.worldW()
    const worldH = this.worldH()
    const viewW = this.worldViewW()
    const viewH = this.worldViewH()
    const tx = worldW <= viewW ? (worldW - viewW) / 2 : clamp(this.px - viewW / 2, 0, worldW - viewW)
    const ty = worldH <= viewH ? (worldH - viewH) / 2 : clamp(this.py - viewH / 2, 0, worldH - viewH)
    const k = 1 - Math.exp(-9 * dt)
    this.camX += (tx - this.camX) * k
    this.camY += (ty - this.camY) * k
    if (worldW > viewW) this.camX = clamp(this.camX, 0, worldW - viewW)
    else this.camX = (worldW - viewW) / 2
    if (worldH > viewH) this.camY = clamp(this.camY, 0, worldH - viewH)
    else this.camY = (worldH - viewH) / 2
  }

  private slashFx(reach: number, color: string): void {
    for (let i = 0; i < 8; i++) {
      const a = this.facing + rand(-0.7, 0.7)
      this.particles.push({
        x: this.px + Math.cos(a) * 20,
        y: this.py + Math.sin(a) * 20,
        z: 16,
        vx: Math.cos(a) * reach * 2,
        vy: Math.sin(a) * reach * 2,
        vz: rand(10, 40),
        life: 0.22,
        max: 0.22,
        size: 3,
        color,
      })
    }
  }

  private burst(x: number, y: number, color: string, n: number): void {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2)
      const s = rand(30, 140)
      this.particles.push({
        x,
        y,
        z: rand(4, 20),
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        vz: rand(20, 80),
        life: rand(0.25, 0.55),
        max: 0.55,
        size: rand(2, 4.5),
        color,
      })
    }
  }

  private ring(x: number, y: number, radius: number, color: string): void {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2
      this.particles.push({
        x: x + Math.cos(a) * radius * 0.3,
        y: y + Math.sin(a) * radius * 0.3,
        z: 8,
        vx: Math.cos(a) * radius * 1.6,
        vy: Math.sin(a) * radius * 1.6,
        vz: 10,
        life: 0.35,
        max: 0.35,
        size: 3.2,
        color,
      })
    }
  }

  private spawnAttackAfterimages(): void {
    const dir = this.faceRight ? 1 : -1
    for (let i = 1; i <= 3; i++) {
      this.afterimages.push({
        x: this.px - dir * i * 10,
        y: this.py + i * 2,
        z: this.z,
        facing: this.facing,
        faceRight: this.faceRight,
        life: 0.22 + i * 0.04,
        color: i % 2 ? '#7fe7ff' : '#ffe08a',
      })
    }
  }

  spawnSlashVfx(
    sheet: 0 | 1 | 2 | 3,
    x: number,
    y: number,
    facing: number,
    scale: number,
    tint: string,
    flip = false,
    life?: number,
  ): void {
    const dur = life ?? slashLife(sheet)
    this.slashFxList.push({ sheet, x, y, facing, life: dur, max: dur, scale, tint, flip })
  }

  private spawnFx(kind: SkillFxKind, x: number, y: number, size: number, life: number, facing: number): void {
    this.skillFx.push({
      kind,
      x,
      y,
      facing,
      life,
      max: life,
      size: clamp(size, 90, 280),
      rot: kind === 'blade' ? facing - 0.4 : 0,
      spin: kind === 'blade' ? 1.8 : kind === 'seal' ? 0.8 : 0.35,
    })
  }

  private popBrush(x: number, y: number, text: string, color: string): void {
    this.brushPops.push({ x, y, text, life: 0.7, max: 0.7, color })
  }

  private loadMapActors(): void {
    if (this.dungeon) {
      this.npcs = []
      this.portals = []
      this.jianghu = []
      this.enemies = []
    this.obstacles = obstaclesFor(this.viewMapId(), true)
    this.occlusionPieces = createOcclusionPieces(this.viewMapId(), true)
    this.buildProps()
    this.spawnDungeonWave()
    this.updateCamera(1)
    return
  }
    const layout = layoutOf(this.save.mapId)
    this.obstacles = obstaclesFor(this.save.mapId, false)
    this.occlusionPieces = createOcclusionPieces(this.save.mapId, false)
    this.npcs = layout.npcs.map((n) => {
      const spot = nearestWalkable(this.obstacles, n.x, n.y, false, this.save.mapId)
      return { ...n, x: spot.x, y: spot.y, faceRight: spot.x < layout.spawnX }
    })
    this.portals = layout.portals.map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      dest: p.dest,
      recLevel: p.recLevel,
      label: portalLabel(p.dest, p.recLevel),
    }))
    this.buildProps()
    this.spawnCamps()
    this.spawnJianghu()
    this.updateCamera(1)
  }

  private spawnCamps(): void {
    const layout = layoutOf(this.save.mapId)
    const mapIndex = MAP_ORDER.indexOf(this.save.mapId)
    for (const camp of layout.camps) {
      for (let i = 0; i < camp.count; i++) {
        const ang = (i / camp.count) * Math.PI * 2 + hash(i + camp.x)
        const rad = 52 + hash(i * 3.1 + camp.y) * (camp.radius * 0.92)
        let spot = nearestWalkable(
          this.obstacles,
          camp.x + Math.cos(ang) * rad,
          camp.y + Math.sin(ang) * rad,
          !!this.dungeon,
          this.viewMapId(),
        )
        if (this.inSafeZone(spot.x, spot.y)) {
          spot = nearestWalkable(this.obstacles, camp.x, camp.y, !!this.dungeon, this.viewMapId())
        }
        if (this.inSafeZone(spot.x, spot.y)) continue
        this.enemies.push(
          this.makeEnemy({
            name: camp.mobName,
            sprite: camp.sprite,
            campId: camp.id,
            x: spot.x,
            y: spot.y,
            boss: false,
            elite: !!camp.elite || i === 0,
            level: Math.max(1, this.save.level + mapIndex * 2),
          }),
        )
      }
    }
    const bossSpot = nearestWalkable(this.obstacles, layout.boss.x, layout.boss.y, !!this.dungeon, this.viewMapId())
    this.enemies.push(
      this.makeEnemy({
        name: layout.boss.name,
        sprite: 'boss',
        campId: 'boss',
        x: bossSpot.x,
        y: bossSpot.y,
        boss: true,
        elite: true,
        level: Math.max(3, this.save.level + mapIndex * 2 + 2),
      }),
    )
  }

  private makeEnemy(opts: {
    name: string
    sprite: Enemy['sprite']
    campId: string
    x: number
    y: number
    boss: boolean
    elite: boolean
    level: number
  }): Enemy {
    const hp = (opts.boss ? 260 : 42) + opts.level * (opts.boss ? 42 : 11)
    const map = MAPS[this.save.mapId]
    return {
      id: this.nextId++,
      name: opts.name,
      x: opts.x,
      y: opts.y,
      homeX: opts.x,
      homeY: opts.y,
      campId: opts.campId,
      hp,
      maxHp: hp,
      atk: (opts.boss ? 16 : 7) + opts.level * (opts.boss ? 1.6 : 0.85),
      def: (opts.boss ? 6 : 2) + opts.level * 0.4,
      spd: opts.boss ? 68 : rand(48, 70),
      radius: opts.boss ? 28 : 16,
      boss: opts.boss,
      elite: opts.elite,
      level: opts.level,
      color: opts.boss
        ? '#c4452d'
        : map.id === 'frost' || map.id === 'kunlun'
          ? '#8eb8cc'
          : map.id === 'desert'
            ? '#c4924a'
            : map.id === 'altar'
              ? '#8a4a78'
              : map.id === 'peach'
                ? '#c46a7a'
                : '#4f8a5a',
      accent: opts.boss ? '#ffd27a' : '#f0e2c4',
      attackCd: 0.8,
      skillCd: 3.2,
      hitFlash: 0,
      flinch: 0,
      slow: 0,
      alive: true,
      facing: Math.PI,
      faceRight: false,
      sprite: opts.sprite,
      aggro: false,
      ai: 'idle',
      patrolX: opts.x,
      patrolY: opts.y,
      idleTimer: rand(0.4, 2.2),
      respawn: 0,
      tagged: false,
    }
  }

  private reviveEnemy(e: Enemy): void {
    e.alive = true
    e.hp = e.maxHp
    e.x = e.homeX
    e.y = e.homeY
    e.aggro = false
    e.tagged = false
    e.ai = 'idle'
    e.respawn = 0
    if (e.boss) {
      this.bossTimer = 0
      this.note(`${e.name} 再度現身！`)
      this.audio.boss()
    }
  }

  private spawnJianghu(): void {
    const layout = layoutOf(this.save.mapId)
    const town = layout.zones.find((z) => z.kind === 'safe') ?? { x: layout.spawnX, y: layout.spawnY }
    const spots = [
      { x: town.x - 210, y: town.y - 70 },
      { x: town.x + 200, y: town.y - 50 },
      { x: town.x - 190, y: town.y + 110 },
      { x: town.x + 210, y: town.y + 120 },
      { x: town.x - 40, y: town.y - 190 },
      { x: town.x + 50, y: town.y + 200 },
    ]
    this.jianghu = JIANGHU_NAMES.map((p, i) => {
      const spot = spots[i % spots.length]!
      const walk = nearestWalkable(this.obstacles, spot.x, spot.y, !!this.dungeon, this.viewMapId())
      return {
        id: this.nextId++,
        name: p.name,
        title: p.title,
        sect: p.sect,
        x: walk.x,
        y: walk.y,
        destX: walk.x + 24,
        destY: walk.y + 16,
        faceRight: true,
        mounted: p.mounted,
        mountTier: p.mountTier,
        attackAnim: 0,
        targetId: 0,
        wait: rand(0.4, 2),
        level: 4 + i * 2 + MAP_ORDER.indexOf(this.save.mapId) * 2,
        speed: 0,
        gait: 0,
      }
    })
  }

  private buildProps(): void {
    const props: WorldProp[] = []
    for (const occ of occlusionProps(this.viewMapId(), !!this.dungeon)) {
      props.push({ kind: occ.kind, x: occ.x, y: occ.y, scale: occ.scale })
    }
    this.props = props
  }

  private updateAmbient(dt: number): void {
    if (this.ambient.length < 36) {
      const map = this.viewMapId()
      const color =
        map === 'peach'
          ? 'rgba(255, 176, 196, 0.9)'
          : map === 'valley' || map === 'grove' || map === 'bamboo'
            ? 'rgba(150, 214, 120, 0.85)'
            : map === 'kunlun' || map === 'frost'
              ? 'rgba(230, 244, 255, 0.88)'
              : map === 'desert'
                ? 'rgba(230, 196, 130, 0.7)'
                : 'rgba(255, 140, 60, 0.85)'
      this.ambient.push({
        x: this.camX + rand(0, this.worldViewW()),
        y: this.camY + rand(-20, this.worldViewH()),
        vx: map === 'desert' ? rand(18, 46) : map === 'peach' ? rand(-22, 10) : rand(-16, 16),
        vy: map === 'altar' ? rand(-28, -8) : map === 'kunlun' ? rand(18, 42) : map === 'peach' ? rand(10, 28) : rand(12, 36),
        life: rand(2.4, 5.2),
        max: 5.2,
        size: map === 'bamboo' || map === 'valley' || map === 'peach' ? rand(2.4, 4.8) : rand(1.2, 2.8),
        color,
        rot: rand(0, Math.PI * 2),
        spin: rand(-1.4, 1.4),
      })
    }
    for (const m of this.ambient) {
      m.life -= dt
      m.x += m.vx * dt
      m.y += m.vy * dt
      m.rot += m.spin * dt
    }
    this.ambient = this.ambient.filter((m) => m.life > 0)
  }

  private lockTarget(e: Enemy): void {
    if (this.targetId !== e.id) this.note(`鎖定 ${e.name}`)
    this.targetId = e.id
  }

  private enemyAt(x: number, y: number): Enemy | null {
    let best: Enemy | null = null
    let bestD = 46
    for (const e of this.enemies) {
      if (!e.alive) continue
      const d = dist(e.x, e.y - 28, x, y)
      if (d < bestD) {
        bestD = d
        best = e
      }
    }
    return best
  }

  private pickCursor(x: number, y: number): CursorKind {
    if (this.loot.some((d) => d.settled && dist(d.x, d.y, x, y) < 42)) return 'loot'
    if (this.npcs.some((n) => dist(n.x, n.y, x, y) < 42)) return 'talk'
    if (this.portals.some((p) => dist(p.x, p.y, x, y) < 72)) return 'portal'
    if (this.enemyAt(x, y)) return 'attack'
    return 'default'
  }

  private openDialogue(npc: NpcActor): void {
    this.dialogueNpc = npc
    this.pointerTarget = null
    this.audio.ui()
  }

  inSafeZone(x: number, y: number): boolean {
    if (this.dungeon) return false
    const layout = layoutOf(this.save.mapId)
    if (layout.safeEllipse) return inSafeEllipse(x, y, layout.safeEllipse)
    const safe = layout.zones.find((z) => z.kind === 'safe')
    if (!safe) return false
    return dist(x, y, safe.x, safe.y) < safe.radius
  }

  currentZoneName(): string {
    if (this.dungeon) return DUNGEONS[this.dungeon.id].name
    if (this.save.mapId === 'bamboo') return this.inSafeZone(this.px, this.py) ? '安全區' : '戰鬥區'
    const layout = layoutOf(this.save.mapId)
    let best = layout.safeName
    let bestD = 99999
    for (const z of layout.zones) {
      const d = dist(this.px, this.py, z.x, z.y)
      if (d < z.radius + 40 && d < bestD) {
        bestD = d
        best = z.name
      }
    }
    return best
  }

  private syncAppearancePulse(): void {
    const tier = computeHeroAppearanceTier(this.save)
    if (this.lastAppearanceTier < 0) {
      this.lastAppearanceTier = tier
      return
    }
    if (tier !== this.lastAppearanceTier) {
      this.lastAppearanceTier = tier
      this.appearancePulse = 0.9
    }
  }

  private tickSafeZoneToast(): void {
    if (this.dungeon) {
      this.wasInSafeZone = null
      return
    }
    const now = this.inSafeZone(this.px, this.py)
    if (this.wasInSafeZone === null) {
      this.wasInSafeZone = now
      return
    }
    if (now === this.wasInSafeZone) return
    this.wasInSafeZone = now
    if (this.save.mapId !== 'bamboo') return
    this.note(now ? '已進入安全區' : '已離開安全區，進入野外戰鬥區')
    this.toastLife = 2.8
  }

  npcMarks(): { id: string; mark: '' | '!' | '?' }[] {
    return this.npcs.map((n) => ({ id: n.id, mark: npcMark(this.save, n) }))
  }

  private minimapDots() {
    const dots: HudSnapshot['minimap'] = []
    const layout = layoutOf(this.viewMapId())
    if (!this.dungeon) {
      for (const z of layout.zones) {
        dots.push({ x: z.x, y: z.y, kind: z.kind === 'safe' ? 'safe' : z.kind === 'boss' ? 'boss' : 'camp', label: z.name })
      }
    }
    for (const n of this.npcs) dots.push({ x: n.x, y: n.y, kind: 'npc', label: n.name, mark: npcMark(this.save, n) })
    for (const p of this.portals) dots.push({ x: p.x, y: p.y, kind: 'portal', label: p.label })
    for (const e of this.enemies) {
      if (!e.alive) continue
      dots.push({ x: e.x, y: e.y, kind: e.boss ? 'boss' : 'mob' })
    }
    for (const j of this.jianghu) dots.push({ x: j.x, y: j.y, kind: 'player', label: j.name })
    if (this.escort) dots.push({ x: this.escort.cartX, y: this.escort.cartY, kind: 'cart', label: CART_NAMES[this.escort.quality] })
    return dots
  }

  enterDungeon(id: DungeonId): void {
    if (this.dungeon) {
      this.note('已在副本之中')
      return
    }
    if (this.escort) {
      this.note('運鏢途中無法進入副本')
      return
    }
    ensureDaily(this.save)
    const cap = id === 'beasts' ? 2 : 3
    const key = id === 'combo' ? 'dung-combo' : id === 'maze' ? 'dung-maze' : 'dung-beasts'
    if (dailyCount(this.save, key) >= cap) {
      this.note('今日次數已用完')
      return
    }
    bumpDaily(this.save, key)
    if (id === 'combo') bumpDaily(this.save, 'combo-trial')
    const def = DUNGEONS[id]
    this.pauseAutoQuest('自動任務已暫停')
    this.meditating = false
    this.dungeon = {
      id,
      wave: 1,
      maxWave: def.maxWave,
      timeLeft: def.timeLimit,
      returnMap: this.save.mapId,
      returnX: this.px,
      returnY: this.py,
      viewMap: def.viewMap,
      spawnX: def.spawnX,
      spawnY: def.spawnY,
    }
    this.px = def.spawnX
    this.py = def.spawnY
    this.enemies = []
    this.loot = []
    this.telegraphs = []
    this.projectiles = []
    this.targetId = null
    this.pending = null
    this.pointerTarget = null
    this.dialogueNpc = null
    this.combo = 0
    this.comboTimer = 0
    this.loadMapActors()
    this.note(`進入${def.name}`)
    this.showAnnounce(def.name)
    this.pushLog(`進入副本：${def.name}`, 'quest')
    this.audio.boss()
  }

  exitDungeon(cleared = false): void {
    if (!this.dungeon) return
    const run = this.dungeon
    if (cleared) {
      this.save.dungeonClears = { combo: 0, maze: 0, beasts: 0, ...(this.save.dungeonClears ?? {}) }
      this.save.dungeonClears[run.id] = (this.save.dungeonClears[run.id] ?? 0) + 1
      this.grantDungeonRewards(run.id)
    }
    this.dungeon = null
    this.save.mapId = run.returnMap
    this.px = run.returnX
    this.py = run.returnY
    this.enemies = []
    this.loot = []
    this.telegraphs = []
    this.projectiles = []
    this.targetId = null
    this.autoBattle = false
    this.loadMapActors()
    this.showAnnounce(MAPS[run.returnMap].name)
    this.note(cleared ? `副本告捷，返回${MAPS[run.returnMap].name}` : `退出副本，返回${MAPS[run.returnMap].name}`)
    this.pushLog(cleared ? `通關${DUNGEONS[run.id].name}` : `離開${DUNGEONS[run.id].name}`, 'quest')
    this.persist()
    this.audio.ui()
  }

  socketGem(slot: SlotId, gem: GemId, lv: number): void {
    ensureGems(this.save)
    if (!this.save.equipment[slot]) {
      this.note('此部位尚未裝備，無法鑲嵌')
      return
    }
    const idx = firstOpenSocket(this.save, slot)
    if (idx < 0) {
      this.note('此裝備孔位已滿')
      return
    }
    if (!takeGem(this.save, gem, lv, 1)) {
      this.note('寶石不足')
      this.audio.fail()
      return
    }
    this.save.sockets![slot]![idx] = { gem, lv }
    this.refreshStats()
    this.note(`${GEM_NAMES[gem]} Lv.${lv} 鑲入${slot === 'weapon' ? '武器' : '裝備'}`)
    this.audio.success()
    this.persist()
  }

  unsocketGem(slot: SlotId, index: number): void {
    ensureGems(this.save)
    const sock = this.save.sockets![slot]?.[index]
    if (!sock) return
    addGem(this.save, sock.gem, sock.lv, 1)
    this.save.sockets![slot]![index] = null
    this.refreshStats()
    this.note(`卸下${GEM_NAMES[sock.gem]} Lv.${sock.lv}`)
    this.persist()
  }

  synthGems(): void {
    const n = synthesizeGems(this.save)
    this.note(n ? `一鍵合成完成，煉成高階寶石${n}顆` : '沒有可合成的三顆同級寶石')
    if (n) this.audio.success()
    this.persist()
  }

  buyGem(gem: GemId): void {
    if (this.save.gold < GEM_PRICE) {
      this.note('銀兩不足')
      return
    }
    this.save.gold -= GEM_PRICE
    addGem(this.save, gem, 1, 1)
    this.note(`購得${GEM_NAMES[gem]} Lv.1`)
    this.persist()
  }

  upgradeBow(): void {
    const tier = this.save.bowTier ?? 0
    if (tier >= BOWS.length - 1) {
      this.note('神弓已是軒轅破天弓')
      return
    }
    if ((this.save.bowStones ?? 0) < 1) {
      this.note('神弓進階石不足')
      this.audio.fail()
      return
    }
    this.save.bowStones = (this.save.bowStones ?? 0) - 1
    const chance = bowChance(this.save.bowBlessing ?? 0, tier)
    if (Math.random() <= chance) {
      this.save.bowTier = tier + 1
      this.save.bowBlessing = 0
      this.refreshStats()
      this.note(`神弓進階成功：${BOWS[this.save.bowTier]!.name}`)
      this.audio.success()
    } else {
      this.save.bowBlessing = clamp((this.save.bowBlessing ?? 0) + 18, 0, BOW_BLESSING_MAX)
      this.note(`神弓進階失敗，祝福值提升至${this.save.bowBlessing}`)
      this.audio.fail()
    }
    this.persist()
  }

  buyBowStone(): void {
    if (this.save.gold < BOW_STONE_PRICE) {
      this.note('銀兩不足')
      return
    }
    this.save.gold -= BOW_STONE_PRICE
    this.save.bowStones = (this.save.bowStones ?? 0) + 1
    this.note('購得神弓進階石')
    this.persist()
  }

  refreshEscortCart(): void {
    if (this.escort) {
      this.note('運鏢已開始，無法刷新')
      return
    }
    if (this.save.gold < ESCORT_REFRESH_COST) {
      this.note('銀兩不足，無法刷新鏢車')
      this.audio.fail()
      return
    }
    this.save.gold -= ESCORT_REFRESH_COST
    const roll = Math.random()
    let q: CartQuality = 'white'
    if (roll > 0.96) q = 'gold'
    else if (roll > 0.86) q = 'purple'
    else if (roll > 0.68) q = 'blue'
    else if (roll > 0.42) q = 'green'
    this.save.escortQuality = q
    this.note(`鏢旗一換：${CART_NAMES[q]}`)
    this.audio.ui()
    this.persist()
  }

  startEscort(): void {
    if (this.dungeon) {
      this.note('副本之中無法運鏢')
      return
    }
    if (this.escort) {
      this.note('鏢車已在途中')
      return
    }
    ensureDaily(this.save)
    if (dailyCount(this.save, 'escort') >= 3) {
      this.note('今日次數已用完')
      return
    }
    bumpDaily(this.save, 'escort')
    const quality = this.save.escortQuality ?? 'white'
    this.pauseAutoQuest('自動任務已暫停')
    this.meditating = false
    if (!this.save.unlockedMaps.includes('desert') && this.save.level >= 5) this.save.unlockedMaps.push('desert')
    this.escort = {
      quality,
      cartX: this.px - 40,
      cartY: this.py + 16,
      cartHp: 220 + this.save.level * 18,
      cartMaxHp: 220 + this.save.level * 18,
      destMap: 'desert',
      destX: 860,
      destY: 680,
      wave: 0,
      maxWave: 2,
      traveled: 0,
      auto: false,
    }
    this.note(`起鏢！護送${CART_NAMES[quality]}前往大漠孤煙`)
    this.pushLog(`接下運鏢：${CART_NAMES[quality]}`, 'quest')
    this.audio.success()
  }

  startAutoEscort(): void {
    if (!this.escort) this.startEscort()
    if (!this.escort) return
    this.escort.auto = true
    this.autoPathing = true
    this.note('自動護鏢：跟隨鏢道並迎擊劫匪')
  }

  abandonEscort(): void {
    if (!this.escort) return
    this.escort = null
    this.enemies = this.enemies.filter((e) => !e.escortBandit)
    this.note('已棄鏢，鏢車撤回青雲村')
    this.persist()
  }

  private tryBowProc(): void {
    this.bowHits += 1
    const bow = BOWS[this.save.bowTier ?? 0] ?? BOWS[0]!
    const need = Math.max(3, 6 - (this.save.bowTier ?? 0))
    if (this.bowHits < need && Math.random() > bow.proc) return
    this.bowHits = 0
    const targets = this.enemies.filter((e) => e.alive && dist(e.x, e.y, this.px, this.py) < 240).slice(0, 5)
    if (!targets.length) return
    const tier = this.save.bowTier ?? 0
    const skillName =
      tier >= 4 && Math.random() < 0.28
        ? '破天箭'
        : tier >= 3 && Math.random() < 0.34
          ? '追蹤箭'
          : tier >= 2 && Math.random() < 0.4
            ? '烈火箭'
            : tier >= 1
              ? '連珠箭'
              : '箭雨'
    this.popBrush(this.px, this.py - 78, `「${skillName}」`, bow.accent ?? '#ffe7a8')
    const volley = skillName === '連珠箭' ? 3 : 1
    const pierceMul = skillName === '破天箭' ? 1 + Math.floor(Math.random() * 5) : 1
    const homing = skillName === '追蹤箭'
    for (const t of targets) {
      for (let n = 0; n < volley; n++) {
        const ang = Math.atan2(t.y - this.py, t.x - this.px) + (n - 1) * 0.08
        this.projectiles.push({
          x: this.px,
          y: this.py,
          vx: Math.cos(ang) * (homing ? 520 : 460),
          vy: Math.sin(ang) * (homing ? 520 : 460),
          life: homing ? 0.72 : 0.55,
          radius: homing ? 18 : 14,
          damage: this.stats.atk * (0.55 + tier * 0.12) * pierceMul,
          color: skillName === '烈火箭' ? '#ff8a3a' : tier >= 3 ? '#ffd36a' : '#9be7c4',
          fromPlayer: true,
          bow: true,
        })
      }
    }
    this.spawnFx('blade', this.px, this.py - 16, 140, 0.28, this.facing)
  }

  private procMountSkills(e: Enemy): void {
    if (!this.save.mountUnlocked || !this.save.mounted) return
    const tier = this.save.mountTier
    if (tier >= 3 && Math.random() < 0.06) {
      e.stun = Math.max(e.stun ?? 0, 1)
      this.popBrush(e.x, e.y - 52, '「鎮魂」', '#f2d27a')
    }
    if (tier >= 4) e.burn = Math.max(e.burn ?? 0, 3)
    if (tier >= 5 && Math.random() < 0.08) {
      this.popBrush(e.x, e.y - 64, '「雷引」', '#9fd8ff')
      this.spawnFx('blade', e.x, e.y - 12, 120, 0.24, this.facing)
      for (const other of this.enemies) {
        if (!other.alive) continue
        if (dist(other.x, other.y, e.x, e.y) < 90) this.hurtEnemy(other, 1.5, false, true)
      }
    }
    if (tier >= 7 && Math.random() < 0.1) {
      this.popBrush(e.x, e.y - 70, '「聖臨」', '#fff3c4')
      this.hurtEnemy(e, 2.2, true, true)
      this.save.hp = clamp(this.save.hp + this.stats.maxHp * 0.06, 0, this.stats.maxHp)
    }
  }

  private tryMountGuard(): void {
    if (!this.save.mountUnlocked || !this.save.mounted) return
    if (this.save.mountTier >= 1 && Math.random() < 0.08) {
      this.mountDefBuff = 2.4
      this.popBrush(this.px, this.py - 64, '「衝撞」', '#c9a24a')
      for (const e of this.enemies) {
        if (!e.alive) continue
        if (dist(e.x, e.y, this.px, this.py) < 110) {
          const ang = Math.atan2(e.y - this.py, e.x - this.px)
          e.x += Math.cos(ang) * (e.boss ? 16 : 36)
          e.y += Math.sin(ang) * (e.boss ? 16 : 36)
        }
      }
    }
  }

  private tickMountWard(): void {
    if (!this.save.mountUnlocked || this.save.mountTier < 6) {
      this.mountShield = Math.max(0, this.mountShield)
      return
    }
    if (this.save.hp < this.stats.maxHp * 0.3 && this.mountShield <= 0) {
      this.mountShield = this.stats.maxHp * 0.12
      this.popBrush(this.px, this.py - 72, '「庇佑」', '#bfe3d0')
    }
  }

  private spawnDungeonWave(): void {
    if (!this.dungeon) return
    const run = this.dungeon
    const lv = Math.max(1, this.save.level)
    this.enemies = []
    if (run.id === 'combo') {
      const bossWave = run.wave === 8
      const count = bossWave ? 1 : 12 + Math.min(6, run.wave)
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2
        const rad = bossWave ? 0 : 70 + (i % 3) * 28
        this.enemies.push(
          this.makeEnemy({
            name: bossWave ? '連斬魔魁' : run.wave >= 5 ? '連斬精英' : '連斬死士',
            sprite: bossWave ? 'boss' : i % 3 === 0 ? 'golem' : i % 2 === 0 ? 'serpent' : 'bandit',
            campId: 'dungeon',
            x: run.spawnX + Math.cos(ang) * rad,
            y: run.spawnY + Math.sin(ang) * rad * 0.7,
            boss: bossWave,
            elite: true,
            level: lv + run.wave,
          }),
        )
      }
    } else if (run.id === 'maze') {
      const count = 12 + run.wave
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2
        this.enemies.push(
          this.makeEnemy({
            name: i === 0 ? `迷蹤陣主・${run.wave}` : '迷蹤守衛',
            sprite: i === 0 ? 'boss' : 'golem',
            campId: 'dungeon',
            x: run.spawnX + Math.cos(ang) * (i === 0 ? 0 : 90),
            y: run.spawnY + Math.sin(ang) * (i === 0 ? 0 : 64),
            boss: i === 0,
            elite: true,
            level: lv + run.wave + 1,
          }),
        )
      }
    } else {
      const beast = BEAST_ORDER[run.wave - 1]!
      const def = BEASTS[beast]
      const enemy = this.makeEnemy({
        name: def.name,
        sprite: def.sprite,
        campId: 'dungeon',
        x: run.spawnX,
        y: run.spawnY - 40,
        boss: true,
        elite: true,
        level: lv + run.wave + 3,
      })
      enemy.beast = beast
      enemy.aura = def.aura
      enemy.color = def.color
      enemy.accent = def.aura
      enemy.hp = Math.floor(enemy.hp * 1.35)
      enemy.maxHp = enemy.hp
      this.enemies.push(enemy)
    }
    for (const e of this.enemies) {
      e.noRespawn = true
      e.aggro = true
      e.tagged = true
    }
    this.note(`${DUNGEONS[run.id].name} · ${run.id === 'beasts' ? BEASTS[BEAST_ORDER[run.wave - 1]!]!.name : `第${run.wave}陣`}`)
  }

  private onDungeonKill(): void {
    if (!this.dungeon) return
    if (this.enemies.some((e) => e.alive)) return
    if (this.dungeon.wave >= this.dungeon.maxWave) {
      this.exitDungeon(true)
      return
    }
    this.dungeon.wave += 1
    this.spawnDungeonWave()
  }

  private updateDungeon(dt: number): void {
    if (!this.dungeon) return
    if (this.dungeon.id === 'combo') {
      this.dungeon.timeLeft = Math.max(0, this.dungeon.timeLeft - dt)
      if (this.dungeon.timeLeft <= 0) {
        this.note('連斬副本時限已到')
        this.exitDungeon(false)
      }
    }
  }

  private grantDungeonRewards(id: DungeonId): void {
    const lv = this.save.level
    if (id === 'combo') {
      this.gainExp(80 + lv * 18)
      this.save.gold += 160 + lv * 12
      this.save.qi += 900
      addGem(this.save, pick(GEM_ORDER), lv >= 8 ? 2 : 1, 2)
      this.save.bowStones = (this.save.bowStones ?? 0) + 1
      if (Math.random() < 0.7) this.grantSkillBook(pickDropSafe(), true)
    } else if (id === 'maze') {
      this.gainExp(60 + lv * 12)
      this.save.gold += 120 + lv * 8
      this.save.copperMen = (this.save.copperMen ?? 0) + 2
      this.save.pills += 8
      this.save.iron = (this.save.iron ?? 0) + 4
      addGem(this.save, pick(GEM_ORDER), 2, 1)
      this.save.bowStones = (this.save.bowStones ?? 0) + 1
    } else {
      this.gainExp(140 + lv * 22)
      this.save.gold += 260 + lv * 16
      const purple = makeItem(lv + 3, 'purple', sectWeaponName(this.save))
      const gold = makeItem(lv + 4, Math.random() < 0.45 ? 'orange' : 'purple', sectWeaponName(this.save))
      if (this.save.inventory.length < BAG_CAP) this.save.inventory.push(purple)
      if (this.save.inventory.length < BAG_CAP) this.save.inventory.push(gold)
      addGem(this.save, 'ruby', 3, 1)
      addGem(this.save, 'jade', 3, 1)
      addGem(this.save, pick(GEM_ORDER), 2, 2)
      this.save.bowStones = (this.save.bowStones ?? 0) + 2
      this.save.copperMen = (this.save.copperMen ?? 0) + 1
      this.grantSkillBook(pickDropSafe(true), true)
    }
    this.note('副本寶箱已收入行囊')
    this.pushLog(`副本獎勵已發放`, 'loot')
  }

  private updateEscort(dt: number): void {
    if (!this.escort) return
    const cart = this.escort
    const dx = this.px - cart.cartX
    const dy = this.py - cart.cartY
    const d = Math.hypot(dx, dy) || 1
    if (d > 46) {
      cart.cartX += (dx / d) * Math.min(d - 40, 150 * dt)
      cart.cartY += (dy / d) * Math.min(d - 40, 150 * dt)
    }
    cart.traveled += Math.hypot(dx, dy) * dt
    if (cart.wave === 0 && ((this.save.mapId === 'bamboo' && this.px > 980) || cart.traveled > 180)) {
      this.spawnEscortBandits(1)
    }
    if (cart.wave === 1 && this.save.mapId === 'desert' && this.px > 700) {
      this.spawnEscortBandits(2)
    }
    for (const e of this.enemies) {
      if (!e.alive || !e.escortBandit) continue
      if (dist(e.x, e.y, cart.cartX, cart.cartY) < 42 && e.attackCd <= 0) {
        e.attackCd = 1.2
        cart.cartHp -= Math.max(4, e.atk * 0.7)
      }
    }
    if (cart.cartHp <= 0) {
      this.note('鏢車被劫，運鏢失敗')
      this.abandonEscort()
      return
    }
    if (this.save.mapId === cart.destMap && dist(this.px, this.py, cart.destX, cart.destY) < 90) {
      this.completeEscort()
    }
  }

  private spawnEscortBandits(wave: number): void {
    if (!this.escort || this.escort.wave >= wave) return
    this.escort.wave = wave
    for (let i = 0; i < 4; i++) {
      const enemy = this.makeEnemy({
        name: '劫鏢山賊',
        sprite: 'bandit',
        campId: 'escort',
        x: this.px + rand(-80, 80),
        y: this.py + rand(-60, 60),
        boss: false,
        elite: i === 0,
        level: Math.max(2, this.save.level + 1),
      })
      enemy.escortBandit = true
      enemy.noRespawn = true
      enemy.aggro = true
      this.enemies.push(enemy)
    }
    this.note(`劫鏢山賊來襲！第${wave}波`)
    this.pushLog('劫鏢山賊攔路', 'combat')
  }

  private completeEscort(): void {
    if (!this.escort) return
    const mul = CART_MUL[this.escort.quality]
    const gold = Math.floor((180 + this.save.level * 16) * mul)
    const exp = Math.floor((90 + this.save.level * 14) * mul)
    this.save.gold += gold
    this.gainExp(exp)
    this.save.qi += Math.floor(480 * mul)
    this.save.escortRuns = (this.save.escortRuns ?? 0) + 1
    this.enemies = this.enemies.filter((e) => !e.escortBandit)
    this.note(`運鏢功成！${CART_NAMES[this.escort.quality]} 銀兩+${gold} 經驗+${exp}`)
    this.pushLog(`完成運鏢，獲得銀兩${gold}`, 'quest')
    this.escort = null
    this.audio.success()
    this.persist()
  }

  private updateAutoEscort(): void {
    if (!this.escort) return
    const bandit = this.enemies.find((e) => e.alive && e.escortBandit)
    if (bandit) {
      this.autoBattle = true
      this.lockTargetSilent(bandit)
      return
    }
    this.autoBattle = false
    if (this.save.mapId !== this.escort.destMap) {
      this.travelTowardMap(this.escort.destMap)
      return
    }
    this.pathTo(this.escort.destX, this.escort.destY)
  }

  private updateCameraPunch(dt: number): void {
    if (this.camPunchLife <= 0) {
      this.camPunchX = 0
      this.camPunchY = 0
      return
    }
    this.camPunchLife = Math.max(0, this.camPunchLife - dt)
    const k = this.camPunchLife / 0.1
    this.camPunchX = this.camPunchVX * k
    this.camPunchY = this.camPunchVY * k
  }

  private applyHitFeel(heavy: boolean, ang: number, stop: number, punch: number): void {
    if (this.hitStopCd <= 0 || heavy) {
      this.hitStop = Math.max(this.hitStop, stop)
      this.hitStopCd = heavy ? 0.09 : 0.12
    }
    const mag = clamp(punch, 2, 5)
    this.camPunchVX = Math.cos(ang) * mag
    this.camPunchVY = Math.sin(ang) * mag
    this.camPunchLife = 0.1
    this.camPunchX = this.camPunchVX
    this.camPunchY = this.camPunchVY
    this.shake = Math.max(this.shake, mag)
  }

  travelTo(id: MapId): void {
    if (this.dungeon) {
      this.note('身在副本，無法傳送')
      return
    }
    if (!this.save.unlockedMaps.includes(id)) {
      this.note(`${MAPS[id].name}尚未開啟`)
      this.audio.fail()
      return
    }
    this.switchMap(id)
    this.audio.ui()
  }

  awakenArtifact(id: ArtifactId): void {
    const def = ARTIFACTS[id]
    if (this.save.level < def.unlockLevel) {
      this.note(`需等級 ${def.unlockLevel} 方可覺醒${def.name}`)
      this.audio.fail()
      return
    }
    const cur = this.save.artifacts?.[id]
    if (cur?.awakened) {
      this.save.artifactId = id
      this.previewArtifactId = id
      this.refreshStats()
      this.note(`已裝備神器：${def.name}`)
      this.audio.equipGear()
      this.showcaseArtifact(id)
      this.persist()
      return
    }
    const cost = def.awakenCost
    if ((this.save.artifactEssence ?? 0) < cost.essence || this.save.gold < cost.gold || this.save.qi < cost.qi) {
      this.note('神器精華、銅幣或真氣不足')
      this.audio.fail()
      return
    }
    this.save.artifactEssence = (this.save.artifactEssence ?? 0) - cost.essence
    this.save.gold -= cost.gold
    this.save.qi -= cost.qi
    this.save.artifacts = { ...(this.save.artifacts ?? {}), [id]: { awakened: true, star: 1 } }
    this.save.artifactId = id
    this.previewArtifactId = id
    this.refreshStats()
    this.note(`神器覺醒：${def.name}`)
    this.audio.gearEnhance()
    this.showcaseArtifact(id)
    this.persist()
  }

  refineArtifact(id: ArtifactId): void {
    const st = this.save.artifacts?.[id]
    if (!st?.awakened) {
      this.note('請先覺醒此神器')
      return
    }
    if (st.star >= 5) {
      this.note('神器已至五星')
      return
    }
    const cost = artifactStarCost(st.star)
    if ((this.save.artifactEssence ?? 0) < cost.essence || this.save.gold < cost.gold) {
      this.note('神器精華或銅幣不足')
      this.audio.fail()
      return
    }
    this.save.artifactEssence = (this.save.artifactEssence ?? 0) - cost.essence
    this.save.gold -= cost.gold
    st.star += 1
    this.save.artifacts = { ...(this.save.artifacts ?? {}), [id]: st }
    this.refreshStats()
    this.note(`${ARTIFACTS[id].name} 煉化至 ${st.star} 星`)
    this.audio.gearEnhance()
    this.persist()
  }

  forgeHidden(id: HiddenId): void {
    const def = HIDDENS[id]
    if (!def) return
    const tier = this.save.hiddenTier ?? 0
    if (def.tier > tier) {
      this.note('需先突破至前一階暗器')
      this.audio.fail()
      return
    }
    this.save.hiddenId = id
    this.previewHiddenId = id
    this.refreshStats()
    this.note(`已裝備暗器：${def.name}`)
    this.audio.equipGear()
    this.showcaseHidden(id)
    this.persist()
  }

  refineHidden(_id?: HiddenId): void {
    const tier = this.save.hiddenTier ?? 0
    if (tier >= HIDDEN_ORDER.length - 1) {
      this.note('暗器已至孔雀翎')
      return
    }
    const step = HIDDEN_BREAKTHROUGHS[tier]
    if (!step) return
    const matHave = step.mat === 'rose' ? (this.save.hiddenRoses ?? 0) : (this.save.hiddenTargets ?? 0)
    if (matHave < step.matN || this.save.gold < step.gold || this.save.qi < step.qi) {
      this.note(step.mat === 'rose' ? '紅玫瑰、銅錢或真氣不足' : '暗器練習木靶、銅錢或真氣不足')
      this.audio.fail()
      return
    }
    if (step.mat === 'rose') this.save.hiddenRoses = (this.save.hiddenRoses ?? 0) - step.matN
    else this.save.hiddenTargets = (this.save.hiddenTargets ?? 0) - step.matN
    this.save.gold -= step.gold
    this.save.qi -= step.qi
    const chance = hiddenBreakthroughChance(tier, this.save.hiddenBlessing ?? 0)
    if (Math.random() <= chance) {
      this.save.hiddenTier = tier + 1
      this.save.hiddenBlessing = 0
      const nextId = hiddenByTier(this.save.hiddenTier)
      this.save.hiddenWeapons = {
        ...(this.save.hiddenWeapons ?? {}),
        [nextId]: { forged: true, rank: 1 },
      }
      this.save.hiddenId = nextId
      this.previewHiddenId = nextId
      this.refreshStats()
      this.note(`暗器突破成功：${HIDDENS[nextId].name}`)
      this.audio.gearEnhance()
      this.showcaseHidden(nextId)
    } else {
      this.save.hiddenBlessing = Math.min(step.luckCap, (this.save.hiddenBlessing ?? 0) + Math.max(1, Math.round(step.luckCap * 0.08)))
      this.note(`突破未成，幸運值 ${this.save.hiddenBlessing}/${step.luckCap}`)
      this.audio.fail()
    }
    this.persist()
  }

  debugVisibleGear(high: boolean): void {
    if (!high) {
      this.save.equipment = {
        weapon: {
          id: 'dbg-wood',
          name: '練習木劍',
          slot: 'weapon',
          rarity: 'white',
          level: 1,
          enhance: 0,
          atk: 3,
          def: 0,
          hp: 0,
          crit: 0,
        },
        armor: {
          id: 'dbg-cloth',
          name: '青布勁裝',
          slot: 'armor',
          rarity: 'white',
          level: 1,
          enhance: 0,
          atk: 0,
          def: 3,
          hp: 18,
          crit: 0,
        },
        helm: null,
        bracer: null,
        boots: null,
        jade: null,
      }
      this.save.artifactId = null
      this.save.mounted = false
    } else {
      this.save.equipment = {
        weapon: {
          id: 'dbg-divine',
          name: '赤霄古刃',
          slot: 'weapon',
          rarity: 'orange',
          level: 28,
          enhance: 10,
          atk: 86,
          def: 0,
          hp: 0,
          crit: 0.04,
        },
        armor: {
          id: 'dbg-qilin',
          name: '麒麟戰袍',
          slot: 'armor',
          rarity: 'orange',
          level: 26,
          enhance: 8,
          atk: 0,
          def: 42,
          hp: 180,
          crit: 0,
        },
        helm: {
          id: 'dbg-crown',
          name: '赤焰盔',
          slot: 'helm',
          rarity: 'orange',
          level: 24,
          enhance: 7,
          atk: 0,
          def: 22,
          hp: 90,
          crit: 0,
        },
        bracer: {
          id: 'dbg-bracer',
          name: '霜華護腕',
          slot: 'bracer',
          rarity: 'purple',
          level: 22,
          enhance: 6,
          atk: 18,
          def: 12,
          hp: 0,
          crit: 0,
        },
        boots: {
          id: 'dbg-boots',
          name: '流雲履',
          slot: 'boots',
          rarity: 'purple',
          level: 22,
          enhance: 6,
          atk: 0,
          def: 14,
          hp: 60,
          crit: 0,
        },
        jade: {
          id: 'dbg-jade',
          name: '九霄玉佩',
          slot: 'jade',
          rarity: 'orange',
          level: 24,
          enhance: 7,
          atk: 16,
          def: 0,
          hp: 40,
          crit: 0.03,
        },
      }
      this.debugRelicTiers()
      this.save.mounted = false
      this.save.mountUnlocked = true
      this.save.mountTier = Math.max(this.save.mountTier, 3)
    }
    this.gearFlash = 0.7
    this.refreshStats()
    this.syncAppearancePulse()
    this.emitHud()
  }

  debugShowcaseGear(): void {
    this.save.stones = Math.max(this.save.stones, 20)
    this.save.gold = Math.max(this.save.gold, 2000)
    this.save.artifactEssence = Math.max(this.save.artifactEssence ?? 0, 30)
    this.save.hiddenOre = Math.max(this.save.hiddenOre ?? 0, 30)
    this.save.hiddenTargets = Math.max(this.save.hiddenTargets ?? 0, 40)
    this.save.hiddenRoses = Math.max(this.save.hiddenRoses ?? 0, 8)
    this.save.qi = Math.max(this.save.qi, 800)
    this.save.level = Math.max(this.save.level, 18)
    this.unlockMaps()
    if (!this.save.artifacts?.xuanyuan?.awakened) this.awakenArtifact('xuanyuan')
    this.save.hiddenId = hiddenByTier(this.save.hiddenTier ?? 0)
    this.save.mounted = false
    this.emitHud()
  }

  debugRelicTiers(): void {
    this.debugShowcaseGear()
    this.save.artifacts = {
      xuanyuan: { awakened: true, star: 5 },
      pangu: { awakened: true, star: 4 },
      donghuang: { awakened: true, star: 2 },
      lianyao: { awakened: true, star: 1 },
      kunlun: { awakened: false, star: 0 },
    }
    this.save.artifactId = 'xuanyuan'
    this.save.hiddenTier = 6
    this.save.hiddenWeapons = {
      jinqian: { forged: true, rank: 1 },
      feihuang: { forged: true, rank: 1 },
      shuaishou: { forged: true, rank: 1 },
      meihua: { forged: true, rank: 1 },
      ziwu: { forged: true, rank: 1 },
      bingpo: { forged: true, rank: 1 },
      kongque: { forged: true, rank: 1 },
    }
    this.save.hiddenId = 'kongque'
    this.emitHud()
  }

  debugAaaShot(): void {
    this.debugShowcaseGear()
    this.save.qi = Math.max(this.save.qi, 240)
    this.save.xiuwei = Math.max(this.save.xiuwei, 80)
    this.save.kills = Math.max(this.save.kills, 120)
    this.save.bestCombo = Math.max(this.save.bestCombo ?? 0, 120)
    this.save.meridians = { yangwei: 3, yinwei: 4, yangqiao: 2, yinqiao: 2, dai: 3, chong: 2, ren: 4, du: 3 }
    this.save.copperMen = Math.max(this.save.copperMen ?? 0, 4)
    this.save.mounted = false
    this.px = layoutOf(this.save.mapId).spawnX
    this.py = layoutOf(this.save.mapId).spawnY
    this.refreshStats()
    this.updateCamera(1)
    this.emitHud()
  }

  debugTravel(id: MapId): void {
    if (!this.save.unlockedMaps.includes(id)) this.save.unlockedMaps.push(id)
    this.switchMap(id)
    this.debugCombatShot()
    this.emitHud()
  }

  debugWideMounted(tier: 0 | 3): void {
    this.debugTownShot()
    this.save.mapId = 'bamboo'
    this.save.mounted = true
    this.save.mountUnlocked = true
    this.save.mountTier = 0
    this.px = layoutOf('bamboo').spawnX
    this.py = layoutOf('bamboo').spawnY
    this.faceRight = true
    this.moveSpeed = 0
    if (tier === 3) this.debugVisibleGear(true)
    else this.debugVisibleGear(false)
    this.save.mounted = true
    this.save.mountUnlocked = true
    this.userCamZoom = null
    this.syncCamZoom()
    this.updateCamera(1)
    this.emitHud()
  }

  debugArtifactVfx(): void {
    this.debugRelicTiers()
    this.debugTownShot()
    this.save.mounted = false
    this.save.artifactId = 'xuanyuan'
    this.hiddenProcCd = 99
    this.projectiles = []
    this.relicFx = []
    this.previewHiddenId = null
    this.previewArtifact('xuanyuan')
    this.relicFx = this.relicFx.filter((fx) => fx.family === 'artifact')
    this.showcaseArtifact('xuanyuan')
    this.relicFx = this.relicFx.filter((fx) => fx.family === 'artifact').slice(-1)
    for (const fx of this.relicFx) {
      if (fx.family === 'artifact') fx.life = Math.max(0.12, fx.max - 0.4)
    }
    this.relicFxHold = 2.4
    this.artifactProcCd = 99
    this.hiddenProcCd = 99
    this.toast = ''
    this.toastLife = 0
    this.shake = 0
    this.updateCamera(1)
    this.emitHud()
  }

  debugHiddenWeaponVfx(): void {
    this.debugRelicTiers()
    this.debugTownShot()
    this.save.mounted = false
    this.relicFx = []
    this.artifactProcCd = 99
    this.previewArtifactId = null
    this.save.artifactId = null
    this.save.hiddenId = 'kongque'
    this.faceRight = true
    this.facing = 0
    const dummy = this.enemies.find((e) => e.alive && !e.boss)
    if (dummy) {
      dummy.x = this.px + 118
      dummy.y = this.py - 8
      this.lockTarget(dummy)
    }
    this.previewHidden('kongque')
    this.relicFx = this.relicFx.filter((fx) => fx.family === 'volley')
    this.showcaseHidden('kongque')
    this.relicFx = this.relicFx.filter((fx) => fx.family === 'volley').slice(-1)
    for (const fx of this.relicFx) {
      if (fx.family === 'volley') fx.life = Math.max(0.12, fx.max - 0.32)
    }
    this.relicFxHold = 2.4
    this.artifactProcCd = 99
    this.hiddenProcCd = 99
    this.toast = ''
    this.toastLife = 0
    this.shake = 0
    this.updateCamera(1)
    this.emitHud()
  }

  debugMapOcclusionFade(): void {
    this.debugTownShot()
    this.save.mounted = false
    this.save.mapId = 'bamboo'
    if (this.viewMapId() !== 'bamboo') this.switchMap('bamboo')
    const stand = southPaifangStand()
    const spot = nearestWalkable(this.obstacles, stand.x, stand.y, false, 'bamboo')
    this.px = spot.x
    this.py = spot.y
    this.faceRight = true
    this.facing = 0
    this.relicFx = []
    this.projectiles = []
    this.previewArtifactId = null
    this.previewHiddenId = null
    this.save.artifactId = null
    this.jianghu.forEach((p, i) => {
      p.x = this.px - 220 + i * 18
      p.y = this.py - 260
      p.destX = p.x
      p.destY = p.y
    })
    tickOcclusionFades(this.occlusionPieces, this.px, this.py, 0.22)
    this.artifactProcCd = 99
    this.hiddenProcCd = 99
    this.toast = ''
    this.toastLife = 0
    this.updateCamera(1)
    this.emitHud()
  }

  debugV29Desktop(): void {
    this.debugRelicTiers()
    this.debugTownShot()
    this.save.mounted = false
    this.save.artifactId = 'xuanyuan'
    this.save.hiddenId = 'kongque'
    this.relicFx = []
    this.previewHiddenId = null
    this.previewArtifact('xuanyuan')
    this.relicFx = []
    this.showcaseArtifact('xuanyuan')
    for (const fx of this.relicFx) {
      if (fx.family === 'artifact') fx.life = Math.max(0.12, fx.max - 0.4)
    }
    this.relicFxHold = 2.4
    this.shake = 0
    this.px = layoutOf('bamboo').spawnX
    this.py = layoutOf('bamboo').spawnY
    this.artifactProcCd = 99
    this.hiddenProcCd = 99
    this.toast = ''
    this.toastLife = 0
    this.updateCamera(1)
    this.emitHud()
  }

  private upgradeDots(): HudSnapshot['upgradeDots'] {
    const merReady = (Object.keys(this.save.meridians) as MeridianId[]).some((id) => {
      const lv = this.save.meridians[id] ?? 0
      if (lv >= MERIDIAN_NODES[id]) return false
      const cost = meridianCost(lv)
      return this.save.qi >= cost.qi
    })
    const mountCost = MOUNT_ADVANCE_COST[this.save.mountTier]
    const mountReady =
      this.save.mountUnlocked &&
      this.save.mountTier < MOUNTS.length - 1 &&
      !!mountCost &&
      this.save.pills >= mountCost.pills &&
      this.save.gold >= mountCost.gold
    const enhanceReady = SLOT_ORDER.some((slot) => {
      const item = this.save.equipment[slot]
      if (!item || item.enhance >= 15) return false
      const cost = enhanceCost(item.enhance)
      return this.save.stones >= cost.stones && this.save.gold >= cost.gold
    })
    const bagReady = this.save.inventory.some((it) => strongerThanEquipped(it, this.save))
    const artReady = (Object.keys(ARTIFACTS) as ArtifactId[]).some((id) => {
      const def = ARTIFACTS[id]
      const st = this.save.artifacts?.[id]
      if (!st?.awakened) {
        return (
          this.save.level >= def.unlockLevel &&
          (this.save.artifactEssence ?? 0) >= def.awakenCost.essence &&
          this.save.gold >= def.awakenCost.gold &&
          this.save.qi >= def.awakenCost.qi
        )
      }
      if (st.star >= 5) return false
      const cost = artifactStarCost(st.star)
      return (this.save.artifactEssence ?? 0) >= cost.essence && this.save.gold >= cost.gold
    })
    const hidTier = this.save.hiddenTier ?? 0
    const hidStep = HIDDEN_BREAKTHROUGHS[hidTier]
    const hidReady = !!hidStep && this.save.gold >= hidStep.gold && this.save.qi >= hidStep.qi &&
      (hidStep.mat === 'rose' ? (this.save.hiddenRoses ?? 0) : (this.save.hiddenTargets ?? 0)) >= hidStep.matN
    const martialReady = this.save.inventory.some((i) => isSkillBook(i) && i.skillId && !isLearned(this.save, i.skillId))
    return {
      character: bagReady || enhanceReady,
      bag: bagReady,
      meridian: merReady,
      mount: !!mountReady,
      artifact: artReady,
      hidden: hidReady,
      martial: martialReady,
      enhance: enhanceReady,
      pet: (this.save.pets ?? []).some((p) => p.owned && p.level < 10),
      events: eventsNeedDot(this.save),
    }
  }

  private updateRelics(dt: number): void {
    this.artifactProcCd = Math.max(0, this.artifactProcCd - dt)
    this.hiddenProcCd = Math.max(0, this.hiddenProcCd - dt)
    if (this.artifactProcCd <= 0 && this.save.artifactId && this.save.artifacts?.[this.save.artifactId]?.awakened) {
      const near = this.enemies.some((e) => e.alive && dist(e.x, e.y, this.px, this.py) < 260)
      if (near) this.fireArtifactProc()
    }
    // Hidden weapons now proc from attacks with a short ICD, not a fixed cooldown.
  }

  private tryRelicProc(): void {
    this.artifactHits += 1
    this.hiddenHits += 1
    if (this.artifactHits >= 5) {
      this.artifactHits = 0
      this.fireArtifactProc()
    }
    this.tryHiddenProc()
  }

  previewArtifact(id: ArtifactId): void {
    this.previewArtifactId = id
    this.showcaseArtifact(id)
  }

  previewHidden(id: HiddenId): void {
    this.previewHiddenId = id
    this.showcaseHidden(id)
  }

  clearRelicPreview(): void {
    this.previewArtifactId = null
    this.previewHiddenId = null
  }

  showcaseArtifact(id: ArtifactId): void {
    const def = ARTIFACTS[id]
    this.popBrush(this.px, this.py - 118, `「${def.proc}」`, def.color)
    const life = Math.max(0.8, procDuration(id))
    this.relicFx.push({
      family: 'artifact',
      id,
      x: this.px,
      y: this.py,
      tx: this.px,
      ty: this.py,
      facing: this.facing,
      life,
      max: life,
      size: 220,
      seed: this.time,
    })
    this.impacts.push({ x: this.px, y: this.py, life: 0.28, max: 0.28, crit: true, color: def.color })
    this.shake = Math.max(this.shake, 5.4)
    this.audio.skill(4, 'rain')
  }

  showcaseHidden(id: HiddenId): void {
    this.hiddenFlash = 0.28
    if (id === 'kongque') this.peacockBloom = 0.42
    this.spawnHiddenVolley(id, true)
    this.shake = Math.max(this.shake, 2.8)
  }

  private fireArtifactProc(): void {
    const id = this.save.artifactId
    if (!id) return
    const st = this.save.artifacts?.[id]
    if (!st?.awakened) return
    const def = ARTIFACTS[id]
    this.artifactProcCd = 6.4 - st.star * 0.35
    this.showcaseArtifact(id)
    this.ring(this.px, this.py, 70 + st.star * 8, def.color)
    const targets = this.enemies.filter((e) => e.alive && dist(e.x, e.y, this.px, this.py) < 250)
    for (const t of targets.slice(0, 6)) {
      this.hurtEnemy(t, 0.72 + st.star * 0.08, false)
      if (id === 'kunlun' || id === 'donghuang') t.slow = Math.max(t.slow, 1.6)
    }
  }

  private tryHiddenProc(): void {
    if (this.hiddenProcCd > 0) return
    const id = this.save.hiddenId && HIDDENS[this.save.hiddenId] ? this.save.hiddenId : hiddenByTier(this.save.hiddenTier ?? 0)
    const def = HIDDENS[id]
    if (!def) return
    const range = def.range * HIDDEN_GRID
    const near = this.enemies.some((e) => e.alive && dist(e.x, e.y, this.px, this.py) < range)
    if (!near) return
    if (Math.random() > def.proc) return
    this.fireHiddenProc()
  }

  private fireHiddenProc(): void {
    const id = this.save.hiddenId && HIDDENS[this.save.hiddenId] ? this.save.hiddenId : hiddenByTier(this.save.hiddenTier ?? 0)
    const def = HIDDENS[id]
    if (!def) return
    this.hiddenProcCd = HIDDEN_ICD
    this.hiddenFlash = 0.28
    if (id === 'kongque') this.peacockBloom = 0.42
    this.popBrush(this.px, this.py - 70, `「${def.name}」`, def.color)
    this.spawnHiddenVolley(id, false)
    this.shake = Math.max(this.shake, 2.8)
  }

  private spawnHiddenVolley(id: HiddenId, visualOnly: boolean): void {
    const def = HIDDENS[id]
    if (!def) return
    const visual = HIDDEN_VISUAL[id]
    const damage = visualOnly ? 0 : this.stats.atk * def.dmg
    const range = def.range * HIDDEN_GRID
    const targets = this.enemies.filter((e) => e.alive && dist(e.x, e.y, this.px, this.py) < range).slice(0, def.targets)
    const launchX = this.px
    const launchY = this.py - 36
    const aimTarget = targets[0]
    const sheetAim = aimTarget
      ? Math.atan2(aimTarget.y - 18 - launchY, aimTarget.x - launchX)
      : 0
    const aim = aimTarget
      ? Math.atan2(aimTarget.y - this.py, aimTarget.x - this.px)
      : this.facing
    const volleyLife = Math.max(0.8, volleyDuration(id))
    this.relicFx.push({
      family: 'volley',
      id,
      x: launchX,
      y: launchY,
      tx: aimTarget?.x ?? launchX + 160,
      ty: aimTarget?.y ?? launchY,
      facing: sheetAim,
      life: volleyLife,
      max: volleyLife,
      size: 240,
      seed: this.time,
    })
    const push = (
      ang: number,
      speed: number,
      extra: Partial<Projectile> = {},
    ) => {
      this.projectiles.push({
        x: this.px,
        y: this.py,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        life: extra.life ?? 0.5,
        radius: extra.radius ?? 12,
        damage,
        color: def.color,
        fromPlayer: true,
        hidden: true,
        hiddenId: id,
        poison: !visualOnly && def.status === 'poison',
        bleed: !visualOnly && def.status === 'bleed',
        slow: !visualOnly && def.status === 'slow' ? 1.8 : undefined,
        visualOnly,
        ...extra,
      })
    }
    if (visual === 'lihua') {
      for (let i = 0; i < 22; i++) {
        const ang = aim + (i - 10.5) * 0.055 + rand(-0.02, 0.02)
        push(ang, 420 + (i % 5) * 12, { radius: 8, life: 0.72, visualOnly: visualOnly || i % 3 !== 0 })
      }
    } else if (visual === 'kongque') {
      for (let i = 0; i < 9; i++) {
        const ang = aim + (i - 4) * 0.12
        push(ang, 480, { radius: 11, life: 0.55, visualOnly: visualOnly || i % 2 === 1 })
      }
    } else if (visual === 'xiaoli') {
      push(aim, 640, { radius: 14, life: 0.46 })
      push(aim - 0.08, 600, { radius: 10, life: 0.4, visualOnly: true })
    } else if (visual === 'bingpo') {
      for (let i = 0; i < 7; i++) {
        const ang = aim + (i - 3) * 0.1
        push(ang, 500, { radius: 10, life: 0.62, curve: (i - 3) * 180, visualOnly: visualOnly || i % 2 === 1 })
      }
    } else {
      for (let wave = 0; wave < 3; wave++) {
        for (let i = 0; i < 4; i++) {
          const ang = aim + (i - 1.5) * 0.08
          push(ang, 520 + wave * 30, {
            radius: 10,
            life: 0.38 + wave * 0.08,
            visualOnly: visualOnly || wave > 0,
          })
        }
      }
    }
    if (!visualOnly) {
      for (const t of targets) {
        const ang = Math.atan2(t.y - this.py, t.x - this.px)
        push(ang, 540, { visualOnly: false, radius: 13 })
      }
    }
  }

  private playHitSfx(crit: boolean): void {
    if (this.time - this.lastHitSfx < 0.04) return
    this.lastHitSfx = this.time
    if (crit) this.audio.crit()
    else this.audio.hit()
  }

  organizeBag(): void {
    this.save.inventory.sort((a, b) => {
      const ak = a.kind === 'skillbook' ? 1 : 0
      const bk = b.kind === 'skillbook' ? 1 : 0
      if (ak !== bk) return ak - bk
      return (b.level + b.enhance) - (a.level + a.enhance)
    })
    this.note('行囊已整理')
    this.persist()
    this.emitHud()
  }

  forgeEnhance(itemId: string, lucky: number): void {
    const found = findGear(this.save, itemId)
    if (!found) {
      this.note('請先放入裝備')
      return
    }
    const item = found.item
    if (enhanceTries(item) >= ENHANCE_TRY_CAP) {
      this.note('強化等級達到10級以後裝備將無法再次強化')
      return
    }
    const useLucky = Math.max(0, Math.min(LUCKY_MAX, lucky, this.save.luckyCrystals ?? 0))
    const cost = forgeEnhanceCost(item)
    if (this.save.stones < cost.stones || this.save.gold < cost.gold) {
      this.note('金剛石或銅幣不足')
      this.audio.fail()
      return
    }
    this.save.stones -= cost.stones
    this.save.gold -= cost.gold
    this.save.qi = Math.max(0, this.save.qi - Math.min(this.save.qi, cost.qi))
    if (useLucky) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) - useLucky
    item.enhanceTries = enhanceTries(item) + 1
    if (Math.random() <= forgeEnhanceChance(item, useLucky)) {
      item.enhance += 1
      this.gearFlash = 0.7
      this.note(`${item.name} 強化成功 ★${item.enhance}`)
      this.audio.gearEnhance()
    } else {
      item.enhanceFails = (item.enhanceFails ?? 0) + 1
      this.note(`${item.name} 強化失敗，裝備屬性保持不變`)
      this.audio.fail()
    }
    this.refreshStats()
    this.persist()
    this.emitHud()
  }

  forgeResetEnhance(itemId: string, lucky: number): void {
    const found = findGear(this.save, itemId)
    if (!found) {
      this.note('請先放入裝備')
      return
    }
    if ((this.save.washStones ?? 0) < 1) {
      this.note('洗煉石不足')
      this.audio.fail()
      return
    }
    const useLucky = Math.max(0, Math.min(LUCKY_MAX, lucky, this.save.luckyCrystals ?? 0))
    this.save.washStones = (this.save.washStones ?? 0) - 1
    if (useLucky) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) - useLucky
    this.save.qi = Math.max(0, this.save.qi - 9)
    if (Math.random() <= resetEnhanceChance(useLucky)) {
      found.item.enhance = 0
      found.item.enhanceTries = 0
      found.item.enhanceFails = 0
      if (Math.random() < 0.18 + useLucky * 0.02) applyAffixes(found.item, rollAffixes(useLucky))
      this.note(`${found.item.name} 強化等級已清零`)
      this.audio.success()
    } else if (Math.random() < Math.max(0.02, 0.1 - useLucky * 0.008)) {
      removeGear(this.save, itemId)
      this.note('重置失敗，裝備破碎消失')
      this.audio.fail()
    } else {
      this.note('重置強化等級失敗')
      this.audio.fail()
    }
    this.refreshStats()
    this.persist()
    this.emitHud()
  }

  forgeResetAffix(itemId: string, lucky: number): void {
    const found = findGear(this.save, itemId)
    if (!found) {
      this.note('請先放入裝備')
      return
    }
    if ((this.save.refineStones ?? 0) < 1) {
      this.note('精煉石不足')
      this.audio.fail()
      return
    }
    const useLucky = Math.max(0, Math.min(LUCKY_MAX, lucky, this.save.luckyCrystals ?? 0))
    this.save.refineStones = (this.save.refineStones ?? 0) - 1
    if (useLucky) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) - useLucky
    this.save.qi = Math.max(0, this.save.qi - 9)
    if (Math.random() <= resetAffixChance(useLucky)) {
      if (Math.random() < 0.35 + useLucky * 0.03) found.item.rarity = nextRarity(found.item.rarity, 1)
      applyAffixes(found.item, rollAffixes(useLucky))
      this.note(`${found.item.name} 附加屬性已重置`)
      this.audio.success()
    } else {
      if (Math.random() < 0.25) found.item.rarity = nextRarity(found.item.rarity, -1)
      this.note('重置附加屬性失敗')
      this.audio.fail()
    }
    this.refreshStats()
    this.persist()
    this.emitHud()
  }

  socketGemAt(slot: SlotId, index: number, gem: GemId, lv: number): void {
    ensureGems(this.save)
    if (!this.save.equipment[slot]) {
      this.note('此部位尚未裝備，無法鑲嵌')
      return
    }
    if (this.save.sockets![slot]![index]) {
      this.note('此孔已有寶石，請先摘除')
      return
    }
    if (!takeGem(this.save, gem, lv, 1)) {
      this.note('寶石不足')
      this.audio.fail()
      return
    }
    this.save.sockets![slot]![index] = { gem, lv }
    this.refreshStats()
    this.note(`${GEM_NAMES[gem]} Lv.${lv} 鑲嵌成功`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  synthGemOnce(gem: GemId, lv: number, lucky: number): void {
    const useLucky = Math.max(0, Math.min(LUCKY_MAX, lucky, this.save.luckyCrystals ?? 0))
    if (useLucky) this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) - useLucky
    const result = synthesizeGemOnce(this.save, gem, lv, gemSynthChance(lv, useLucky))
    if (result.ok) {
      this.note(`寶石合成成功，獲得${GEM_NAMES[gem]} Lv.${lv + 1}`)
      this.audio.success()
    } else if (result.refund) {
      this.note('合成失敗，回收兩顆並退還一顆')
      this.audio.fail()
    } else {
      this.note('需要三顆同級寶石')
      this.audio.fail()
    }
    this.persist()
    this.emitHud()
  }

  unlockPet(id: PetId): void {
    ensurePets(this.save)
    const pet = petById(this.save, id)
    const def = PETS[id]
    if (!pet || pet.owned) return
    const byLevel = this.save.level >= def.unlockLevel
    if (!byLevel && this.save.gold < def.unlockGold) {
      this.note(def.unlockHint)
      this.audio.fail()
      return
    }
    if (!byLevel) this.save.gold -= def.unlockGold
    pet.owned = true
    this.note(`馴服靈寵：${def.name}`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  deployPet(id: PetId): void {
    const pet = petById(this.save, id)
    if (!pet?.owned) {
      this.note('尚未擁有此靈寵')
      return
    }
    this.save.activePetId = id
    this.petX = this.px - 28
    this.petY = this.py + 10
    this.refreshStats()
    this.note(`${PETS[id].name} 出戰`)
    this.audio.ui()
    this.persist()
    this.emitHud()
  }

  recallPet(): void {
    if (!this.save.activePetId) {
      this.note('目前沒有出戰靈寵')
      return
    }
    const name = PETS[this.save.activePetId].name
    this.save.activePetId = null
    this.refreshStats()
    this.note(`${name} 已召回`)
    this.persist()
    this.emitHud()
  }

  feedPet(id: PetId): void {
    const pet = petById(this.save, id)
    if (!pet?.owned) return
    const cost = feedCost(pet)
    if (this.save.gold < cost.gold || this.save.pills < cost.pills) {
      this.note('銀兩或煉骨丹不足')
      this.audio.fail()
      return
    }
    this.save.gold -= cost.gold
    this.save.pills -= cost.pills
    pet.exp += 24 + pet.level * 4
    while (pet.exp >= petExpNeed(pet.level) && pet.level < 40) {
      pet.exp -= petExpNeed(pet.level)
      pet.level += 1
      pet.insight = Math.min(100, pet.insight + 2)
    }
    this.refreshStats()
    this.note(`${PETS[id].name} 馴養成功，等級 ${pet.level}`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  rankPet(id: PetId): void {
    const pet = petById(this.save, id)
    if (!pet?.owned) return
    if (pet.rank >= 4) {
      this.note('已達神品')
      return
    }
    const cost = rankCost(pet)
    if (this.save.gold < cost.gold || this.save.pills < cost.pills) {
      this.note('銀兩或煉骨丹不足')
      this.audio.fail()
      return
    }
    this.save.gold -= cost.gold
    this.save.pills -= cost.pills
    pet.rank += 1
    pet.aptAtk += 12
    pet.aptDef += 10
    pet.aptSpd += 10
    pet.aptHp += 12
    this.refreshStats()
    this.note(`${PETS[id].name} 進階成功`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  travelToNpc(role: string): void {
    const hit = resolveNpcTarget(this.save, role)
    if (!hit) {
      this.note('找不到發布人')
      return
    }
    if (hit.mapId !== this.save.mapId) {
      if (!this.save.unlockedMaps.includes(hit.mapId)) this.save.unlockedMaps.push(hit.mapId)
      this.switchMap(hit.mapId, { x: hit.npc.x, y: hit.npc.y + 18 })
    }
    this.pathTo(hit.npc.x, hit.npc.y + 18)
    this.pending = { kind: 'npc', id: hit.npc.id, x: hit.npc.x, y: hit.npc.y }
    this.note(`自動尋路前往${hit.npc.name}`)
  }

  runEvent(action: string): void {
    ensureDaily(this.save)
    const row = [...TODAY_EVENTS, ...DUNGEON_EVENTS].find((e) => e.action === action || e.id === action)
    if (row) {
      const gate = eventUnlocked(this.save, row)
      if (!gate.ok) {
        this.note(gate.reason)
        return
      }
    }
    if (action === 'daily' || action === 'daily-hunt') {
      this.travelToNpc('daily')
      return
    }
    if (action === 'escort') {
      this.travelToNpc('escort')
      return
    }
    if (action === 'meditate') {
      if (!this.meditating) this.toggleMeditate()
      return
    }
    if (action === 'combo' || action === 'dungeon-combo' || action === 'combo-trial') {
      this.enterDungeon('combo')
      return
    }
    if (action === 'dungeon-maze') {
      this.enterDungeon('maze')
      return
    }
    if (action === 'dungeon-beasts') {
      this.enterDungeon('beasts')
      return
    }
    if (action === 'chests') {
      this.spawnEventChests()
      return
    }
    if (action === 'double') {
      this.note(isDoubleExpHour() ? '雙倍收益進行中，斬妖經驗加倍' : '尚未到雙倍收益時段')
      return
    }
    if (action === 'worldboss') {
      this.spawnWorldBossEvent()
    }
  }

  claimSignIn(): void {
    ensureDaily(this.save)
    if (this.save.signInClaimedKey === this.save.dailyKey) {
      this.note('今日已簽到')
      return
    }
    const day = ((this.save.signInDay ?? 0) % 7) + 1
    const reward = SIGNIN_REWARDS[day - 1]!
    this.save.gold += reward.gold ?? 0
    this.save.stones += reward.stones ?? 0
    this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) + (reward.lucky ?? 0)
    this.save.washStones = (this.save.washStones ?? 0) + (reward.wash ?? 0)
    this.save.refineStones = (this.save.refineStones ?? 0) + (reward.refine ?? 0)
    this.save.upgradeStones = (this.save.upgradeStones ?? 0) + (reward.upgrade ?? 0)
    if (reward.gem) addGem(this.save, 'ruby', 1, 1)
    this.save.signInDay = day
    this.save.signInClaimedKey = this.save.dailyKey
    this.note(`簽到成功，第${day}日：${reward.text}`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  claimOnline(sec: number): void {
    ensureDaily(this.save)
    const mile = ONLINE_MILESTONES.find((m) => m.sec === sec)
    if (!mile) return
    if ((this.save.onlineSecondsToday ?? 0) < sec) {
      this.note('在線時長尚未達到')
      return
    }
    if ((this.save.onlineClaimed ?? []).includes(sec)) {
      this.note('此檔獎勵已領取')
      return
    }
    this.save.gold += mile.gold ?? 0
    this.save.qi += mile.qi ?? 0
    this.save.stones += mile.stones ?? 0
    this.save.luckyCrystals = (this.save.luckyCrystals ?? 0) + (mile.lucky ?? 0)
    this.save.washStones = (this.save.washStones ?? 0) + (mile.wash ?? 0)
    this.save.onlineClaimed = [...(this.save.onlineClaimed ?? []), sec]
    this.note(`領取在線獎勵：${mile.label}`)
    this.audio.success()
    this.persist()
    this.emitHud()
  }

  private updateCompanion(dt: number): void {
    const pet = petById(this.save, this.save.activePetId)
    if (!pet?.owned) return
    const side = this.faceRight ? -1 : 1
    const tx = this.px + side * (this.save.mounted ? 52 : 36)
    const ty = this.py + 16
    const dx = tx - this.petX
    const dy = ty - this.petY
    const distFollow = Math.hypot(dx, dy)
    const speed = distFollow > 90 ? 220 : 140
    if (distFollow > 2) {
      this.petX += (dx / distFollow) * Math.min(distFollow, speed * dt)
      this.petY += (dy / distFollow) * Math.min(distFollow, speed * dt)
    }
    if (Math.abs(dx) > 2) this.petFaceRight = dx > 0
    this.petDash = Math.max(0, this.petDash - dt)
    this.petAtkCd = Math.max(0, this.petAtkCd - dt)
    if (this.petAtkCd > 0 || this.dead) return
    const target = this.enemies.find((e) => e.alive && Math.hypot(e.x - this.px, e.y - this.py) < 210)
    if (!target) return
    this.petAtkCd = 1.55 - pet.rank * 0.12
    this.petDash = 0.28
    const ang = Math.atan2(target.y - this.petY, target.x - this.petX)
    this.projectiles.push({
      x: this.petX,
      y: this.petY - 10,
      vx: Math.cos(ang) * 380,
      vy: Math.sin(ang) * 380,
      life: 0.55,
      radius: 12,
      damage: this.stats.atk * (0.28 + pet.level * 0.012 + pet.rank * 0.04),
      color: PETS[pet.id].color,
      fromPlayer: true,
      pet: true,
    })
    pet.exp += 2
    if (pet.exp >= petExpNeed(pet.level) && pet.level < 40) {
      pet.exp -= petExpNeed(pet.level)
      pet.level += 1
      this.refreshStats()
    }
  }

  private updateTimedEvents(): void {
    if (isChestHour() && dailyCount(this.save, 'chests') < 5 && !this.eventChestsReady) this.spawnEventChests()
    if (isWorldBossHour() && dailyCount(this.save, 'worldboss') < 1 && !this.worldBossReady) this.spawnWorldBossEvent()
    if (!isChestHour()) this.eventChestsReady = false
    if (!isWorldBossHour()) this.worldBossReady = false
  }

  private spawnEventChests(): void {
    if (!isChestHour()) {
      this.note('尚未到天降寶箱時段')
      return
    }
    if (this.eventChestsReady) {
      this.note('寶箱已散落附近，請拾取')
      return
    }
    this.eventChestsReady = true
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5
      this.loot.push({
        id: this.nextId++,
        x: this.px + Math.cos(ang) * (70 + i * 8),
        y: this.py + Math.sin(ang) * (50 + i * 6),
        z: 18,
        vx: 0,
        vy: 0,
        vz: 0,
        settled: true,
        kind: i % 2 === 0 ? 'gold' : 'gem',
        amount: 18 + this.save.level * 2,
        rarity: 'blue',
        life: 90,
        label: '天降寶箱',
        gem: 'jade',
        gemLv: 1,
      })
    }
    this.note('天降寶箱已現世')
  }

  private spawnWorldBossEvent(): void {
    if (!isWorldBossHour()) {
      this.note('尚未到世界首領時段')
      return
    }
    if (this.save.level < 20) {
      this.note('需達 20 級方可挑戰世界首領')
      return
    }
    if (this.enemies.some((e) => e.alive && e.boss && e.name.includes('世界'))) {
      this.note('世界首領已現世')
      return
    }
    this.worldBossReady = true
    const layout = layoutOf(this.viewMapId())
    this.enemies.push({
      id: this.nextId++,
      name: `世界首領・${layout.boss.name}`,
      x: layout.boss.x,
      y: layout.boss.y,
      homeX: layout.boss.x,
      homeY: layout.boss.y,
      campId: 'worldboss',
      hp: 900 + this.save.level * 80,
      maxHp: 900 + this.save.level * 80,
      atk: 28 + this.save.level * 2,
      def: 12 + this.save.level,
      spd: 70,
      radius: 28,
      boss: true,
      elite: true,
      level: Math.max(20, this.save.level),
      color: '#8a2e16',
      accent: '#ffb347',
      attackCd: 0,
      skillCd: 2,
      hitFlash: 0,
      slow: 0,
      alive: true,
      facing: 0,
      faceRight: false,
      sprite: 'boss',
      aggro: false,
      ai: 'idle',
      patrolX: layout.boss.x,
      patrolY: layout.boss.y,
      idleTimer: 0,
      respawn: 0,
      tagged: false,
      noRespawn: true,
    })
    this.pathTo(layout.boss.x, layout.boss.y + 24)
    this.note('世界首領現世')
  }

  draw(): void {
    drawWorld(this)
  }
}

function pickDropSafe(boss = false): string {
  return pickDropSkill(boss, true) ?? 'earth-slash'
}

function layoutBossName(mapId: MapId): string {
  return MAPS[mapId].boss
}

function cursorCss(kind: CursorKind): string {
  if (kind === 'attack') return 'crosshair'
  if (kind === 'talk' || kind === 'loot' || kind === 'portal') return 'pointer'
  return 'default'
}

export function activeQuestTitle(save: PersistState): string {
  return activeQuestHud(save)?.title ?? ''
}
