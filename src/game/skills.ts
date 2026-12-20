import { SECTS } from './data'
import { uid } from './formulas'
import type { Item, PersistState, SectId, SkillDef, SkillShape } from './types'

export type SkillBookKind = 'active' | 'passive'
export type HotbarSlots = [string | null, string | null, string | null, string | null, string | null]

export interface MartialSkillDef {
  id: string
  name: string
  bookName: string
  desc: string
  kind: SkillBookKind
  starter: boolean
  source: string
  shopPrice: number
  shopTier: 'basic' | 'mid' | 'high'
  cd: number
  mp: number
  mul: number
  shape: SkillShape | 'strike' | 'shield'
  radius: number
  color: string
  vfx: 'blade' | 'fire' | 'ice' | 'shield' | 'seal'
  bonusHp?: number
  bonusRegen?: number
  bonusAtk?: number
  bonusCrit?: number
  bonusDef?: number
  bonusDr?: number
  bonusSpd?: number
  bonusCombo?: number
}

export const BASIC_STRIKE_ID = 'basic-strike'
export const SECT_STARTER_ID = 'sect-starter'
export const MAX_SKILL_RANK = 10

export const MARTIAL_SKILLS: MartialSkillDef[] = [
  {
    id: BASIC_STRIKE_ID,
    name: '基礎拳腳',
    bookName: '《基礎拳腳》',
    desc: '江湖入門的近身連擊，無需秘笈亦可施展。',
    kind: 'active',
    starter: true,
    source: '入門自通',
    shopPrice: 0,
    shopTier: 'basic',
    cd: 0.28,
    mp: 0,
    mul: 1,
    shape: 'strike',
    radius: 62,
    color: '#f0e2c4',
    vfx: 'blade',
  },
  {
    id: SECT_STARTER_ID,
    name: '門派起手式',
    bookName: '《門派起手式》',
    desc: '本門入門絕學，隨門派而異。',
    kind: 'active',
    starter: true,
    source: '拜入門派',
    shopPrice: 0,
    shopTier: 'basic',
    cd: 4.2,
    mp: 12,
    mul: 1.7,
    shape: 'dash',
    radius: 150,
    color: '#9be7c4',
    vfx: 'blade',
  },
  {
    id: 'flame-palm',
    name: '烈焰焚天掌',
    bookName: '《烈焰焚天掌》',
    desc: '掌心吐焰，扇形焚燒前方敵陣。',
    kind: 'active',
    starter: false,
    source: '主線、營地精英、秘笈商人',
    shopPrice: 120,
    shopTier: 'basic',
    cd: 5.2,
    mp: 14,
    mul: 1.95,
    shape: 'cone',
    radius: 168,
    color: '#ff8a4c',
    vfx: 'fire',
  },
  {
    id: 'ice-art',
    name: '九陰玄冰訣',
    bookName: '《九陰玄冰訣》',
    desc: '玄冰直線貫出，命中後遲滯敵軍。',
    kind: 'active',
    starter: false,
    source: '寒潭與世界王、秘笈商人',
    shopPrice: 160,
    shopTier: 'mid',
    cd: 6.4,
    mp: 16,
    mul: 2.05,
    shape: 'line',
    radius: 300,
    color: '#8fd4ff',
    vfx: 'ice',
  },
  {
    id: 'vajra-shield',
    name: '金剛伏魔罩',
    bookName: '《金剛伏魔罩》',
    desc: '金鐘護體並震開近敵，短暫無敵。',
    kind: 'active',
    starter: false,
    source: '主線、世界王、秘笈商人',
    shopPrice: 140,
    shopTier: 'basic',
    cd: 9.5,
    mp: 18,
    mul: 1.35,
    shape: 'shield',
    radius: 150,
    color: '#ffe7a8',
    vfx: 'shield',
  },
  {
    id: 'earth-slash',
    name: '裂地斬妖訣',
    bookName: '《裂地斬妖訣》',
    desc: '刀罡裂地，重創身前妖邪。',
    kind: 'active',
    starter: false,
    source: '主線首卷、山賊營地、秘笈商人',
    shopPrice: 110,
    shopTier: 'basic',
    cd: 5.6,
    mp: 13,
    mul: 2.0,
    shape: 'cone',
    radius: 156,
    color: '#f0d9a0',
    vfx: 'blade',
  },
  {
    id: 'sword-rain',
    name: '萬劍歸宗訣',
    bookName: '《萬劍歸宗訣》',
    desc: '萬千劍影自天而落，覆蓋周遭群敵。',
    kind: 'active',
    starter: false,
    source: '世界王、祭壇、秘笈商人',
    shopPrice: 260,
    shopTier: 'high',
    cd: 11.5,
    mp: 28,
    mul: 2.7,
    shape: 'rain',
    radius: 188,
    color: '#e8fff4',
    vfx: 'seal',
  },
  {
    id: 'thunder-array',
    name: '天罡雷煞陣',
    bookName: '《天罡雷煞陣》',
    desc: '腳下雷陣轟然炸開，震懾大片戰場。',
    kind: 'active',
    starter: false,
    source: '精英與世界王、秘笈商人',
    shopPrice: 240,
    shopTier: 'high',
    cd: 12,
    mp: 26,
    mul: 2.55,
    shape: 'nova',
    radius: 176,
    color: '#c9b6ff',
    vfx: 'seal',
  },
  {
    id: 'taiji-breath',
    name: '太極吐納心法',
    bookName: '《太極吐納心法》',
    desc: '吐納綿長，增加氣血上限與戰中回血。',
    kind: 'passive',
    starter: false,
    source: '主線、秘笈商人',
    shopPrice: 130,
    shopTier: 'basic',
    cd: 0,
    mp: 0,
    mul: 0,
    shape: 'nova',
    radius: 0,
    color: '#9be7c4',
    vfx: 'shield',
    bonusHp: 36,
    bonusRegen: 0.7,
  },
  {
    id: 'dugu-intent',
    name: '獨孤破敵劍意',
    bookName: '《獨孤破敵劍意》',
    desc: '劍意凌厲，提升攻擊與會心。',
    kind: 'passive',
    starter: false,
    source: '精英、世界王、秘笈商人',
    shopPrice: 170,
    shopTier: 'mid',
    cd: 0,
    mp: 0,
    mul: 0,
    shape: 'line',
    radius: 0,
    color: '#ffd27a',
    vfx: 'blade',
    bonusAtk: 6,
    bonusCrit: 0.03,
  },
  {
    id: 'iron-shirt',
    name: '金鐘鐵布衫',
    bookName: '《金鐘鐵布衫》',
    desc: '橫練護體，提升防禦並減免所受傷害。',
    kind: 'passive',
    starter: false,
    source: '世界王、秘笈商人',
    shopPrice: 170,
    shopTier: 'mid',
    cd: 0,
    mp: 0,
    mul: 0,
    shape: 'nova',
    radius: 0,
    color: '#d9d3c5',
    vfx: 'shield',
    bonusDef: 5,
    bonusDr: 0.06,
  },
  {
    id: 'gale-qi',
    name: '疾風御氣訣',
    bookName: '《疾風御氣訣》',
    desc: '身法輕靈，提升移速並延長連斬時間。',
    kind: 'passive',
    starter: false,
    source: '營地與懸賞、秘笈商人',
    shopPrice: 150,
    shopTier: 'mid',
    cd: 0,
    mp: 0,
    mul: 0,
    shape: 'dash',
    radius: 0,
    color: '#7fe7ff',
    vfx: 'ice',
    bonusSpd: 10,
    bonusCombo: 0.6,
  },
]

