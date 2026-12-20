import { MAP_LINKS, MAP_ORDER, MAPS } from './data'
import { layoutOf } from './world'
import type { DialogueState, MapId, NpcActor, NpcDef, PersistState, QuestHud, QuestKind } from './types'

export interface MainQuestDef {
  step: number
  id: string
  title: string
  desc: string
  kind: QuestKind
  need: number
  giver: string
  turnIn: string
  mapId: MapId
  campId?: string
  mobName?: string
  gold: number
  qi: number
  xiuwei: number
  exp: number
}

export const MAIN_QUESTS: MainQuestDef[] = [
  {
    step: 1,
    id: 'mq-1',
    title: '拜訪青雲村長',
    desc: '前往青雲村，向村長領取新手兵器與盤纏。',
    kind: 'talk',
    need: 1,
    giver: 'chief',
    turnIn: 'chief',
    mapId: 'bamboo',
    gold: 120,
    qi: 10,
    xiuwei: 6,
    exp: 30,
  },
  {
    step: 2,
    id: 'mq-2',
    title: '清理山賊營地',
    desc: '前往山賊營地，擊殺五名落草山賊。',
    kind: 'kill',
    need: 5,
    giver: 'chief',
    turnIn: 'chief',
    mapId: 'bamboo',
    campId: 'bandit',
    mobName: '落草山賊',
    gold: 80,
    qi: 12,
    xiuwei: 8,
    exp: 60,
  },
  {
    step: 3,
    id: 'mq-3',
    title: '向村長覆命',
    desc: '回青雲城向村長覆命，領取坐騎鞍韉與犒賞。',
    kind: 'talk',
    need: 1,
    giver: 'chief',
    turnIn: 'chief',
    mapId: 'bamboo',
    gold: 60,
    qi: 10,
    xiuwei: 8,
    exp: 40,
  },
  {
    step: 4,
    id: 'mq-4',
    title: '碧鱗蛇澤',
    desc: '騎馬前往碧鱗蛇澤，擊殺六條碧鱗妖蛇並收集蛇膽。',
    kind: 'kill',
    need: 6,
    giver: 'chief',
    turnIn: 'chief',
    mapId: 'bamboo',
    campId: 'serpent',
    mobName: '碧鱗妖蛇',
    gold: 110,
    qi: 14,
    xiuwei: 10,
    exp: 90,
  },
  {
    step: 5,
    id: 'mq-5',
    title: '百鍊初成',
    desc: '拜訪鍛造師・鐵山，將任意裝備強化至 +1。',
    kind: 'enhance',
    need: 1,
    giver: 'smith',
    turnIn: 'smith',
    mapId: 'bamboo',
    gold: 90,
    qi: 10,
    xiuwei: 8,
    exp: 50,
  },
  {
    step: 6,
    id: 'mq-6',
    title: '竹林鎮守',
    desc: '挑戰竹林鎮守 Boss，並拾取掉落裝備。',
    kind: 'boss',
    need: 1,
    giver: 'chief',
    turnIn: 'chief',
    mapId: 'bamboo',
    gold: 180,
    qi: 20,
    xiuwei: 14,
    exp: 140,
  },
  {
    step: 7,
    id: 'mq-7',
    title: '大漠孤煙',
    desc: '穿過傳送陣前往大漠孤煙，擊殺六名荒漠石衛。',
    kind: 'kill',
    need: 6,
    giver: 'chief',
    turnIn: 'desert-chief',
    mapId: 'desert',
    campId: 'golem',
    mobName: '荒漠石衛',
    gold: 160,
    qi: 18,
    xiuwei: 12,
    exp: 160,
  },
  {
    step: 8,
    id: 'mq-8',
    title: '坐騎或經脈',
    desc: '進階坐騎一次，或打通任督經脈一重。',
    kind: 'upgrade',
    need: 1,
    giver: 'tamer',
    turnIn: 'tamer',
    mapId: 'bamboo',
    gold: 140,
    qi: 16,
    xiuwei: 16,
    exp: 80,
  },
  {
    step: 9,
    id: 'mq-9',
    title: '寒潭妖將',
    desc: '前往寒潭絕壁，討伐寒潭妖將。',
    kind: 'boss',
    need: 1,
    giver: 'lore',
    turnIn: 'frost-chief',
    mapId: 'frost',
    gold: 220,
    qi: 22,
    xiuwei: 18,
    exp: 200,
  },
  {
    step: 10,
    id: 'mq-10',
    title: '鎮殿魔王',
    desc: '決戰玄冥祭壇鎮殿魔王。其後可向百曉生接日常除魔懸賞。',
    kind: 'boss',
    need: 1,
    giver: 'lore',
    turnIn: 'altar-lore',
    mapId: 'altar',
    gold: 360,
    qi: 30,
    xiuwei: 24,
    exp: 280,
  },
  {
    step: 11,
    id: 'mq-11',
    title: '江南桃花渡',
    desc: '穿過傳送陣前往江南桃花渡，擊殺六名太湖水賊。',
    kind: 'kill',
    need: 6,
    giver: 'lore',
    turnIn: 'peach-chief',
    mapId: 'peach',
    campId: 'bandit',
    mobName: '太湖水賊',
    gold: 280,
    qi: 24,
    xiuwei: 20,
    exp: 260,
  },
  {
    step: 12,
    id: 'mq-12',
    title: '血手浪人',
    desc: '於桃花渡碼頭討伐血手浪人。',
    kind: 'boss',
    need: 1,
    giver: 'peach-chief',
    turnIn: 'peach-chief',
    mapId: 'peach',
    gold: 340,
    qi: 28,
    xiuwei: 22,
    exp: 320,
  },
  {
    step: 13,
    id: 'mq-13',
    title: '翠竹劍谷',
    desc: '前往翠竹劍谷，擊殺六名劍谷叛徒。',
    kind: 'kill',
    need: 6,
    giver: 'peach-chief',
    turnIn: 'valley-chief',
    mapId: 'valley',
    campId: 'bandit',
    mobName: '劍谷叛徒',
    gold: 380,
    qi: 30,
    xiuwei: 24,
    exp: 360,
  },
  {
    step: 14,
    id: 'mq-14',
    title: '獨孤劍魔',
    desc: '於太極劍坪挑戰獨孤劍魔。',
    kind: 'boss',
    need: 1,
    giver: 'valley-chief',
    turnIn: 'valley-chief',
    mapId: 'valley',
    gold: 460,
    qi: 34,
    xiuwei: 28,
    exp: 420,
  },
  {
    step: 15,
    id: 'mq-15',
    title: '昆侖雪嶺',
    desc: '登上昆侖雪嶺，擊殺六頭雪域妖狼。',
    kind: 'kill',
    need: 6,
    giver: 'valley-chief',
    turnIn: 'kunlun-chief',
    mapId: 'kunlun',
    campId: 'bandit',
    mobName: '雪域妖狼',
    gold: 520,
    qi: 38,
    xiuwei: 32,
    exp: 480,
  },
  {
    step: 16,
    id: 'mq-16',
    title: '玄冰教主',
    desc: '決戰昆侖雪嶺玄冰教主。其後可接日常除魔懸賞。',
    kind: 'boss',
    need: 1,
    giver: 'kunlun-chief',
    turnIn: 'kunlun-lore',
    mapId: 'kunlun',
    gold: 680,
    qi: 46,
    xiuwei: 40,
    exp: 620,
  },
]

