import { MOUNTS, REALM_NAMES, SECTS } from './data'
import { gearScore } from './gearVisual'
import { totalMeridian } from './formulas'
import { equippedTitle, TITLES } from './titles'
import type { LeaderboardTab, PersistState, RealmId, SectId } from './types'

export interface RivalMaster {
  name: string
  title: string
  sect: SectId
  guild: string
  power: number
  level: number
  combo: number
  mount: number
  meridian: number
  gear: number
  realm: RealmId
}

export const RIVAL_MASTERS: RivalMaster[] = [
  { name: '獨孤求敗', title: '劍魔', sect: 'cangming', guild: '劍塚', power: 18600, level: 72, combo: 860, mount: 5, meridian: 172, gear: 9200, realm: 'dazongshi' },
  { name: '東方不敗', title: '日月神教', sect: 'xuanyang', guild: '日月神教', power: 17240, level: 70, combo: 740, mount: 4, meridian: 164, gear: 8800, realm: 'dazongshi' },
  { name: '張三丰', title: '武當掌門', sect: 'qinglian', guild: '武當派', power: 16880, level: 78, combo: 420, mount: 3, meridian: 172, gear: 8100, realm: 'dazongshi' },
  { name: '風清揚', title: '華山劍宗', sect: 'qinglian', guild: '華山派', power: 15420, level: 66, combo: 610, mount: 3, meridian: 42, gear: 7600, realm: 'zongshi' },
  { name: '西門吹雪', title: '萬梅山莊', sect: 'hanshuang', guild: '萬梅山莊', power: 14960, level: 64, combo: 580, mount: 4, meridian: 40, gear: 7900, realm: 'zongshi' },
  { name: '葉孤城', title: '白雲城主', sect: 'cangming', guild: '白雲城', power: 14620, level: 63, combo: 540, mount: 4, meridian: 38, gear: 7700, realm: 'zongshi' },
  { name: '燕南天', title: '天下第一神劍', sect: 'xuanyang', guild: '神劍山莊', power: 13840, level: 61, combo: 500, mount: 3, meridian: 36, gear: 7200, realm: 'zongshi' },
  { name: '邀月宮主', title: '移花宮', sect: 'hanshuang', guild: '移花宮', power: 13210, level: 60, combo: 470, mount: 3, meridian: 40, gear: 7000, realm: 'zongshi' },
  { name: '石觀音', title: '天外飛仙', sect: 'hanshuang', guild: '天外天', power: 12480, level: 58, combo: 430, mount: 2, meridian: 34, gear: 6400, realm: 'xiantian' },
  { name: '楚留香', title: '盜帥', sect: 'cangming', guild: '散人', power: 11860, level: 56, combo: 390, mount: 4, meridian: 32, gear: 6100, realm: 'xiantian' },
  { name: '小魚兒', title: '惡人谷', sect: 'xuanyang', guild: '惡人谷', power: 10940, level: 52, combo: 360, mount: 2, meridian: 28, gear: 5400, realm: 'xiantian' },
  { name: '花無缺', title: '移花少主', sect: 'qinglian', guild: '移花宮', power: 10420, level: 51, combo: 340, mount: 2, meridian: 30, gear: 5300, realm: 'xiantian' },
  { name: '陸小鳳', title: '四條眉毛', sect: 'cangming', guild: '散人', power: 9860, level: 49, combo: 310, mount: 3, meridian: 26, gear: 4900, realm: 'xiantian' },
  { name: '李尋歡', title: '小李探花', sect: 'qinglian', guild: '探花府', power: 9420, level: 48, combo: 280, mount: 1, meridian: 24, gear: 4600, realm: 'xiantian' },
  { name: '沈浪', title: '武林神話', sect: 'xuanyang', guild: '快活林', power: 8760, level: 46, combo: 250, mount: 2, meridian: 22, gear: 4200, realm: 'houtian' },
  { name: '鐵中棠', title: '大旗門', sect: 'xuanyang', guild: '大旗門', power: 8120, level: 43, combo: 220, mount: 1, meridian: 20, gear: 3800, realm: 'houtian' },
  { name: '胡一刀', title: '遼東大俠', sect: 'xuanyang', guild: '遼東', power: 7540, level: 40, combo: 190, mount: 1, meridian: 18, gear: 3400, realm: 'houtian' },
  { name: '苗人鳳', title: '打遍天下', sect: 'qinglian', guild: '苗家莊', power: 6980, level: 38, combo: 170, mount: 1, meridian: 16, gear: 3100, realm: 'houtian' },
]

