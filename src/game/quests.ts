import { totalMeridian } from './formulas'
import type { PersistState } from './types'

export interface QuestDef {
  id: string
  title: string
  desc: string
  need: number
  gold: number
  qi: number
  xiuwei: number
  progress: (save: PersistState, bestCombo: number) => number
}

export interface QuestView {
  id: string
  title: string
  desc: string
  progress: number
  need: number
  done: boolean
  claimed: boolean
  reward: string
}

export const QUESTS: QuestDef[] = [
  {
    id: 'first-blood',
    title: '初試鋒芒',
    desc: '斬敵八人，踏穩江湖第一步。',
    need: 8,
    gold: 60,
    qi: 8,
    xiuwei: 4,
    progress: (s) => s.kills,
  },
  {
    id: 'combo-ten',
    title: '十連斬勢',
    desc: '連斬達十，刀劍方有鋒芒。',
    need: 10,
    gold: 80,
    qi: 10,
    xiuwei: 6,
    progress: (_s, best) => best,
  },
  {
    id: 'level-five',
    title: '小有所成',
    desc: '修為精進，升至五級。',
    need: 5,
    gold: 100,
    qi: 12,
    xiuwei: 8,
    progress: (s) => s.level,
  },
  {
    id: 'qinggong',
    title: '輕功初成',
    desc: '參悟第二重輕功心法。',
    need: 1,
    gold: 90,
    qi: 10,
    xiuwei: 10,
    progress: (s) => s.qinggongTier,
  },
  {
    id: 'mount-up',
    title: '騎戰江湖',
    desc: '坐騎進階一次，縱馬踏陣。',
    need: 1,
    gold: 120,
    qi: 12,
    xiuwei: 8,
    progress: (s) => s.mountTier,
  },
  {
    id: 'meridian',
    title: '經脈初通',
    desc: '貫通任一經脈穴位。',
    need: 1,
    gold: 80,
    qi: 16,
    xiuwei: 8,
    progress: (s) => totalMeridian(s),
  },
  {
    id: 'first-boss',
    title: '伏魔衛道',
    desc: '擊敗一名地圖魔頭。',
    need: 1,
    gold: 160,
    qi: 18,
    xiuwei: 12,
    progress: (s) => s.bosses,
  },
  {
    id: 'desert',
    title: '大漠孤煙',
    desc: '升至五級，開啟大漠。',
    need: 5,
    gold: 100,
    qi: 10,
    xiuwei: 6,
    progress: (s) => s.level,
  },
  {
    id: 'enhance',
    title: '百鍊成鋒',
    desc: '將任意裝備強化至 +1。',
    need: 1,
    gold: 70,
    qi: 8,
    xiuwei: 4,
    progress: (s) =>
      Math.max(
        0,
        ...Object.values(s.equipment).map((it) => it?.enhance ?? 0),
        ...s.inventory.map((it) => it.enhance),
      ),
  },
  {
    id: 'altar',
    title: '玄冥問道',
    desc: '升至十五級，得入祭壇。',
    need: 15,
    gold: 240,
    qi: 24,
    xiuwei: 18,
    progress: (s) => s.level,
  },
]

export function questViews(save: PersistState, bestCombo: number): QuestView[] {
  const claimed = new Set(save.claimedQuests ?? [])
  return QUESTS.map((q) => {
    const progress = Math.min(q.need, q.progress(save, bestCombo))
    return {
      id: q.id,
      title: q.title,
      desc: q.desc,
      progress,
      need: q.need,
      done: progress >= q.need,
      claimed: claimed.has(q.id),
      reward: `銅幣${q.gold} 真氣${q.qi} 修為${q.xiuwei}`,
    }
  })
}

export function claimQuest(save: PersistState, id: string, bestCombo: number): QuestDef | null {
  const def = QUESTS.find((q) => q.id === id)
  if (!def) return null
  if ((save.claimedQuests ?? []).includes(id)) return null
  if (def.progress(save, bestCombo) < def.need) return null
  save.claimedQuests = [...(save.claimedQuests ?? []), id]
  save.gold += def.gold
  save.qi += def.qi
  save.xiuwei += def.xiuwei
  return def
}

export function titleBadge(save: PersistState): string {
  if (save.level >= 15 || save.realm === 'dazongshi' || save.realm === 'zongshi') return '【無雙戰神】'
  if (save.level >= 5 || save.realm === 'xiantian') return '【青鋒劍客】'
  return '【初入江湖】'
}