export const MAIN_QUEST_END = 16

export const DAILY_QUEST = {
  id: 'daily-hunt',
  title: '日常除魔懸賞',
  desc: '於當前地圖任意營地斬妖八名。',
  need: 8,
  gold: 90,
  qi: 12,
  xiuwei: 8,
  exp: 70,
}

export function currentMain(save: PersistState): MainQuestDef | null {
  const step = save.mainQuest ?? 1
  return MAIN_QUESTS.find((q) => q.step === step) ?? null
}

export function maxEnhance(save: PersistState): number {
  return Math.max(
    0,
    ...Object.values(save.equipment).map((it) => it?.enhance ?? 0),
    ...save.inventory.filter((it) => it.kind !== 'skillbook').map((it) => it.enhance),
  )
}

export function questProgress(save: PersistState, def: MainQuestDef): number {
  if (def.kind === 'talk') return save.questAccepted ? 1 : 0
  if (def.kind === 'kill') {
    if (def.step === 4) return Math.min(def.need, Math.max(save.questKills ?? 0, save.snakeGalls ?? 0))
    return Math.min(def.need, save.questKills ?? 0)
  }
  if (def.kind === 'enhance') return maxEnhance(save) >= 1 ? 1 : 0
  if (def.kind === 'boss') {
    if (def.step === 6) return (save.questKills ?? 0) >= 1 && save.questLooted ? 1 : save.questKills ?? 0
    return Math.min(1, save.questKills ?? 0)
  }
  if (def.kind === 'upgrade') {
    const mountOk = (save.mountTier ?? 0) >= 1
    const merOk = (save.meridians.ren ?? 0) >= 1 && (save.meridians.du ?? 0) >= 1
    return mountOk || merOk ? 1 : 0
  }
  return 0
}

