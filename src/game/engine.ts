import { GameAudio } from './audio'
import {
  BAG_CAP,
  COMBO_TIERS,
  COMBO_WINDOW,
  MAP_ORDER,
  MAPS,
  MERIDIAN_NODES,
  MOUNT_BLESSING_MAX,
  MOUNTS,
  QINGGONG,
  REALM_NAMES,
  REALM_ORDER,
  SECTS,
  WORLD_H,
  WORLD_W,
} from './data'
import {
  clamp,
  comboTier,
  computeStats,
  dist,
  enhanceChance,
  enhanceCost,
  expNeed,
  meridianCost,
  mountChance,
  pick,
  rand,
  realmNeed,
  totalMeridian,
} from './formulas'
import { makeItem, rollRarity, sectWeaponName, strongerThanEquipped } from './loot'
import { writeSave } from './save'
import type {
  Afterimage,
  DerivedStats,
  Enemy,
  FloatText,
  HudSnapshot,
  Item,
  LootDrop,
  MapId,
  MeridianId,
  Particle,
  PersistState,
  Projectile,
  SlotId,
  Telegraph,
} from './types'

interface InputState {
  mx: number
  my: number
  attack: boolean
  skill: number
  qinggong: boolean
  potion: boolean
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

  px = WORLD_W / 2
  py = WORLD_H / 2
  facing = 0
  vx = 0
  vy = 0
  z = 0
  attackCd = 0
  comboStep = 0
  attackAnim = 0
  skillCd: [number, number, number] = [0, 0, 0]
  iframe = 0
  qgTime = 0
  qgDur = 0.34
  qgDx = 0
  qgDy = 0
  stamina = 100
  hitFlash = 0
  shake = 0
  moving = false

  combo = 0
  comboTimer = 0
  autoBattle = false
  meditating = false
  wave = 1
  spawnTimer = 0
  bossTimer = 28
  nextId = 1

  enemies: Enemy[] = []
  loot: LootDrop[] = []
  particles: Particle[] = []
  floats: FloatText[] = []
  projectiles: Projectile[] = []
  telegraphs: Telegraph[] = []
  afterimages: Afterimage[] = []

  input: InputState = { mx: 0, my: 0, attack: false, skill: -1, qinggong: false, potion: false }
  joyX = 0
  joyY = 0
  keys = new Set<string>()
  pointerTarget: { x: number; y: number } | null = null
  camX = 0
  camY = 0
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
    this.audio.setMuted(save.muted)
    this.stats = computeStats(save, 0)
    this.save.hp = clamp(this.save.hp, 1, this.stats.maxHp)
    this.save.mp = clamp(this.save.mp, 0, this.stats.maxMp)
    this.stamina = QINGGONG[this.save.qinggongTier]!.stamina
    this.spawnWave(true)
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
    this.persist()
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(2, window.devicePixelRatio || 1)
    this.viewW = Math.max(320, rect.width)
    this.viewH = Math.max(320, rect.height)
    this.canvas.width = Math.floor(this.viewW * this.dpr)
    this.canvas.height = Math.floor(this.viewH * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  setMove(mx: number, my: number): void {
    this.joyX = mx
    this.joyY = my
    if (Math.hypot(mx, my) > 0.15) {
      this.pointerTarget = null
      this.meditating = false
    }
  }

  pressAttack(): void {
    this.input.attack = true
    this.meditating = false
  }

  pressSkill(i: number): void {
    this.input.skill = i
    this.meditating = false
  }

  pressQinggong(): void {
    this.input.qinggong = true
    this.meditating = false
  }

  pressPotion(): void {
    this.input.potion = true
  }

  setPointerWorld(x: number, y: number): void {
    const loot = this.loot.find((d) => dist(d.x, d.y, x, y) < 36)
    if (loot) {
      this.pickup(loot)
      return
    }
    this.pointerTarget = { x, y }
    this.meditating = false
  }

  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return { x: sx + this.camX, y: sy + this.camY }
  }

  toggleAuto(): void {
    this.autoBattle = !this.autoBattle
    if (this.autoBattle) this.meditating = false
    this.note(this.autoBattle ? '掛機開啟：自動尋敵、施展武學、拾取戰利品' : '掛機關閉')
    this.audio.ui()
  }

  toggleMeditate(): void {
    if (this.autoBattle) {
      this.note('掛機中無法打坐')
      return
    }
    this.meditating = !this.meditating
    this.note(this.meditating ? '開始打坐，真氣緩緩凝聚' : '結束打坐')
    this.audio.ui()
  }

  toggleMute(): void {
    this.save.muted = !this.save.muted
    this.audio.setMuted(this.save.muted)
    this.persist()
  }

  toggleMount(): void {
    this.save.mounted = !this.save.mounted
    this.note(this.save.mounted ? `翻身上馬：${MOUNTS[this.save.mountTier]!.name}` : '下馬步行')
    this.refreshStats()
    this.audio.ui()
  }

  setAutoMount(v: boolean): void {
    this.save.autoMount = v
    this.persist()
  }

  switchMap(id: MapId): void {
    if (!this.save.unlockedMaps.includes(id)) {
      this.note('此地尚未解鎖')
      return
    }
    this.save.mapId = id
    this.px = WORLD_W / 2
    this.py = WORLD_H / 2
    this.enemies = []
    this.loot = []
    this.telegraphs = []
    this.projectiles = []
    this.wave = 1
    this.bossTimer = 40
    this.spawnWave(true)
    this.note(`抵達${MAPS[id].name}`)
    this.persist()
    this.audio.ui()
  }

  equipItem(id: string): void {
    const idx = this.save.inventory.findIndex((i) => i.id === id)
    if (idx < 0) return
    const item = this.save.inventory[idx]!
    const prev = this.save.equipment[item.slot]
    this.save.inventory.splice(idx, 1)
    this.save.equipment[item.slot] = item
    if (prev) this.save.inventory.push(prev)
    this.refreshStats()
    this.note(`裝備${item.name}`)
    this.persist()
    this.audio.ui()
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
    this.persist()
  }

