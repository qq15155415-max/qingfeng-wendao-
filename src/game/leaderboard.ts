import { MOUNTS } from './data'
import { totalMeridian } from './formulas'
import type { LeaderboardTab, PersistState } from './types'

export interface RivalMaster {
  name: string
  title: string
  power: number
  level: number
  combo: number
  mount: number
  meridian: number
}

export const RIVAL_MASTERS: RivalMaster[] = [
  { name: '獨孤求敗', title: '劍魔', power: 18600, level: 72, combo: 860, mount: 5, meridian: 48 },
  { name: '東方不敗', title: '日月神教', power: 17240, level: 70, combo: 740, mount: 4, meridian: 46 },
  { name: '張三丰', title: '武當掌門', power: 16880, level: 78, combo: 420, mount: 3, meridian: 48 },
  { name: '風清揚', title: '華山劍宗', power: 15420, level: 66, combo: 610, mount: 3, meridian: 42 },
  { name: '西門吹雪', title: '萬梅山莊', power: 14960, level: 64, combo: 580, mount: 4, meridian: 40 },
  { name: '葉孤城', title: '白雲城主', power: 14620, level: 63, combo: 540, mount: 4, meridian: 38 },
  { name: '燕南天', title: '天下第一神劍', power: 13840, level: 61, combo: 500, mount: 3, meridian: 36 },
  { name: '邀月宮主', title: '移花宮', power: 13210, level: 60, combo: 470, mount: 3, meridian: 40 },
  { name: '石觀音', title: '天外飛仙', power: 12480, level: 58, combo: 430, mount: 2, meridian: 34 },
  { name: '楚留香', title: '盜帥', power: 11860, level: 56, combo: 390, mount: 4, meridian: 32 },
  { name: '小魚兒', title: '惡人谷', power: 10940, level: 52, combo: 360, mount: 2, meridian: 28 },
  { name: '花無缺', title: '移花少主', power: 10420, level: 51, combo: 340, mount: 2, meridian: 30 },
  { name: '陸小鳳', title: '四條眉毛', power: 9860, level: 49, combo: 310, mount: 3, meridian: 26 },
  { name: '李尋歡', title: '小李探花', power: 9420, level: 48, combo: 280, mount: 1, meridian: 24 },
  { name: '沈浪', title: '武林神話', power: 8760, level: 46, combo: 250, mount: 2, meridian: 22 },
  { name: '鐵中棠', title: '大旗門', power: 8120, level: 43, combo: 220, mount: 1, meridian: 20 },
  { name: '胡一刀', title: '遼東大俠', power: 7540, level: 40, combo: 190, mount: 1, meridian: 18 },
  { name: '苗人鳳', title: '打遍天下', power: 6980, level: 38, combo: 170, mount: 1, meridian: 16 },
]

export const LEADERBOARD_TABS: { id: LeaderboardTab; label: string }[] = [
  { id: 'power', label: '戰力榜' },
  { id: 'level', label: '等級榜' },
  { id: 'combo', label: '連斬榜' },
  { id: 'mount', label: '坐騎榜' },
  { id: 'meridian', label: '經脈榜' },
]

export interface RankRow {
  rank: number
  name: string
  title: string
  value: number
  self: boolean
}

function rivalValue(r: RivalMaster, tab: LeaderboardTab): number {
  if (tab === 'power') return r.power
  if (tab === 'level') return r.level
  if (tab === 'combo') return r.combo
  if (tab === 'mount') return r.mount
  return r.meridian
}

export function playerBoardValue(save: PersistState, tab: LeaderboardTab, power: number): number {
  if (tab === 'power') return power
  if (tab === 'level') return save.level
  if (tab === 'combo') return save.bestCombo ?? 0
  if (tab === 'mount') return save.mountUnlocked ? save.mountTier + 1 : 0
  return totalMeridian(save)
}

export function formatBoardValue(tab: LeaderboardTab, value: number): string {
  if (tab === 'mount') return MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, value - 1))]?.name ?? '步行'
  if (tab === 'meridian') return `${value} 重`
  if (tab === 'combo') return `${value} 連`
  if (tab === 'level') return `Lv.${value}`
  return `${value}`
}

export function buildLeaderboard(
  save: PersistState,
  tab: LeaderboardTab,
  power: number,
): { rows: RankRow[]; playerRank: number; playerValue: number } {
  const playerValue = playerBoardValue(save, tab, power)
  const entries = [
    ...RIVAL_MASTERS.map((r) => ({ name: r.name, title: r.title, value: rivalValue(r, tab), self: false })),
    { name: save.name, title: '本座', value: playerValue, self: true },
  ]
  entries.sort((a, b) => b.value - a.value || (a.self ? -1 : 1) || a.name.localeCompare(b.name, 'zh-Hant'))
  const rows = entries.map((e, i) => ({ ...e, rank: i + 1 }))
  const playerRank = rows.find((r) => r.self)?.rank ?? rows.length
  return { rows, playerRank, playerValue }
}

export function bestPlayerRank(save: PersistState, power: number): number {
  return Math.min(...LEADERBOARD_TABS.map((t) => buildLeaderboard(save, t.id, power).playerRank))
}