export function isQuestDone(save: PersistState, def: MainQuestDef): boolean {
  if (!save.questAccepted && def.kind !== 'talk') return false
  if (def.kind === 'talk') return !!save.questAccepted
  return questProgress(save, def) >= def.need
}

export function questViews(save: PersistState): QuestHud[] {
  const views: QuestHud[] = []
  const step = save.mainQuest ?? 1
  for (const def of MAIN_QUESTS) {
    const claimed = step > def.step
    const active = step === def.step
    const progress = claimed ? def.need : active ? questProgress(save, def) : 0
    views.push({
      id: def.id,
      title: `${def.step}. ${def.title}`,
      desc: def.desc,
      progress,
      need: def.need,
      done: claimed || (active && isQuestDone(save, def)),
      claimed,
      accepted: claimed || (active && !!save.questAccepted),
      reward: `經驗${def.exp} 銅幣${def.gold} 真氣${def.qi} 修為${def.xiuwei}`,
      kind: def.kind,
      step: def.step,
    })
  }
  if (step > MAIN_QUEST_END) {
    const kills = save.dailyKills ?? 0
    views.push({
      id: DAILY_QUEST.id,
      title: DAILY_QUEST.title,
      desc: DAILY_QUEST.desc,
      progress: Math.min(DAILY_QUEST.need, kills),
      need: DAILY_QUEST.need,
      done: kills >= DAILY_QUEST.need,
      claimed: !!save.dailyDone,
      accepted: true,
      reward: `經驗${DAILY_QUEST.exp} 銅幣${DAILY_QUEST.gold} 真氣${DAILY_QUEST.qi}`,
      kind: 'daily',
      step: MAIN_QUEST_END + 1,
    })
  }
  return views
}

export function activeQuestHud(save: PersistState): QuestHud | null {
  return questViews(save).find((q) => !q.claimed) ?? null
}

export function npcMark(save: PersistState, npc: NpcActor): '' | '!' | '?' {
  const def = currentMain(save)
  const step = save.mainQuest ?? 1
  if (step > MAIN_QUEST_END) {
    if (npc.role === 'daily' || npc.role === 'lore') {
      if ((save.dailyKills ?? 0) >= DAILY_QUEST.need && !save.dailyDone) return '?'
      if (save.dailyDone) return '!'
    }
    return ''
  }
  if (!def) return ''
  const done = isQuestDone(save, def)
  if (done && matchesNpc(npc, def.turnIn, save.mapId)) return '?'
  if (!save.questAccepted && matchesNpc(npc, def.giver, save.mapId)) return '!'
  if (def.kind === 'enhance' && npc.role === 'smith' && save.questAccepted && !done) return '!'
  if (def.kind === 'upgrade' && npc.role === 'mount' && save.questAccepted && !done) return '!'
  return ''
}

function matchesNpc(npc: NpcActor, key: string, mapId: MapId): boolean {
  if (npc.id === key) return true
  if (key === 'chief' && npc.role === 'chief' && mapId === 'bamboo') return true
  if (key === 'smith' && npc.role === 'smith') return true
  if (key === 'tamer' && npc.role === 'mount') return true
  if (key === 'lore' && (npc.role === 'lore' || npc.role === 'daily')) return true
  if (key.endsWith('-chief') && npc.id === key) return true
  if (key.endsWith('-lore') && npc.id === key) return true
  return false
}