  autoEquip(): void {
    const n = this.autoEquipSilent()
    this.note(n ? `一鍵裝備完成，更換${n}件` : '目前已是最佳裝備')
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

  salvageWeak(): void {
    const gained = this.salvageWeakSilent()
    this.note(gained.stones ? `分解完成，獲得強化石${gained.stones}、銅幣${gained.gold}` : '沒有可分解的裝備')
    this.persist()
    this.audio.ui()
  }

  private salvageWeakSilent(): { stones: number; gold: number } {
    const keep: Item[] = []
    let stones = 0
    let gold = 0
    for (const item of this.save.inventory) {
      if (!strongerThanEquipped(item, this.save) && item.rarity !== 'orange' && item.rarity !== 'red') {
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
    this.save.inventory.splice(idx, 1)
    const stones = 1 + Math.floor(item.level / 4) + item.enhance
    const gold = 8 + item.level * 3
    this.save.stones += stones
    this.save.gold += gold
    this.note(`分解${item.name}，強化石+${stones}`)
    this.persist()
  }

  enhanceSlot(slot: SlotId): void {
    const item = this.save.equipment[slot]
    if (!item) {
      this.note('此部位尚未裝備')
      return
    }
    if (item.enhance >= 15) {
      this.note('已達強化上限 +15')
      return
    }
    const cost = enhanceCost(item.enhance)
    if (this.save.stones < cost.stones || this.save.gold < cost.gold) {
      this.note('強化石或銅幣不足')
      this.audio.fail()
      return
    }
    this.save.stones -= cost.stones
    this.save.gold -= cost.gold
    if (Math.random() <= enhanceChance(item.enhance)) {
      item.enhance += 1
      this.note(`${item.name} 強化成功 +${item.enhance}`)
      this.audio.success()
    } else {
      this.note(`${item.name} 強化失敗，材料已耗`)
      this.audio.fail()
    }
    this.refreshStats()
    this.persist()
  }

  upgradeMeridian(id: MeridianId): void {
    const lv = this.save.meridians[id]
    if (lv >= MERIDIAN_NODES) {
      this.note('此脈已貫通')
      return
    }
    const cost = meridianCost(lv)
    if (this.save.qi < cost.qi || this.save.xiuwei < cost.xiuwei) {
      this.note('真氣或修為不足')
      this.audio.fail()
      return
    }
    this.save.qi -= cost.qi
    this.save.xiuwei -= cost.xiuwei
    this.save.meridians[id] += 1
    this.refreshStats()
    this.note(`${id === 'ren' ? '任脈' : id === 'du' ? '督脈' : id === 'chong' ? '衝脈' : '帶脈'}穴位貫通`)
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
    if (this.save.mountTier >= MOUNTS.length - 1) {
      this.note('坐騎已是九霄玄龍')
      return
    }
    if (this.save.pills < 1) {
      this.note('坐騎進階丹不足')
      this.audio.fail()
      return
    }
    this.save.pills -= 1
    const chance = mountChance(this.save.mountBlessing, this.save.mountTier)
    if (Math.random() <= chance) {
      this.save.mountTier += 1
      this.save.mountBlessing = 0
      this.save.mounted = true
      this.refreshStats()
      this.note(`坐騎進階成功：${MOUNTS[this.save.mountTier]!.name}`)
      this.audio.success()
    } else {
      this.save.mountBlessing = clamp(this.save.mountBlessing + 18, 0, MOUNT_BLESSING_MAX)
      this.note(`進階失敗，祝福值提升至${this.save.mountBlessing}`)
      this.audio.fail()
    }
    this.persist()
  }

  persist(): void {
    writeSave(this.save)
    this.savedAt = Date.now()
  }

  snapshot(): HudSnapshot {
    const sect = SECTS[this.save.sect]
    const qg = QINGGONG[this.save.qinggongTier]!
    const mount = MOUNTS[this.save.mountTier]!
    const tier = comboTier(this.combo)
    return {
      name: this.save.name,
      sectName: sect.name,
      sectColor: sect.color,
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
      power: this.stats.power,
      atk: this.stats.atk,
      def: this.stats.def,
      crit: this.stats.crit,
      realmName: REALM_NAMES[this.save.realm],
      mapId: this.save.mapId,
      mapName: MAPS[this.save.mapId].name,
      unlockedMaps: [...this.save.unlockedMaps],
      combo: this.combo,
      comboTimer: this.comboTimer,
      comboMax: COMBO_WINDOW,
      comboTier: tier,
      comboLabel: COMBO_TIERS[tier]!.label,
      autoBattle: this.autoBattle,
      meditating: this.meditating,
      muted: this.save.muted,
      mounted: this.save.mounted,
      autoMount: this.save.autoMount,
      mountName: mount.name,
      mountTier: this.save.mountTier,
      mountBlessing: this.save.mountBlessing,
      mountBlessingMax: MOUNT_BLESSING_MAX,
      qinggongName: qg.name,
      qinggongTier: this.save.qinggongTier,
      stamina: this.stamina,
      maxStamina: qg.stamina,
      skillCds: [...this.skillCd] as [number, number, number],
      skillMax: [sect.skills[0].cd, sect.skills[1].cd, sect.skills[2].cd],
      skillNames: [sect.skills[0].name, sect.skills[1].name, sect.skills[2].name],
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
      wave: this.wave,
      bossAlive: this.enemies.some((e) => e.alive && e.boss),
      toast: this.toastLife > 0 ? this.toast : '',
      dead: this.dead,
      savedAt: this.savedAt,
    }
  }

  private refreshStats(): void {
    const hpRatio = this.stats.maxHp ? this.save.hp / this.stats.maxHp : 1
    const mpRatio = this.stats.maxMp ? this.save.mp / this.stats.maxMp : 1
    this.stats = computeStats(this.save, this.combo)
    this.save.hp = clamp(Math.round(this.stats.maxHp * hpRatio), 1, this.stats.maxHp)
    this.save.mp = clamp(Math.round(this.stats.maxMp * mpRatio), 0, this.stats.maxMp)
  }

  private note(text: string): void {
    this.toast = text
    this.toastLife = 2.4
  }

  private emitHud(): void {
    this.onHud?.(this.snapshot())
  }

  private update(dt: number): void {
    this.save.playTime += dt
    this.toastLife = Math.max(0, this.toastLife - dt)
    this.saveTimer += dt
    if (this.saveTimer > 5) {
      this.saveTimer = 0
      this.persist()
    }

    if (this.dead) {
      this.reviveTimer -= dt
      if (this.reviveTimer <= 0) this.revive()
      this.updateFx(dt)
      this.accHud += dt
      if (this.accHud > 0.1) {
        this.accHud = 0
        this.emitHud()
      }
      return
    }

    this.readKeys()
    this.refreshStatsSoft()
    this.updatePlayer(dt)
    this.updateAuto(dt)
    this.updateEnemies(dt)
    this.updateProjectiles(dt)
    this.updateTelegraphs(dt)
    this.updateLoot(dt)
    this.updateFx(dt)
    this.updateSpawn(dt)
    this.updateCombo(dt)
    this.updateMeditate(dt)
    this.unlockMaps()

    this.input.attack = false
    this.input.skill = -1
    this.input.qinggong = false
    this.input.potion = false

    this.accHud += dt
    if (this.accHud > 0.08) {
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
      this.meditating = false
    }
  }

  private updatePlayer(dt: number): void {
    const qg = QINGGONG[this.save.qinggongTier]!
    this.stamina = clamp(this.stamina + dt * 18, 0, qg.stamina)
    this.iframe = Math.max(0, this.iframe - dt)
    this.attackCd = Math.max(0, this.attackCd - dt)
    this.attackAnim = Math.max(0, this.attackAnim - dt)
    this.hitFlash = Math.max(0, this.hitFlash - dt)
    this.shake = Math.max(0, this.shake - dt * 8)
    this.skillCd = this.skillCd.map((c) => Math.max(0, c - dt)) as [number, number, number]
    this.save.mp = clamp(this.save.mp + dt * 4.5, 0, this.stats.maxMp)
    if (this.save.hp < this.stats.maxHp) this.save.hp = clamp(this.save.hp + dt * 1.6, 0, this.stats.maxHp)

    if (this.input.potion) this.usePotion()

    if (this.qgTime > 0) {
      this.qgTime -= dt
      const t = 1 - this.qgTime / this.qgDur
      this.z = Math.sin(t * Math.PI) * qg.jump
      this.px += this.qgDx * dt
      this.py += this.qgDy * dt
      this.afterimages.push({
        x: this.px,
        y: this.py,
        z: this.z,
        facing: this.facing,
        life: 0.28,
        color: SECTS[this.save.sect].color,
      })
      this.clampPlayer()
      if (this.qgTime <= 0) this.z = 0
      this.updateCamera()
      return
    }

    this.z = 0
    if (this.input.qinggong) this.tryQinggong()
    if (this.input.attack) this.tryAttack()
    if (this.input.skill >= 0) this.trySkill(this.input.skill)

    let mx = this.input.mx
    let my = this.input.my
    if (this.pointerTarget && Math.hypot(mx, my) < 0.1) {
      const dx = this.pointerTarget.x - this.px
      const dy = this.pointerTarget.y - this.py
      const d = Math.hypot(dx, dy)
      if (d < 8) this.pointerTarget = null
      else {
        mx = dx / d
        my = dy / d
      }
    }

    this.moving = Math.hypot(mx, my) > 0.08 && !this.meditating
    if (this.save.autoMount && this.moving && !this.save.mounted) {
      this.save.mounted = true
      this.refreshStatsSoft()
    }
    if (this.moving) {
      this.facing = Math.atan2(my, mx)
      const spd = this.stats.spd * (this.save.mounted ? 1 : 0.92)
      this.px += mx * spd * dt
      this.py += my * spd * dt
    }
    this.clampPlayer()
    this.updateCamera()
  }

  private tryQinggong(dirX?: number, dirY?: number): void {
    const qg = QINGGONG[this.save.qinggongTier]!
    const cost = 34 - this.save.qinggongTier * 3
    if (this.stamina < cost || this.qgTime > 0) return
    let dx = dirX ?? this.input.mx
    let dy = dirY ?? this.input.my
    if (Math.hypot(dx, dy) < 0.1) {
      dx = Math.cos(this.facing)
      dy = Math.sin(this.facing)
    }
    const len = Math.hypot(dx, dy) || 1
    dx /= len
    dy /= len
    this.stamina -= cost
    this.qgDur = 0.28 + this.save.qinggongTier * 0.03
    this.qgTime = this.qgDur
    this.qgDx = (dx * qg.dist) / this.qgDur
    this.qgDy = (dy * qg.dist) / this.qgDur
    this.iframe = qg.iframe
    this.facing = Math.atan2(dy, dx)
    this.note(`施展輕功：${qg.name}`)
    this.audio.qinggong()
    this.burst(this.px, this.py, SECTS[this.save.sect].accent, 10)
  }

  private tryAttack(): void {
    if (this.attackCd > 0) return
    const sect = SECTS[this.save.sect]
    this.comboStep = (this.comboStep + 1) % 3
    this.attackCd = this.comboStep === 2 ? 0.42 : 0.28
    this.attackAnim = 0.22
    const reach = 62 + this.comboStep * 8
    const mul = 1 + this.comboStep * 0.18
    this.audio.slash()
    this.slashFx(reach, sect.color)
    for (const e of this.enemies) {
      if (!e.alive) continue
      if (dist(e.x, e.y, this.px, this.py) <= reach + e.radius) {
        const ang = Math.atan2(e.y - this.py, e.x - this.px)
        let diff = Math.abs(ang - this.facing)
        if (diff > Math.PI) diff = Math.PI * 2 - diff
        if (diff < 1.25 || dist(e.x, e.y, this.px, this.py) < 36) this.hurtEnemy(e, mul, false)
      }
    }
  }

  private trySkill(index: number): void {
    const skill = SECTS[this.save.sect].skills[index]
    if (!skill) return
    if (this.skillCd[index]! > 0) return
    if (this.save.mp < skill.mp) {
      this.note('內力不足')
      return
    }
    this.save.mp -= skill.mp
    this.skillCd[index] = skill.cd
    this.audio.skill()
    this.attackAnim = 0.28
    const dmgMul = skill.mul

    if (skill.shape === 'dash') {
      this.tryQinggong(Math.cos(this.facing), Math.sin(this.facing))
      this.hitArc(skill.radius, dmgMul, 1.4)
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
        slow: this.save.sect === 'hanshuang' ? 1.4 : 0,
      })
      this.burst(this.px, this.py, skill.color, 12)
    } else if (skill.shape === 'blink') {
      const target = this.nearestEnemy(skill.radius + 40)
      if (target) {
        this.px = target.x - Math.cos(this.facing) * 28
        this.py = target.y - Math.sin(this.facing) * 28
        this.iframe = 0.25
        this.hurtEnemy(target, dmgMul, true)
      }
      this.hitArc(90, dmgMul * 0.7, Math.PI)
      this.burst(this.px, this.py, skill.color, 16)
    } else if (skill.shape === 'cone') {
      this.hitArc(skill.radius, dmgMul, 0.9)
      this.burst(this.px + Math.cos(this.facing) * 50, this.py + Math.sin(this.facing) * 50, skill.color, 18)
    } else if (skill.shape === 'nova' || skill.shape === 'rain') {
      this.hitArc(skill.radius, dmgMul, Math.PI)
      this.ring(this.px, this.py, skill.radius, skill.color)
      if (this.save.sect === 'hanshuang') {
        for (const e of this.enemies) {
          if (e.alive && dist(e.x, e.y, this.px, this.py) < skill.radius + e.radius) e.slow = 1.8
        }
      }
    }
    this.shake = Math.max(this.shake, 4)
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

  private hurtEnemy(e: Enemy, mul: number, forceCrit: boolean): void {
    const crit = forceCrit || Math.random() < this.stats.crit
    let dmg = Math.max(1, this.stats.atk * mul * rand(0.9, 1.12) - e.def * 0.45)
    if (crit) dmg *= 1.85
    e.hp -= dmg
    e.hitFlash = 0.12
    const ang = Math.atan2(e.y - this.py, e.x - this.px)
    e.x += Math.cos(ang) * (e.boss ? 4 : 10)
    e.y += Math.sin(ang) * (e.boss ? 4 : 10)
    this.floats.push({
      x: e.x,
      y: e.y - 24,
      vy: -36,
      life: 0.7,
      text: `${crit ? '會心 ' : ''}${Math.floor(dmg)}`,
      color: crit ? '#ffd36a' : '#fff4d8',
      size: crit ? 20 : 15,
    })
    this.burst(e.x, e.y, crit ? '#ffd36a' : '#f2e2c4', crit ? 10 : 5)
    if (crit) this.audio.crit()
    else this.audio.hit()
    if (e.hp <= 0) this.killEnemy(e)
  }

  private killEnemy(e: Enemy): void {
    e.alive = false
    e.hp = 0
    this.save.kills += 1
    this.combo += 1
    this.comboTimer = COMBO_WINDOW
    const prevTier = comboTier(this.combo - 1)
    const nowTier = comboTier(this.combo)
    if (nowTier > prevTier) {
      this.note(`${COMBO_TIERS[nowTier]!.label}！攻擊、會心、經驗提升`)
      this.audio.combo()
      this.shake = 7
    }
    const exp = Math.floor((e.boss ? 48 : 10) * (1 + this.save.level * 0.08) * (1 + this.stats.comboExp))
    this.gainExp(exp)
    this.save.gold += e.boss ? 40 + this.save.level * 4 : 3 + Math.floor(this.save.level * 0.6)
    this.save.qi += e.boss ? 10 : 1 + (Math.random() < 0.35 ? 1 : 0)
    this.save.xiuwei += e.boss ? 6 : Math.random() < 0.25 ? 1 : 0
    this.dropLoot(e)
    this.burst(e.x, e.y, e.accent, e.boss ? 28 : 10)
    if (e.boss) {
      this.save.bosses += 1
      this.note(`${e.name} 伏誅！寶光沖天`)
      this.audio.loot()
      this.bossTimer = 70
    }
  }

  private dropLoot(e: Enemy): void {
    const n = e.boss ? 7 : Math.random() < 0.55 ? 1 : 0
    for (let i = 0; i < n; i++) {
      const rarity = rollRarity(e.boss, this.combo / 800)
      const item = makeItem(this.save.level + (e.boss ? 2 : 0), rarity, sectWeaponName(this.save))
      this.loot.push({
        id: this.nextId++,
        x: e.x + rand(-28, 28),
        y: e.y + rand(-20, 20),
        kind: 'item',
        item,
        amount: 1,
        rarity,
        life: 28,
      })
    }
    if (e.boss || Math.random() < 0.2) {
      this.loot.push({
        id: this.nextId++,
        x: e.x + rand(-16, 16),
        y: e.y + rand(-12, 12),
        kind: 'stone',
        amount: e.boss ? 3 : 1,
        rarity: 'blue',
        life: 24,
      })
    }
    if (e.boss || Math.random() < 0.08) {
      this.loot.push({
        id: this.nextId++,
        x: e.x + rand(-18, 18),
        y: e.y + rand(-12, 12),
        kind: 'pill',
        amount: 1,
        rarity: 'orange',
        life: 26,
      })
    }
    if (Math.random() < 0.18) {
      this.loot.push({
        id: this.nextId++,
        x: e.x,
        y: e.y,
        kind: 'potion',
        amount: 1,
        rarity: 'green',
        life: 20,
      })
    }
  }

  private pickup(drop: LootDrop): void {
    if (drop.life <= 0) return
    drop.life = 0
    if (drop.kind === 'item' && drop.item) {
      if (this.save.inventory.length >= BAG_CAP && this.autoBattle) {
        this.autoEquipSilent()
        this.salvageWeakSilent()
      }
      if (this.save.inventory.length >= BAG_CAP) {
        drop.life = 18
        this.note('背包已滿，請先分解裝備')
        return
      }
      this.save.inventory.push(drop.item)
      this.note(`拾取 ${drop.item.name}`)
    } else if (drop.kind === 'stone') {
      this.save.stones += drop.amount
      this.note(`拾取強化石 ×${drop.amount}`)
    } else if (drop.kind === 'pill') {
      this.save.pills += drop.amount
      this.note('拾取坐騎進階丹')
    } else if (drop.kind === 'potion') {
      this.save.potions += drop.amount
      this.note('拾取金創藥')
    } else if (drop.kind === 'gold') {
      this.save.gold += drop.amount
    } else if (drop.kind === 'qi') {
      this.save.qi += drop.amount
    }
    this.audio.pickup()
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
      this.audio.levelup()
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
    this.floats.push({
      x: this.px,
      y: this.py - 30,
      vy: -24,
      life: 0.7,
      text: '回春',
      color: '#8dffb0',
      size: 16,
    })
    this.audio.success()
  }

  private updateAuto(dt: number): void {
    if (!this.autoBattle || this.dead) return
    const danger = this.telegraphs.find((t) => dist(t.x, t.y, this.px, this.py) < t.radius + 10)
    if (danger) {
      const dx = this.px - danger.x
      const dy = this.py - danger.y
      this.tryQinggong(dx, dy)
    } else if (this.save.hp < this.stats.maxHp * 0.32) {
      if (this.save.potions > 0) this.usePotion()
      const threat = this.nearestEnemy(90)
      if (threat) this.tryQinggong(this.px - threat.x, this.py - threat.y)
    }

    const loot = this.nearestLoot(220)
    const enemy = this.nearestEnemy(520)
    if (loot && (!enemy || dist(loot.x, loot.y, this.px, this.py) < 90 || this.enemies.filter((e) => e.alive).length < 2)) {
      this.pointerTarget = { x: loot.x, y: loot.y }
      if (dist(loot.x, loot.y, this.px, this.py) < 34) this.pickup(loot)
    } else if (enemy) {
      const d = dist(enemy.x, enemy.y, this.px, this.py)
      this.facing = Math.atan2(enemy.y - this.py, enemy.x - this.px)
      if (d > 54) this.pointerTarget = { x: enemy.x, y: enemy.y }
      else {
        this.pointerTarget = null
        this.tryAttack()
      }
      for (let i = 2; i >= 0; i--) {
        if (this.skillCd[i] === 0 && this.save.mp >= SECTS[this.save.sect].skills[i]!.mp && d < 200) {
          this.trySkill(i)
          break
        }
      }
    } else {
      const wander = this.loot[0]
      if (wander) this.pointerTarget = { x: wander.x, y: wander.y }
    }
    void dt
  }

  private updateEnemies(dt: number): void {
    for (const e of this.enemies) {
      if (!e.alive) continue
      e.hitFlash = Math.max(0, e.hitFlash - dt)
      e.slow = Math.max(0, e.slow - dt)
      e.attackCd = Math.max(0, e.attackCd - dt)
      e.skillCd = Math.max(0, e.skillCd - dt)
      const d = dist(e.x, e.y, this.px, this.py)
      const spd = e.spd * (e.slow > 0 ? 0.45 : 1)
      if (d > e.radius + 28) {
        e.x += ((this.px - e.x) / d) * spd * dt
        e.y += ((this.py - e.y) / d) * spd * dt
      } else if (e.attackCd <= 0) {
        e.attackCd = e.boss ? 1.15 : 1.35
        this.hurtPlayer(e.atk, e.x, e.y)
      }
      if (e.boss && e.skillCd <= 0) {
        e.skillCd = 4.6
        this.telegraphs.push({
          x: this.px + rand(-30, 30),
          y: this.py + rand(-30, 30),
          radius: 78,
          life: 1.25,
          max: 1.25,
          damage: e.atk * 1.8,
        })
        this.note(`${e.name} 蓄力範圍殺招！`)
      }
      e.x = clamp(e.x, 30, WORLD_W - 30)
      e.y = clamp(e.y, 30, WORLD_H - 30)
    }
    this.enemies = this.enemies.filter((e) => e.alive)
  }

  private hurtPlayer(raw: number, sx: number, sy: number): void {
    if (this.iframe > 0 || this.dead) return
    const dmg = Math.max(1, raw - this.stats.def * 0.5)
    this.save.hp -= dmg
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
    const ang = Math.atan2(this.py - sy, this.px - sx)
    this.px += Math.cos(ang) * 8
    this.py += Math.sin(ang) * 8
    this.audio.hit()
    if (this.save.hp <= 0) this.die()
  }

  private die(): void {
    this.dead = true
    this.save.hp = 0
    this.combo = 0
    this.comboTimer = 0
    this.autoBattle = false
    this.reviveTimer = 3.2
    this.save.gold = Math.max(0, this.save.gold - 12)
    this.note('力竭倒地，即將於營地醒來')
    this.persist()
  }

  private revive(): void {
    this.dead = false
    this.px = WORLD_W / 2
    this.py = WORLD_H / 2
    this.refreshStats()
    this.save.hp = this.stats.maxHp
    this.save.mp = this.stats.maxMp
    this.iframe = 1.5
    this.note('於營地調息完畢，再入江湖')
  }

  private updateProjectiles(dt: number): void {
    for (const p of this.projectiles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.life -= dt
      if (!p.fromPlayer) continue
      for (const e of this.enemies) {
        if (!e.alive) continue
        if (dist(p.x, p.y, e.x, e.y) < p.radius + e.radius) {
          const mul = p.damage / Math.max(1, this.stats.atk)
          this.hurtEnemy(e, mul, false)
          if (p.slow) e.slow = p.slow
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
        if (dist(t.x, t.y, this.px, this.py) < t.radius && this.iframe <= 0) {
          this.hurtPlayer(t.damage, t.x, t.y)
        }
        this.shake = 6
      }
    }
    this.telegraphs = this.telegraphs.filter((t) => t.life > 0)
  }

  private updateLoot(dt: number): void {
    for (const d of this.loot) {
      d.life -= dt
      if (dist(d.x, d.y, this.px, this.py) < 28) this.pickup(d)
    }
    this.loot = this.loot.filter((d) => d.life > 0)
  }

  private updateFx(dt: number): void {
    for (const p of this.particles) {
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.z += p.vz * dt
      p.vz -= 40 * dt
    }
    this.particles = this.particles.filter((p) => p.life > 0).slice(-220)
    for (const f of this.floats) {
      f.life -= dt
      f.y += f.vy * dt
    }
    this.floats = this.floats.filter((f) => f.life > 0)
    for (const a of this.afterimages) a.life -= dt
    this.afterimages = this.afterimages.filter((a) => a.life > 0).slice(-18)
  }

  private updateSpawn(dt: number): void {
    this.spawnTimer -= dt
    this.bossTimer -= dt
    const alive = this.enemies.filter((e) => e.alive).length
    if (alive < 7 && this.spawnTimer <= 0) {
      this.spawnEnemy(false)
      this.spawnTimer = 0.55
    }
    if (alive === 0) {
      this.wave += 1
      this.spawnWave(false)
    }
    if (this.bossTimer <= 0 && !this.enemies.some((e) => e.boss && e.alive)) {
      this.spawnEnemy(true)
      this.bossTimer = 80
      this.audio.boss()
      this.note(`${MAPS[this.save.mapId].boss} 現身！`)
    }
  }

  private spawnWave(initial: boolean): void {
    const n = initial ? 8 : 6 + Math.min(6, this.wave)
    for (let i = 0; i < n; i++) this.spawnEnemy(false)
  }

  private spawnEnemy(boss: boolean): void {
    const map = MAPS[this.save.mapId]
    const ang = rand(0, Math.PI * 2)
    const rad = boss ? 280 : rand(180, 420)
    const x = clamp(this.px + Math.cos(ang) * rad, 40, WORLD_W - 40)
    const y = clamp(this.py + Math.sin(ang) * rad, 40, WORLD_H - 40)
    const lv = this.save.level + MAP_ORDER.indexOf(this.save.mapId) * 2
    const hp = (boss ? 220 : 36) + lv * (boss ? 38 : 10)
    this.enemies.push({
      id: this.nextId++,
      name: boss ? map.boss : pick(map.enemies),
      x,
      y,
      hp,
      maxHp: hp,
      atk: (boss ? 16 : 7) + lv * (boss ? 1.6 : 0.9),
      def: (boss ? 6 : 2) + lv * 0.4,
      spd: boss ? 70 : rand(62, 92),
      radius: boss ? 28 : 16,
      boss,
      color: boss ? '#c4452d' : map.id === 'frost' ? '#8eb8cc' : map.id === 'desert' ? '#c4924a' : map.id === 'altar' ? '#8a4a78' : '#4f8a5a',
      accent: boss ? '#ffd27a' : '#f0e2c4',
      attackCd: 0.8,
      skillCd: 3.2,
      hitFlash: 0,
      slow: 0,
      alive: true,
    })
  }

  private updateCombo(dt: number): void {
    if (this.combo <= 0) return
    this.comboTimer -= dt
    if (this.comboTimer <= 0) {
      this.combo = 0
      this.comboTimer = 0
    }
  }

  private updateMeditate(dt: number): void {
    if (!this.meditating) return
    this.save.qi += dt * 1.8
    this.save.xiuwei += dt * 0.25
    this.save.mp = clamp(this.save.mp + dt * 8, 0, this.stats.maxMp)
  }

  private unlockMaps(): void {
    for (const id of MAP_ORDER) {
      if (this.save.level >= MAPS[id].unlockLevel && !this.save.unlockedMaps.includes(id)) {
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
    this.px = clamp(this.px, 24, WORLD_W - 24)
    this.py = clamp(this.py, 24, WORLD_H - 24)
  }

  private updateCamera(): void {
    this.camX = clamp(this.px - this.viewW / 2, 0, Math.max(0, WORLD_W - this.viewW))
    this.camY = clamp(this.py - this.viewH / 2, 0, Math.max(0, WORLD_H - this.viewH))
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

  draw(): void {
    drawWorld(this)
  }
}

export function drawWorld(g: GameEngine): void {
  const ctx = g.ctx
  const map = MAPS[g.save.mapId]
  ctx.save()
  const shakeX = g.shake ? rand(-g.shake, g.shake) : 0
  const shakeY = g.shake ? rand(-g.shake, g.shake) : 0
  ctx.translate(-g.camX + shakeX, -g.camY + shakeY)

  const grd = ctx.createLinearGradient(0, 0, 0, WORLD_H)
  grd.addColorStop(0, map.ground[0])
  grd.addColorStop(1, map.ground[1])
  ctx.fillStyle = grd
  ctx.fillRect(g.camX - 20, g.camY - 20, g.viewW + 40, g.viewH + 40)

  drawGroundPattern(g)
  drawDecor(g)

  for (const t of g.telegraphs) {
    const p = 1 - t.life / t.max
    ctx.beginPath()
    ctx.fillStyle = `rgba(220, 40, 40, ${0.18 + p * 0.28})`
    ctx.strokeStyle = `rgba(255, 90, 70, ${0.55 + p * 0.4})`
    ctx.lineWidth = 3
    ctx.ellipse(t.x, t.y, t.radius, t.radius * 0.72, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.beginPath()
    ctx.strokeStyle = 'rgba(255, 220, 160, 0.85)'
    ctx.ellipse(t.x, t.y, t.radius * p, t.radius * 0.72 * p, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  for (const d of g.loot) drawLoot(ctx, d)

  type DrawItem = { y: number; draw: () => void }
  const list: DrawItem[] = []
  for (const e of g.enemies) {
    if (!e.alive) continue
    list.push({ y: e.y, draw: () => drawEnemy(ctx, e) })
  }
  for (const a of g.afterimages) {
    list.push({
      y: a.y - 0.1,
      draw: () => {
        ctx.globalAlpha = a.life * 2
        drawHero(ctx, a.x, a.y, a.z, a.facing, g, true)
        ctx.globalAlpha = 1
      },
    })
  }
  list.push({ y: g.py, draw: () => drawHero(ctx, g.px, g.py, g.z, g.facing, g, false) })
  list.sort((a, b) => a.y - b.y)
  for (const it of list) it.draw()

  for (const p of g.projectiles) {
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y - 10, p.radius * 0.45, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.moveTo(p.x, p.y - 10)
    ctx.lineTo(p.x - p.vx * 0.04, p.y - 10 - p.vy * 0.04)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  for (const p of g.particles) {
    ctx.globalAlpha = clamp(p.life / p.max, 0, 1)
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y - p.z, p.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  for (const f of g.floats) {
    ctx.globalAlpha = clamp(f.life * 1.6, 0, 1)
    ctx.fillStyle = f.color
    ctx.font = `700 ${f.size}px "Noto Sans TC", sans-serif`
    ctx.textAlign = 'center'
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'
    ctx.lineWidth = 3
    ctx.strokeText(f.text, f.x, f.y)
    ctx.fillText(f.text, f.x, f.y)
  }
  ctx.globalAlpha = 1

  ctx.restore()

  const fog = ctx.createRadialGradient(
    g.viewW / 2,
    g.viewH / 2,
    g.viewH * 0.2,
    g.viewW / 2,
    g.viewH / 2,
    g.viewH * 0.75,
  )
  fog.addColorStop(0, 'rgba(0,0,0,0)')
  fog.addColorStop(1, 'rgba(0,0,0,0.38)')
  ctx.fillStyle = fog
  ctx.fillRect(0, 0, g.viewW, g.viewH)
  ctx.fillStyle = map.fog
  ctx.fillRect(0, 0, g.viewW, g.viewH)

  if (g.hitFlash > 0) {
    ctx.fillStyle = `rgba(180, 20, 20, ${g.hitFlash * 1.4})`
    ctx.fillRect(0, 0, g.viewW, g.viewH)
  }
  if (g.dead) {
    ctx.fillStyle = 'rgba(8, 4, 4, 0.55)'
    ctx.fillRect(0, 0, g.viewW, g.viewH)
    ctx.fillStyle = '#f3e2b8'
    ctx.font = '700 28px "Noto Serif TC", serif'
    ctx.textAlign = 'center'
    ctx.fillText('力竭倒地', g.viewW / 2, g.viewH / 2)
  }
}

function drawGroundPattern(g: GameEngine): void {
  const ctx = g.ctx
  ctx.save()
  ctx.strokeStyle = 'rgba(255,255,255,0.045)'
  ctx.lineWidth = 1
  const step = 64
  const x0 = Math.floor(g.camX / step) * step
  const y0 = Math.floor(g.camY / step) * step
  for (let x = x0; x < g.camX + g.viewW + step; x += step) {
    ctx.beginPath()
    ctx.moveTo(x, g.camY)
    ctx.lineTo(x + 28, g.camY + g.viewH)
    ctx.stroke()
  }
  for (let y = y0; y < g.camY + g.viewH + step; y += step) {
    ctx.beginPath()
    ctx.moveTo(g.camX, y)
    ctx.lineTo(g.camX + g.viewW, y + 18)
    ctx.stroke()
  }
  ctx.restore()
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453
  return x - Math.floor(x)
}

function drawDecor(g: GameEngine): void {
  const ctx = g.ctx
  const map = g.save.mapId
  const x0 = Math.floor(g.camX / 90) - 1
  const y0 = Math.floor(g.camY / 90) - 1
  const x1 = Math.ceil((g.camX + g.viewW) / 90) + 1
  const y1 = Math.ceil((g.camY + g.viewH) / 90) + 1
  for (let iy = y0; iy <= y1; iy++) {
    for (let ix = x0; ix <= x1; ix++) {
      const h = hash(ix * 19.1 + iy * 7.7 + map.length * 13)
      if (h < 0.55) continue
      const x = ix * 90 + h * 40
      const y = iy * 90 + hash(ix + iy * 3) * 40
      if (map === 'bamboo') {
        ctx.fillStyle = '#1f5a38'
        ctx.fillRect(x, y - 46, 5, 50)
        ctx.fillStyle = '#2f8a52'
        ctx.beginPath()
        ctx.ellipse(x + 8, y - 40, 12, 5, -0.6, 0, Math.PI * 2)
        ctx.fill()
      } else if (map === 'desert') {
        ctx.fillStyle = 'rgba(90, 55, 20, 0.28)'
        ctx.beginPath()
        ctx.ellipse(x, y, 28, 10, 0, 0, Math.PI * 2)
        ctx.fill()
        if (h > 0.82) {
          ctx.fillStyle = '#6b4a28'
          ctx.fillRect(x, y - 18, 4, 18)
        }
      } else if (map === 'frost') {
        ctx.fillStyle = 'rgba(220, 240, 255, 0.55)'
        ctx.beginPath()
        ctx.moveTo(x, y - 22)
        ctx.lineTo(x + 10, y)
        ctx.lineTo(x - 10, y)
        ctx.fill()
      } else {
        ctx.fillStyle = '#4a3048'
        ctx.fillRect(x - 6, y - 28, 12, 28)
        ctx.fillStyle = '#c45a4a'
        ctx.beginPath()
        ctx.arc(x, y - 32, 4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
}

function drawLoot(ctx: CanvasRenderingContext2D, d: LootDrop): void {
  const colors: Record<string, string> = {
    white: '#d9d3c5',
    green: '#6dcc7a',
    blue: '#5aa7ff',
    purple: '#c084fc',
    orange: '#ffb347',
    red: '#ff5d5d',
  }
  const c = colors[d.rarity] ?? '#fff'
  const beam = ctx.createLinearGradient(d.x, d.y - 70, d.x, d.y)
  beam.addColorStop(0, 'rgba(255,255,255,0)')
  beam.addColorStop(1, c)
  ctx.globalAlpha = 0.55
  ctx.fillStyle = beam
  ctx.fillRect(d.x - 4, d.y - 70, 8, 70)
  ctx.globalAlpha = 1
  ctx.fillStyle = c
  ctx.beginPath()
  ctx.ellipse(d.x, d.y, 8, 5, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff8e8'
  ctx.font = '600 11px "Noto Sans TC", sans-serif'
  ctx.textAlign = 'center'
  const label =
    d.kind === 'item' && d.item
      ? d.item.name
      : d.kind === 'stone'
        ? '強化石'
        : d.kind === 'pill'
          ? '進階丹'
          : d.kind === 'potion'
            ? '金創藥'
            : '戰利品'
  ctx.fillText(label, d.x, d.y - 14)
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy): void {
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.beginPath()
  ctx.ellipse(e.x, e.y + 6, e.radius * 0.9, e.radius * 0.38, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = e.hitFlash > 0 ? '#fff' : e.color
  ctx.beginPath()
  ctx.moveTo(e.x - e.radius * 0.7, e.y + 2)
  ctx.quadraticCurveTo(e.x - e.radius * 0.85, e.y - e.radius * 0.9, e.x, e.y - e.radius * 1.15)
  ctx.quadraticCurveTo(e.x + e.radius * 0.85, e.y - e.radius * 0.9, e.x + e.radius * 0.7, e.y + 2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = e.accent
  ctx.beginPath()
  ctx.arc(e.x, e.y - e.radius * 1.35, e.radius * 0.36, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a1a12'
  ctx.fillRect(e.x - 3, e.y - e.radius * 1.7, 6, 5)
  ctx.strokeStyle = e.boss ? '#ffd27a' : '#3a2a1c'
  ctx.lineWidth = e.boss ? 3 : 2
  ctx.beginPath()
  ctx.moveTo(e.x + e.radius * 0.35, e.y - e.radius * 0.4)
  ctx.lineTo(e.x + e.radius * 1.05, e.y - e.radius * 1.15)
  ctx.stroke()
  if (e.boss) {
    ctx.strokeStyle = '#ffd27a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(e.x, e.y - e.radius * 1.35, e.radius * 0.52, 0, Math.PI * 2)
    ctx.stroke()
  }
  const w = e.boss ? 54 : 32
  ctx.fillStyle = 'rgba(0,0,0,0.5)'
  ctx.fillRect(e.x - w / 2, e.y - e.radius * 2.1, w, 4)
  ctx.fillStyle = e.boss ? '#ffb347' : '#e85d4c'
  ctx.fillRect(e.x - w / 2, e.y - e.radius * 2.1, w * clamp(e.hp / e.maxHp, 0, 1), 4)
  ctx.fillStyle = '#f6ead0'
  ctx.font = `${e.boss ? 13 : 11}px "Noto Sans TC", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(e.name, e.x, e.y - e.radius * 2.1 - 4)
}

function drawHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  z: number,
  facing: number,
  g: GameEngine,
  ghost: boolean,
): void {
  const sect = SECTS[g.save.sect]
  const mount = MOUNTS[g.save.mountTier]!
  ctx.fillStyle = 'rgba(0,0,0,0.3)'
  ctx.beginPath()
  ctx.ellipse(x, y + 8, 16, 7, 0, 0, Math.PI * 2)
  ctx.fill()

  const yy = y - z
  const ride = g.save.mounted && !ghost ? 12 : 0
  if (g.save.mounted && !ghost) {
    ctx.fillStyle = mount.color
    ctx.beginPath()
    ctx.ellipse(x, yy + 8, 24, 11, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x + Math.cos(facing) * 18, yy + 2, 9, 7, facing, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = mount.mane
    ctx.beginPath()
    ctx.moveTo(x - 6, yy + 2)
    ctx.quadraticCurveTo(x - 2, yy - 10, x + 10, yy - 4)
    ctx.quadraticCurveTo(x + 2, yy + 2, x - 6, yy + 2)
    ctx.fill()
    ctx.fillStyle = '#2a1a12'
    ctx.fillRect(x - 14, yy + 12, 4, 9)
    ctx.fillRect(x + 8, yy + 12, 4, 9)
    if (g.save.mountTier >= 3) {
      ctx.fillStyle = mount.mane
      ctx.beginPath()
      ctx.moveTo(x - 18, yy + 4)
      ctx.lineTo(x - 30, yy - 6)
      ctx.lineTo(x - 16, yy + 8)
      ctx.fill()
    }
  }

  ctx.fillStyle = g.hitFlash > 0 && !ghost ? '#fff' : sect.robe
  ctx.beginPath()
  ctx.moveTo(x - 12, yy + 4 - ride)
  ctx.lineTo(x - 9, yy - 16 - ride)
  ctx.lineTo(x + 9, yy - 16 - ride)
  ctx.lineTo(x + 12, yy + 4 - ride)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = sect.color
  ctx.fillRect(x - 10, yy - 8 - ride, 20, 3)
  ctx.fillStyle = sect.accent
  ctx.beginPath()
  ctx.arc(x, yy - 26 - ride, 7, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#1a120c'
  ctx.beginPath()
  ctx.arc(x, yy - 30 - ride, 6, Math.PI, 0)
  ctx.fill()

  const swing = g.attackAnim > 0 ? 0.9 : 0.15
  const wx = x + Math.cos(facing + swing) * 18
  const wy = yy - 10 - ride + Math.sin(facing + swing) * 12
  ctx.strokeStyle = sect.color
  ctx.fillStyle = sect.color
  ctx.lineWidth = g.save.sect === 'xuanyang' ? 5 : g.save.sect === 'cangming' ? 2 : 3
  ctx.beginPath()
  ctx.moveTo(x + Math.cos(facing) * 6, yy - 8 - ride)
  ctx.lineTo(wx, wy)
  ctx.stroke()
  if (g.save.sect === 'cangming') {
    ctx.beginPath()
    ctx.moveTo(x - Math.cos(facing) * 4, yy - 6 - ride)
    ctx.lineTo(x - Math.cos(facing) * 16, yy - 2 - ride)
    ctx.stroke()
  } else if (g.save.sect === 'hanshuang') {
    ctx.beginPath()
    ctx.arc(wx, wy, 4, 0, Math.PI * 2)
    ctx.fill()
  } else if (g.save.sect === 'xuanyang') {
    ctx.beginPath()
    ctx.moveTo(wx, wy)
    ctx.lineTo(wx + Math.cos(facing) * 8, wy + Math.sin(facing) * 8)
    ctx.lineTo(wx + Math.cos(facing + 1.2) * 7, wy + Math.sin(facing + 1.2) * 7)
    ctx.fill()
  }

  if (!ghost) {
    ctx.fillStyle = '#f6ead0'
    ctx.font = '700 12px "Noto Sans TC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(g.save.name, x, yy - 42)
    if (g.meditating) {
      ctx.strokeStyle = 'rgba(180, 230, 255, 0.7)'
      ctx.beginPath()
      ctx.arc(x, yy - 10, 22 + Math.sin(performance.now() / 200) * 3, 0, Math.PI * 2)
      ctx.stroke()
    }
    if (g.iframe > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'
      ctx.beginPath()
      ctx.arc(x, yy - 10, 20, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
}
