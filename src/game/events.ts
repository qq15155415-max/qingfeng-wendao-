import type { DungeonId, PersistState } from './types'

export type EventTab = 'today' | 'dungeon' | 'welfare'
export type EventAction =
  | 'daily'
  | 'escort'
  | 'combo'
  | 'meditate'
  | 'chests'
  | 'double'
  | 'worldboss'
  | 'dungeon-combo'
  | 'dungeon-maze'
  | 'dungeon-beasts'
  | 'signin'
  | 'online'

export interface EventRow {
  id: string
  tab: EventTab
  time: string
  name: string
  level: number | '不限'
  npc: string
  npcRole: 'daily' | 'escort' | 'smith' | 'lore' | 'chief' | 'mount'
  times: number | '不限'
  reward: string
  stars: number
  party: '單人' | '混合' | ''
  desc: string
  action: EventAction
  dungeonId?: DungeonId
}

export const TODAY_EVENTS: EventRow[] = [
  {
    id: 'daily-hunt',
    tab: 'today',
    time: '全天',
    name: '環式除魔',
    level: '不限',
    npc: '懸賞使者',
    npcRole: 'daily',
    times: 1,
    reward: '★★★',
    stars: 3,
    party: '',
    desc: '於當前地圖斬妖八名，回報懸賞使者可領銅幣、真氣與經驗。',
    action: 'daily',
  },
  {
    id: 'escort',
    tab: 'today',
    time: '全天',
    name: '星鏢任務',
    level: 5,
    npc: '總鏢頭・鎮遠',
    npcRole: 'escort',
    times: 3,
    reward: '★★★★',
    stars: 4,
    party: '',
    desc: '前往青雲鏢局押送鏢車，每日可完成三次，有機會獲得幸運晶。',
    action: 'escort',
  },
  {
    id: 'combo-trial',
    tab: 'today',
    time: '全天',
    name: '連斬試煉',
    level: '不限',
    npc: '鍛造師・鐵山',
    npcRole: 'smith',
    times: 3,
    reward: '★★★',
    stars: 3,
    party: '',
    desc: '進入連斬副本疊加連斬，記錄當日最高連斬，可獲強化石與經驗。',
    action: 'combo',
    dungeonId: 'combo',
  },
  {
    id: 'meditate',
    tab: 'today',
    time: '全天',
    name: '打坐凝氣',
    level: '不限',
    npc: '江湖百曉生',
    npcRole: 'lore',
    times: '不限',
    reward: '真氣',
    stars: 2,
    party: '',
    desc: '就地打坐凝氣，村鎮之中真氣加倍凝聚。',
    action: 'meditate',
  },
  {
    id: 'chests',
    tab: 'today',
    time: '16:00-20:00',
    name: '天降寶箱',
    level: '不限',
    npc: '青雲村長',
    npcRole: 'chief',
    times: 5,
    reward: '★★★',
    stars: 3,
    party: '',
    desc: '申時至戌時，江湖各處降下寶箱，拾取可得銅幣、寶石與幸運晶。',
    action: 'chests',
  },
  {
    id: 'double',
    tab: 'today',
    time: '12:00-13:00',
    name: '雙倍收益',
    level: '不限',
    npc: '江湖百曉生',
    npcRole: 'lore',
    times: '不限',
    reward: '經驗×2',
    stars: 2,
    party: '',
    desc: '午時與戌時前後，斬妖經驗加倍。此時段專心殺敵最為划算。',
    action: 'double',
  },
  {
    id: 'worldboss',
    tab: 'today',
    time: '21:00-21:30',
    name: '世界首領',
    level: 20,
    npc: '青雲村長',
    npcRole: 'chief',
    times: 1,
    reward: '★★★★★',
    stars: 5,
    party: '',
    desc: '亥時前後，強化首領現世。擊敗後可得高階寶石與精煉石。',
    action: 'worldboss',
  },
]

export const DUNGEON_EVENTS: EventRow[] = [
  {
    id: 'dung-combo',
    tab: 'dungeon',
    time: '',
    name: '連斬副本｜高級經驗',
    level: 1,
    npc: '鍛造師・鐵山',
    npcRole: 'smith',
    times: 3,
    reward: '★★★',
    stars: 3,
    party: '單人',
    desc: '限時連破八波，專為疊加連斬絕技而設。',
    action: 'dungeon-combo',
    dungeonId: 'combo',
  },
  {
    id: 'dung-maze',
    tab: 'dungeon',
    time: '',
    name: '迷蹤陣｜真氣修煉',
    level: 4,
    npc: '江湖百曉生',
    npcRole: 'lore',
    times: 3,
    reward: '★★★★',
    stars: 4,
    party: '單人',
    desc: '五重迷蹤陣法，通關可獲經脈銅人與煉骨丹。',
    action: 'dungeon-maze',
    dungeonId: 'maze',
  },
  {
    id: 'dung-beasts',
    tab: 'dungeon',
    time: '',
    name: '四聖獸副本｜寶石鍛爐',
    level: 8,
    npc: '馴獸使者',
    npcRole: 'mount',
    times: 2,
    reward: '★★★★★',
    stars: 5,
    party: '單人',
    desc: '依序挑戰青龍、白虎、朱雀、玄武，通關必得紫金裝與高階寶石。',
    action: 'dungeon-beasts',
    dungeonId: 'beasts',
  },
]