export function dialogueFor(save: PersistState, npc: NpcActor): DialogueState {
  const def = currentMain(save)
  const step = save.mainQuest ?? 1
  const lines: string[] = []
  let questTitle = ''
  let questDesc = ''
  let progress = ''
  let reward = ''
  let canAccept = false
  let canTurnIn = false

  if (npc.role === 'chief') {
    lines.push(`少俠遠道而來，${MAPS[save.mapId].name}並不安寧。`)
  } else if (npc.role === 'smith') {
    lines.push('刀劍要利，先得過我這爐火。強化石與銅幣備齊，便可開爐。')
  } else if (npc.role === 'mount') {
    lines.push('良駒通人性。餵下進階丹，或可脫胎換骨。')
  } else if (npc.role === 'escort') {
    lines.push('鏢車已備。刷新鏢旗可換更高成色，護送至大漠黃沙鏢局便可領賞。')
  } else {
    lines.push('江湖事，我略知一二。有懸賞、有傳聞，少俠但問無妨。')
  }

  if (step > MAIN_QUEST_END) {
    if (npc.role === 'daily' || npc.role === 'lore' || npc.role === 'chief') {
      questTitle = DAILY_QUEST.title
      questDesc = DAILY_QUEST.desc
      progress = `${Math.min(DAILY_QUEST.need, save.dailyKills ?? 0)}/${DAILY_QUEST.need}`
      reward = `經驗${DAILY_QUEST.exp} 銅幣${DAILY_QUEST.gold}`
      canTurnIn = (save.dailyKills ?? 0) >= DAILY_QUEST.need && !save.dailyDone
      canAccept = !!save.dailyDone
      if (canTurnIn) lines.push('懸賞已成，領賞去吧。')
      else if (save.dailyDone) lines.push('今日懸賞已了，明日再來。也可再接一輪江湖試煉。')
      else lines.push('魔氛未靖，再斬八名妖邪。')
    }
  } else if (def) {
    const related =
      matchesNpc(npc, def.giver, save.mapId) ||
      matchesNpc(npc, def.turnIn, save.mapId) ||
      (def.kind === 'enhance' && npc.role === 'smith') ||
      (def.kind === 'upgrade' && npc.role === 'mount')
    if (related) {
      questTitle = def.title
      questDesc = def.desc
      progress = `${Math.min(def.need, questProgress(save, def))}/${def.need}`
      reward = `經驗${def.exp} 銅幣${def.gold} 真氣${def.qi} 修為${def.xiuwei}`
      const done = isQuestDone(save, def)
      canTurnIn = done && matchesNpc(npc, def.turnIn, save.mapId)
      canAccept = !save.questAccepted && matchesNpc(npc, def.giver, save.mapId)
      if (canAccept) lines.push(acceptLine(def))
      else if (canTurnIn) lines.push('此事已了，領賞吧。')
      else if (save.questAccepted) lines.push(progressLine(def, save))
    }
  }

  return {
    npcId: npc.id,
    name: npc.name,
    title: npc.title,
    portrait: npc.portrait,
    lines,
    questTitle,
    questDesc,
    progress,
    reward,
    canAccept,
    canTurnIn,
    canEnhanceHint: npc.role === 'smith',
    canShopSkills: npc.role === 'lore' || npc.role === 'daily',
    canEscort: npc.role === 'escort',
  }
}

function acceptLine(def: MainQuestDef): string {
  if (def.step === 1) return '初入江湖，先收下這柄兵器與盤纏，再去村外歷練。'
  if (def.step === 3) return '山賊已除，本城上下感念。青雲駿馬本已備好，再贈少俠一副鞍韉。'
  return def.desc
}

function progressLine(def: MainQuestDef, save: PersistState): string {
  if (def.kind === 'kill') return `尚需斬殺 ${Math.max(0, def.need - (save.questKills ?? 0))} 名${def.mobName ?? '妖邪'}。`
  if (def.kind === 'enhance') return '去鐵山處開爐，將任意裝備強化至 +1。'
  if (def.kind === 'boss') return `前往${layoutOf(def.mapId).boss.name}所在祭壇。`
  if (def.kind === 'upgrade') return '可去馴獸使者處進階坐騎，或自行打通任督二脈。'
  return def.desc
}

export function grantQuestRewards(save: PersistState, def: MainQuestDef): void {
  save.gold += def.gold
  save.qi += def.qi
  save.xiuwei += def.xiuwei
  save.exp += def.exp
}

export function titleBadge(save: PersistState): string {
  if ((save.mainQuest ?? 1) > MAIN_QUEST_END || save.level >= 15 || save.realm === 'dazongshi' || save.realm === 'zongshi') {
    return '【無雙戰神】'
  }
  if ((save.mainQuest ?? 1) >= 6 || save.level >= 5 || save.realm === 'xiantian') return '【青鋒劍客】'
  return '【初入江湖】'
}

