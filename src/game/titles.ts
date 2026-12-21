import { MERIDIAN_ORDER } from './data'
import type { PersistState, TitleId } from './types'

function meridianTotal(save: PersistState): number {
  return MERIDIAN_ORDER.reduce((s, id) => s + (save.meridians[id] ?? 0), 0)
}

export const TITLE_ORDER: TitleId[] = [
  'churu',
  'bairen',
  'lianzhan',
  'qijing',
  'jingmai',
  'shenbing',
  'shijie',
  'tianxia',
  'zongshi',
  'shenqi',
  'qijingzun',
  'wanren',
  'jujiang',
  'bangshang',
]

export const TITLES: Record<
  TitleId,
  {
    id: TitleId
    name: string
    plaque: string
    desc: string
    style: 'jade' | 'flame' | 'cyan' | 'dragon' | 'wing' | 'imperial'
    atk: number
    def: number
    hp: number
    crit: number
    power: number
  }
> = {
  churu: {
    id: 'churu',
    name: '初入江湖',
    plaque: '初入江湖',
    desc: '初踏青雲城的俠客名帖，江湖路自此展開。',
    style: 'jade',
    atk: 2,
    def: 1,
    hp: 12,
    crit: 0,
    power: 18,
  },
  bairen: {
    id: 'bairen',
    name: '百人斬',
    plaque: '百人斬',
    desc: '斬敵過百，刀口飲血。攻擊與會心皆有所長。',
    style: 'flame',
    atk: 8,
    def: 2,
    hp: 24,
    crit: 0.012,
    power: 64,
  },
  lianzhan: {
    id: 'lianzhan',
    name: '連斬狂魔',
    plaque: '連斬狂魔',
    desc: '連斬成狂，氣勢如虹。連擊之中更易破敵。',
    style: 'flame',
    atk: 12,
    def: 3,
    hp: 30,
    crit: 0.02,
    power: 96,
  },
  qijing: {
    id: 'qijing',
    name: '奇經貫通',
    plaque: '奇經貫通',
    desc: '奇經八脈初通，真氣周天流轉。',
    style: 'cyan',
    atk: 6,
    def: 6,
    hp: 48,
    crit: 0.008,
    power: 80,
  },
  jingmai: {
    id: 'jingmai',
    name: '經脈宗師',
    plaque: '經脈宗師',
    desc: '八脈盡開，內息如龍。宗師氣度，威震武林。',
    style: 'cyan',
    atk: 14,
    def: 12,
    hp: 90,
    crit: 0.016,
    power: 160,
  },
  shenbing: {
    id: 'shenbing',
    name: '神兵之主',
    plaque: '神兵之主',
    desc: '神器覺醒，兵主臨世。金龍護體，攻守兼備。',
    style: 'dragon',
    atk: 16,
    def: 8,
    hp: 60,
    crit: 0.018,
    power: 180,
  },
  shijie: {
    id: 'shijie',
    name: '江湖十傑',
    plaque: '江湖十傑',
    desc: '名列江湖十傑，紫金翼匾高懸，四方側目。',
    style: 'wing',
    atk: 18,
    def: 10,
    hp: 80,
    crit: 0.02,
    power: 220,
  },
  tianxia: {
    id: 'tianxia',
    name: '天下第一',
    plaque: '天下第一',
    desc: '綜合戰力榜首，至尊金匾臨空，萬眾仰望。',
    style: 'imperial',
    atk: 28,
    def: 16,
    hp: 140,
    crit: 0.03,
    power: 360,
  },
  zongshi: {
    id: 'zongshi',
    name: '一代宗師',
    plaque: '一代宗師',
    desc: '等級榜首，宗師氣度威震武林。',
    style: 'dragon',
    atk: 18,
    def: 14,
    hp: 110,
    crit: 0.016,
    power: 240,
  },
  shenqi: {
    id: 'shenqi',
    name: '御風神騎',
    plaque: '御風神騎',
    desc: '坐騎榜首，縱橫江湖如御風而行。',
    style: 'wing',
    atk: 16,
    def: 12,
    hp: 100,
    crit: 0.014,
    power: 220,
  },
  qijingzun: {
    id: 'qijingzun',
    name: '奇經至尊',
    plaque: '奇經至尊',
    desc: '經脈榜首，奇經八脈貫通周天。',
    style: 'cyan',
    atk: 14,
    def: 16,
    hp: 120,
    crit: 0.012,
    power: 230,
  },
  wanren: {
    id: 'wanren',
    name: '萬人斬魔',
    plaque: '萬人斬魔',
    desc: '連斬榜首，刀鋒所指萬魔辟易。',
    style: 'flame',
    atk: 22,
    def: 8,
    hp: 80,
    crit: 0.024,
    power: 250,
  },
  jujiang: {
    id: 'jujiang',
    name: '神兵巨匠',
    plaque: '神兵巨匠',
    desc: '裝備評分榜首，神兵在握百煉成鋼。',
    style: 'dragon',
    atk: 20,
    def: 14,
    hp: 90,
    crit: 0.018,
    power: 245,
  },
  bangshang: {
    id: 'bangshang',
    name: '榜上有名',
    plaque: '榜上有名',
    desc: '躋身任一榜單前三，江湖側目。',
    style: 'wing',
    atk: 10,
    def: 8,
    hp: 50,
    crit: 0.01,
    power: 120,
  },
}

export function titleUnlocked(save: PersistState, id: TitleId): boolean {
  if (id === 'churu') return true
  if (id === 'bairen') return (save.kills ?? 0) >= 100
  if (id === 'lianzhan') return (save.bestCombo ?? 0) >= 100
  if (id === 'qijing') return meridianTotal(save) >= 24
  if (id === 'jingmai') return meridianTotal(save) >= 172
  if (id === 'shenbing') {
    const arts = save.artifacts ?? {}
    return Object.values(arts).some((st) => st?.awakened)
  }
  if (id === 'shijie') return (save.bestRank ?? 99) <= 10
  if (id === 'tianxia') return (save.bestRank ?? 99) <= 1
  if (id === 'zongshi' || id === 'shenqi' || id === 'qijingzun' || id === 'wanren' || id === 'jujiang' || id === 'bangshang') {
    return (save.unlockedTitles ?? []).includes(id)
  }
  return false
}

export function unlockedTitles(save: PersistState): TitleId[] {
  return TITLE_ORDER.filter((id) => titleUnlocked(save, id) || (save.unlockedTitles ?? []).includes(id))
}

export function equippedTitle(save: PersistState): TitleId {
  const id = save.titleId ?? 'churu'
  return titleUnlocked(save, id) || (save.unlockedTitles ?? []).includes(id) ? id : 'churu'
}

export function titleBonuses(save: PersistState): { atk: number; def: number; hp: number; crit: number; power: number } {
  const def = TITLES[equippedTitle(save)]
  return { atk: def.atk, def: def.def, hp: def.hp, crit: def.crit, power: def.power }
}

export function titlePlaque(save: PersistState): string {
  return `【${TITLES[equippedTitle(save)].plaque}】`
}