export const SIGNIN_REWARDS = [
  { day: 1, text: '銅幣 80', gold: 80 },
  { day: 2, text: '強化石 4', stones: 4 },
  { day: 3, text: '紅寶石 Lv.1', gem: true },
  { day: 4, text: '幸運晶 2', lucky: 2 },
  { day: 5, text: '洗煉石 1', wash: 1 },
  { day: 6, text: '精煉石 1', refine: 1 },
  { day: 7, text: '升階石 1＋幸運晶 3', upgrade: 1, lucky: 3 },
]

export const ONLINE_MILESTONES = [
  { sec: 5 * 60, label: '5 分鐘', gold: 400, qi: 800 },
  { sec: 15 * 60, label: '15 分鐘', gold: 800, stones: 2 },
  { sec: 30 * 60, label: '30 分鐘', gold: 1200, lucky: 1 },
  { sec: 60 * 60, label: '60 分鐘', gold: 2000, lucky: 2, wash: 1 },
]

export function taipeiNow(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Taipei' }))
}

export function taipeiDateKey(d = taipeiNow()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function taipeiHour(d = taipeiNow()): number {
  return d.getHours() + d.getMinutes() / 60
}

export function inHourRange(start: number, end: number, hour = taipeiHour()): boolean {
  return hour >= start && hour < end
}

export function isDoubleExpHour(hour = taipeiHour()): boolean {
  return inHourRange(12, 13, hour) || inHourRange(20, 21, hour)
}

export function isChestHour(hour = taipeiHour()): boolean {
  return inHourRange(16, 20, hour)
}

export function isWorldBossHour(hour = taipeiHour()): boolean {
  return inHourRange(21, 21.5, hour)
}

export function ensureDaily(save: PersistState): boolean {
  const key = taipeiDateKey()
  if (save.dailyKey === key) {
    if (!save.dailyCounters) save.dailyCounters = {}
    if (save.onlineSecondsToday == null) save.onlineSecondsToday = 0
    if (!save.onlineClaimed) save.onlineClaimed = []
    if (save.signInDay == null) save.signInDay = 0
    return false
  }
  save.dailyKey = key
  save.dailyCounters = {}
  save.onlineSecondsToday = 0
  save.onlineClaimed = []
  save.dailyKills = 0
  save.dailyDone = false
  return true
}

export function dailyCount(save: PersistState, id: string): number {
  return save.dailyCounters?.[id] ?? 0
}

export function bumpDaily(save: PersistState, id: string, n = 1): void {
  ensureDaily(save)
  save.dailyCounters = { ...(save.dailyCounters ?? {}), [id]: dailyCount(save, id) + n }
}

export function eventUnlocked(save: PersistState, row: EventRow): { ok: boolean; reason: string } {
  if (row.level !== '不限' && save.level < row.level) return { ok: false, reason: `需達 ${row.level} 級` }
  if (row.action === 'chests' && !isChestHour()) return { ok: false, reason: '尚未到天降寶箱時段' }
  if (row.action === 'double' && !isDoubleExpHour()) return { ok: false, reason: '尚未到雙倍收益時段' }
  if (row.action === 'worldboss' && !isWorldBossHour()) return { ok: false, reason: '尚未到世界首領時段' }
  if (row.times !== '不限' && dailyCount(save, row.id) >= row.times) return { ok: false, reason: '今日次數已用完' }
  if (row.action === 'daily' && save.dailyDone) return { ok: false, reason: '今日懸賞已完成' }
  return { ok: true, reason: '' }
}

export function eventsNeedDot(save: PersistState): boolean {
  ensureDaily(save)
  if (save.signInClaimedKey !== save.dailyKey) return true
  const online = save.onlineSecondsToday ?? 0
  const claimed = save.onlineClaimed ?? []
  if (ONLINE_MILESTONES.some((m) => online >= m.sec && !claimed.includes(m.sec))) return true
  return TODAY_EVENTS.some((row) => eventUnlocked(save, row).ok && row.times !== '不限')
}