export const LEADERBOARD_TABS: { id: LeaderboardTab; label: string; metric: string; firstTitle: string; topTitle: string }[] = [
  { id: 'power', label: '綜合戰力榜', metric: '戰力', firstTitle: '天下第一', topTitle: '威震江湖' },
  { id: 'level', label: '等級榜', metric: '等級', firstTitle: '一代宗師', topTitle: '名動一方' },
  { id: 'mount', label: '坐騎榜', metric: '坐騎階數', firstTitle: '御風神騎', topTitle: '縱橫馳騁' },
  { id: 'meridian', label: '經脈榜', metric: '經脈重數', firstTitle: '奇經至尊', topTitle: '氣貫長虹' },
  { id: 'combo', label: '連斬榜', metric: '最高連斬', firstTitle: '萬人斬魔', topTitle: '殺伐果斷' },
  { id: 'gear', label: '裝備評分榜', metric: '裝備評分', firstTitle: '神兵巨匠', topTitle: '百煉成鋼' },
]

export interface RankRow {
  rank: number
  name: string
  title: string
  sect: string
  guild: string
  value: number
  self: boolean
  power: number
  level: number
  mount: number
  mountName: string
  meridian: number
  combo: number
  gear: number
  realm: string
  overhead: string
}

function rivalValue(r: RivalMaster, tab: LeaderboardTab): number {
  if (tab === 'power') return r.power
  if (tab === 'level') return r.level
  if (tab === 'combo') return r.combo
  if (tab === 'mount') return r.mount
  if (tab === 'gear') return r.gear
  return r.meridian
}

export function playerBoardValue(save: PersistState, tab: LeaderboardTab, power: number): number {
  if (tab === 'power') return power
  if (tab === 'level') return save.level
  if (tab === 'combo') return save.bestCombo ?? 0
  if (tab === 'mount') return save.mountUnlocked ? save.mountTier + 1 : 0
  if (tab === 'gear') return gearScore(save)
  return totalMeridian(save)
}

export function formatBoardValue(tab: LeaderboardTab, value: number): string {
  if (tab === 'mount') {
    if (value <= 0) return '步行'
    return `${value}階 · ${MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, value - 1))]?.name ?? '坐騎'}`
  }
  if (tab === 'meridian') return `${value} 重`
  if (tab === 'combo') return `${value} 連`
  if (tab === 'level') return `Lv.${value}`
  return `${value}`
}

export function rankOverhead(tab: LeaderboardTab, rank: number): string {
  const def = LEADERBOARD_TABS.find((t) => t.id === tab)
  if (!def) return ''
  if (rank === 1) return def.firstTitle
  if (rank <= 3) return def.topTitle
  return ''
}

export function buildLeaderboard(
  save: PersistState,
  tab: LeaderboardTab,
  power: number,
): { rows: RankRow[]; playerRank: number; playerValue: number; nextGap: number } {
  const playerValue = playerBoardValue(save, tab, power)
  const playerMount = save.mountUnlocked ? save.mountTier + 1 : 0
  const entries = [
    ...RIVAL_MASTERS.map((r) => ({
      name: r.name,
      title: r.title,
      sect: SECTS[r.sect].name,
      guild: r.guild,
      value: rivalValue(r, tab),
      self: false,
      power: r.power,
      level: r.level,
      mount: r.mount,
      mountName: r.mount > 0 ? (MOUNTS[Math.max(0, r.mount - 1)]?.name ?? '坐騎') : '步行',
      meridian: r.meridian,
      combo: r.combo,
      gear: r.gear,
      realm: REALM_NAMES[r.realm],
    })),
    {
      name: save.name,
      title: TITLES[equippedTitle(save)].name,
      sect: SECTS[save.sect].name,
      guild: '散人',
      value: playerValue,
      self: true,
      power,
      level: save.level,
      mount: playerMount,
      mountName: playerMount > 0 ? (MOUNTS[save.mountTier]?.name ?? '坐騎') : '步行',
      meridian: totalMeridian(save),
      combo: save.bestCombo ?? 0,
      gear: gearScore(save),
      realm: REALM_NAMES[save.realm],
    },
  ]
  entries.sort((a, b) => b.value - a.value || (a.self ? -1 : 1) || a.name.localeCompare(b.name, 'zh-Hant'))
  const rows = entries.map((e, i) => ({ ...e, rank: i + 1, overhead: rankOverhead(tab, i + 1) }))
  const playerRank = rows.find((r) => r.self)?.rank ?? rows.length
  const ahead = rows.find((r) => r.rank === playerRank - 1)
  const nextGap = ahead ? Math.max(0, ahead.value - playerValue) : 0
  return { rows, playerRank, playerValue, nextGap }
}

export function bestPlayerRank(save: PersistState, power: number): number {
  return Math.min(...LEADERBOARD_TABS.map((t) => buildLeaderboard(save, t.id, power).playerRank))
}