export const SKILL_BOOK_IDS = MARTIAL_SKILLS.filter((s) => s.shopPrice > 0).map((s) => s.id)

export function martialById(id: string): MartialSkillDef | undefined {
  return MARTIAL_SKILLS.find((s) => s.id === id)
}

export function isSkillBook(item: Item | null | undefined): boolean {
  return !!item && item.kind === 'skillbook'
}

export function skillRank(save: PersistState, id: string): number {
  if (id === BASIC_STRIKE_ID || id === SECT_STARTER_ID) {
    return Math.max(1, save.learnedSkills?.[id] ?? 1)
  }
  return save.learnedSkills?.[id] ?? 0
}

export function isLearned(save: PersistState, id: string): boolean {
  return skillRank(save, id) > 0
}

export function rankLabel(rank: number): string {
  const names = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  return `第${names[rank] ?? rank}重`
}

export function scaledSkill(def: MartialSkillDef, rank: number, sect: SectId): SkillDef & { vfx: MartialSkillDef['vfx']; skillId: string } {
  const r = Math.max(1, rank)
  const sectSkill = def.id === SECT_STARTER_ID ? SECTS[sect].skills[0] : null
  const baseMul = sectSkill?.mul ?? def.mul
  const baseCd = sectSkill?.cd ?? def.cd
  const baseMp = sectSkill?.mp ?? def.mp
  const baseRadius = sectSkill?.radius ?? def.radius
  const baseShape = (sectSkill?.shape ?? def.shape) as SkillDef['shape']
  return {
    id: def.id,
    skillId: def.id,
    name: sectSkill?.name ?? def.name,
    desc: sectSkill?.desc ?? def.desc,
    cd: Math.max(0.2, baseCd * (1 - (r - 1) * 0.035)),
    mp: baseMp,
    mul: baseMul * (1 + (r - 1) * 0.12),
    shape: def.shape === 'strike' || def.shape === 'shield' ? 'nova' : baseShape,
    radius: baseRadius * (1 + (r - 1) * 0.035),
    color: sectSkill?.color ?? def.color,
    vfx: def.vfx,
  }
}