export type AutoQuestPhase =
  | 'accept'
  | 'kill'
  | 'boss'
  | 'enhance'
  | 'upgrade'
  | 'turnin'
  | 'daily-hunt'
  | 'daily-turnin'
  | 'daily-accept'

export interface AutoQuestPlan {
  phase: AutoQuestPhase
  mapId: MapId
  x: number
  y: number
  label: string
  status: string
  npcKey?: string
  campId?: string
  mobName?: string
}

export function nextMapHop(from: MapId, to: MapId): MapId {
  if (from === to) return from
  const queue: MapId[] = [from]
  const prev = new Map<MapId, MapId | null>([[from, null]])
  while (queue.length) {
    const cur = queue.shift()!
    for (const next of MAP_LINKS[cur] ?? []) {
      if (prev.has(next)) continue
      prev.set(next, cur)
      if (next === to) {
        let hop = to
        let parent = prev.get(hop) ?? from
        while (parent && parent !== from) {
          hop = parent
          parent = prev.get(hop) ?? from
        }
        return hop
      }
      queue.push(next)
    }
  }
  const a = MAP_ORDER.indexOf(from)
  const b = MAP_ORDER.indexOf(to)
  if (a < 0 || b < 0 || a === b) return from
  return MAP_ORDER[a + Math.sign(b - a)] ?? from
}

export function npcMatchesKey(npc: { id: string; role: NpcActor['role'] }, key: string): boolean {
  if (npc.id === key) return true
  if (key === 'chief' && npc.role === 'chief') return true
  if (key === 'smith' && npc.role === 'smith') return true
  if (key === 'tamer' && npc.role === 'mount') return true
  if (key === 'lore' && (npc.role === 'lore' || npc.role === 'daily')) return true
  if (key === 'daily' && (npc.role === 'daily' || npc.role === 'lore' || npc.role === 'chief')) return true
  return false
}

export function requiredTurnInMap(def: MainQuestDef): MapId | null {
  if (def.turnIn.startsWith('desert')) return 'desert'
  if (def.turnIn.startsWith('frost')) return 'frost'
  if (def.turnIn.startsWith('altar')) return 'altar'
  if (def.turnIn.startsWith('peach')) return 'peach'
  if (def.turnIn.startsWith('valley')) return 'valley'
  if (def.turnIn.startsWith('kunlun')) return 'kunlun'
  if (def.turnIn.startsWith('grove')) return 'grove'
  if (def.turnIn === 'chief' || def.turnIn === 'smith' || def.turnIn === 'tamer') return 'bamboo'
  return def.mapId
}

export function findNpcOnMap(mapId: MapId, key: string): NpcDef | undefined {
  return layoutOf(mapId).npcs.find((n) => npcMatchesKey(n, key) || n.id === key)
}

export function resolveNpcTarget(
  save: PersistState,
  key: string,
  lockedMap?: MapId | null,
): { mapId: MapId; npc: NpcDef } | null {
  if (lockedMap) {
    const npc = findNpcOnMap(lockedMap, key)
    return npc ? { mapId: lockedMap, npc } : null
  }
  const here = findNpcOnMap(save.mapId, key)
  if (here) return { mapId: save.mapId, npc: here }
  for (const mapId of MAP_ORDER) {
    const npc = findNpcOnMap(mapId, key)
    if (npc) return { mapId, npc }
  }
  return null
}

function giverKey(def: MainQuestDef): string {
  return def.giver
}

function campOnMap(mapId: MapId, campId?: string) {
  const layout = layoutOf(mapId)
  return (campId ? layout.camps.find((c) => c.id === campId) : null) ?? layout.camps[0] ?? null
}