export function defaultLearnedSkills(): Record<string, number> {
  return { [BASIC_STRIKE_ID]: 1, [SECT_STARTER_ID]: 1 }
}

export function defaultHotbar(): HotbarSlots {
  return [SECT_STARTER_ID, null, null, BASIC_STRIKE_ID, null]
}

export function makeSkillBook(skillId: string): Item {
  const def = martialById(skillId)
  return {
    id: uid(),
    name: def?.bookName ?? '《無名秘笈》',
    slot: 'jade',
    rarity: def?.shopTier === 'high' ? 'orange' : def?.kind === 'passive' ? 'blue' : 'green',
    level: 1,
    enhance: 0,
    atk: 0,
    def: 0,
    hp: 0,
    crit: 0,
    kind: 'skillbook',
    skillId,
  }
}

export function pickDropSkill(boss: boolean, elite: boolean): string | null {
  const pool = MARTIAL_SKILLS.filter((s) => !s.starter)
  if (!pool.length) return null
  const chance = boss ? 1 : elite ? 0.28 : 0.07
  if (Math.random() > chance) return null
  if (boss) {
    const high = pool.filter((s) => s.shopTier !== 'basic')
    return (high[Math.floor(Math.random() * high.length)] ?? pool[0]!).id
  }
  const basic = pool.filter((s) => s.shopTier !== 'high')
  return (basic[Math.floor(Math.random() * basic.length)] ?? pool[0]!).id
}

export function upgradeCost(rank: number): { qi: number; gold: number } {
  return { qi: 8 + rank * 6, gold: 36 + rank * 28 }
}

export function passiveBonuses(save: PersistState): {
  hp: number
  regen: number
  atk: number
  crit: number
  def: number
  dr: number
  spd: number
  combo: number
} {
  const out = { hp: 0, regen: 0, atk: 0, crit: 0, def: 0, dr: 0, spd: 0, combo: 0 }
  for (const def of MARTIAL_SKILLS) {
    if (def.kind !== 'passive') continue
    const rank = save.learnedSkills?.[def.id] ?? 0
    if (rank <= 0) continue
    const m = 1 + (rank - 1) * 0.18
    out.hp += (def.bonusHp ?? 0) * m
    out.regen += (def.bonusRegen ?? 0) * m
    out.atk += (def.bonusAtk ?? 0) * m
    out.crit += (def.bonusCrit ?? 0) * m
    out.def += (def.bonusDef ?? 0) * m
    out.dr += (def.bonusDr ?? 0) * m
    out.spd += (def.bonusSpd ?? 0) * m
    out.combo += (def.bonusCombo ?? 0) * m
  }
  return out
}

export function ensureSkillSave(save: PersistState, migrated = false): void {
  if (!save.learnedSkills) save.learnedSkills = defaultLearnedSkills()
  save.learnedSkills[BASIC_STRIKE_ID] = Math.max(1, save.learnedSkills[BASIC_STRIKE_ID] ?? 1)
  save.learnedSkills[SECT_STARTER_ID] = Math.max(1, save.learnedSkills[SECT_STARTER_ID] ?? 1)
  if (migrated) {
    const sect = SECTS[save.sect]
    if (sect) {
      save.learnedSkills[SECT_STARTER_ID] = Math.max(1, save.learnedSkills[SECT_STARTER_ID] ?? 1)
    }
  }
  const rawBar = save.hotbarSkills as unknown as (string | null)[] | undefined
  if (!rawBar || rawBar.length < 4) save.hotbarSkills = defaultHotbar()
  else if (rawBar.length < 5) save.hotbarSkills = [...rawBar, null] as HotbarSlots
  else save.hotbarSkills = rawBar.slice(0, 5) as HotbarSlots
  if (!save.skillMastery) save.skillMastery = {}
}

export function shopCatalog(): MartialSkillDef[] {
  return MARTIAL_SKILLS.filter((s) => s.shopPrice > 0)
}