export function autoQuestPlan(save: PersistState): AutoQuestPlan | null {
  const step = save.mainQuest ?? 1
  if (step > MAIN_QUEST_END) {
    const kills = save.dailyKills ?? 0
    if (save.dailyDone) {
      const npc = resolveNpcTarget(save, 'daily')
      if (!npc) return null
      return {
        phase: 'daily-accept',
        mapId: npc.mapId,
        x: npc.npc.x,
        y: npc.npc.y,
        label: npc.npc.name,
        npcKey: 'daily',
        status: `自動任務 · 接取懸賞 · ${npc.npc.name}`,
      }
    }
    if (kills >= DAILY_QUEST.need) {
      const npc = resolveNpcTarget(save, 'daily')
      if (!npc) return null
      return {
        phase: 'daily-turnin',
        mapId: npc.mapId,
        x: npc.npc.x,
        y: npc.npc.y,
        label: npc.npc.name,
        npcKey: 'daily',
        status: `自動任務 · 交付懸賞 · ${npc.npc.name}`,
      }
    }
    const camp = campOnMap(save.mapId)
    if (!camp) return null
    return {
      phase: 'daily-hunt',
      mapId: save.mapId,
      x: camp.x,
      y: camp.y,
      label: camp.name,
      campId: camp.id,
      status: `自動任務 · 日常除魔 ${Math.min(DAILY_QUEST.need, kills)}/${DAILY_QUEST.need}`,
    }
  }

  const def = currentMain(save)
  if (!def) return null

  if (!save.questAccepted) {
    const locked = def.giver === 'chief' || def.giver === 'smith' || def.giver === 'tamer' || def.giver === 'lore' ? null : def.mapId
    const npc = resolveNpcTarget(save, giverKey(def), locked)
    if (!npc) return null
    return {
      phase: 'accept',
      mapId: npc.mapId,
      x: npc.npc.x,
      y: npc.npc.y,
      label: npc.npc.name,
      npcKey: def.giver,
      status: `自動任務 · 接取 · ${npc.npc.name}`,
    }
  }

  if (isQuestDone(save, def) || def.kind === 'talk') {
    const locked = requiredTurnInMap(def)
    const npc = resolveNpcTarget(save, def.turnIn, locked)
    if (!npc) return null
    return {
      phase: 'turnin',
      mapId: npc.mapId,
      x: npc.npc.x,
      y: npc.npc.y,
      label: npc.npc.name,
      npcKey: def.turnIn,
      status: `自動任務 · 交付 · ${npc.npc.name}`,
    }
  }

  if (def.kind === 'kill') {
    const camp = campOnMap(def.mapId, def.campId)
    const progress = questProgress(save, def)
    if (!camp) return null
    return {
      phase: 'kill',
      mapId: def.mapId,
      x: camp.x,
      y: camp.y,
      label: camp.name,
      campId: camp.id,
      mobName: def.mobName,
      status: `自動任務 · 擊殺${def.mobName ?? '妖邪'} ${progress}/${def.need}`,
    }
  }

  if (def.kind === 'boss') {
    const layout = layoutOf(def.mapId)
    const killed = (save.questKills ?? 0) >= 1
    const needLoot = def.step === 6 && killed && !save.questLooted
    return {
      phase: 'boss',
      mapId: def.mapId,
      x: layout.boss.x,
      y: layout.boss.y,
      label: layout.boss.name,
      status: needLoot
        ? '自動任務 · 拾取鎮守掉落'
        : killed
          ? '自動任務 · 返回交付任務'
          : `自動任務 · 討伐${layout.boss.name}`,
    }
  }

  if (def.kind === 'enhance') {
    const npc = resolveNpcTarget(save, 'smith', 'bamboo')
    if (!npc) return null
    return {
      phase: 'enhance',
      mapId: npc.mapId,
      x: npc.npc.x,
      y: npc.npc.y,
      label: npc.npc.name,
      npcKey: 'smith',
      status: '自動任務 · 強化裝備 · 鐵山',
    }
  }

  if (def.kind === 'upgrade') {
    const npc = resolveNpcTarget(save, 'tamer')
    if (!npc) return null
    return {
      phase: 'upgrade',
      mapId: npc.mapId,
      x: npc.npc.x,
      y: npc.npc.y,
      label: npc.npc.name,
      npcKey: 'tamer',
      status: '自動任務 · 坐騎／經脈修行',
    }
  }

  const layout = layoutOf(def.mapId)
  return {
    phase: 'accept',
    mapId: def.mapId,
    x: layout.spawnX,
    y: layout.spawnY,
    label: def.title,
    status: `自動任務 · ${def.title}`,
  }
}

export function autoPathTarget(save: PersistState): { mapId: MapId; x: number; y: number; label: string } | null {
  const plan = autoQuestPlan(save)
  if (!plan) return null
  return { mapId: plan.mapId, x: plan.x, y: plan.y, label: plan.label }
}
