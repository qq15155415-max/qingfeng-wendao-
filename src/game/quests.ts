import { MAPS } from './data'
import { layoutOf } from './world'
import type { DialogueState, MapId, NpcActor, PersistState, QuestHud, QuestKind } from './types'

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
    desc: '回青雲村向村長覆命，領取第一匹戰馬坐騎。',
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
]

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
    ...save.inventory.map((it) => it.enhance),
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
  if (step > 10) {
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
      step: 11,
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
  if (step > 10) {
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
  } else {
    lines.push('江湖事，我略知一二。有懸賞、有傳聞，少俠但問無妨。')
  }

  if (step > 10) {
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
  }
}

function acceptLine(def: MainQuestDef): string {
  if (def.step === 1) return '初入江湖，先收下這柄兵器與盤纏，再去村外歷練。'
  if (def.step === 3) return '山賊已除，本村上下感念。這匹棗紅駿馬，便贈予少俠。'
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
  if ((save.mainQuest ?? 1) > 10 || save.level >= 15 || save.realm === 'dazongshi' || save.realm === 'zongshi') {
    return '【無雙戰神】'
  }
  if ((save.mainQuest ?? 1) >= 6 || save.level >= 5 || save.realm === 'xiantian') return '【青鋒劍客】'
  return '【初入江湖】'
}

export function autoPathTarget(save: PersistState): { mapId: MapId; x: number; y: number; label: string } | null {
  const step = save.mainQuest ?? 1
  if (step > 10) {
    const layout = layoutOf(save.mapId)
    const camp = layout.camps[0]
    if (!camp) return null
    return { mapId: save.mapId, x: camp.x, y: camp.y, label: camp.name }
  }
  const def = currentMain(save)
  if (!def) return null
  const layout = layoutOf(def.mapId)
  if (!save.questAccepted || def.kind === 'talk') {
    const npc = layoutOf(save.mapId === def.mapId ? save.mapId : def.mapId).npcs.find((n) =>
      def.giver === 'chief' ? n.role === 'chief' : def.giver === 'smith' ? n.role === 'smith' : def.giver === 'tamer' ? n.role === 'mount' : n.role === 'lore' || n.role === 'daily',
    )
    const home = layoutOf(def.mapId)
    const giver = home.npcs.find((n) =>
      def.giver === 'chief' ? n.role === 'chief' : def.giver === 'smith' ? n.role === 'smith' : def.giver === 'tamer' ? n.role === 'mount' : n.role === 'lore' || n.role === 'daily',
    )
    const target = save.mapId === def.mapId ? npc ?? giver : giver
    if (!target) return { mapId: def.mapId, x: home.spawnX, y: home.spawnY, label: def.title }
    return { mapId: def.mapId, x: target.x, y: target.y, label: target.name }
  }
  if (isQuestDone(save, def)) {
    const turnLayout = layoutOf(
      def.turnIn.startsWith('desert')
        ? 'desert'
        : def.turnIn.startsWith('frost')
          ? 'frost'
          : def.turnIn.startsWith('altar')
            ? 'altar'
            : def.mapId === 'bamboo' || def.step === 8
              ? save.mapId === 'bamboo'
                ? 'bamboo'
                : def.mapId
              : def.mapId,
    )
    const npc = turnLayout.npcs.find((n) => n.id === def.turnIn || (def.turnIn === 'chief' && n.role === 'chief') || (def.turnIn === 'smith' && n.role === 'smith') || (def.turnIn === 'tamer' && n.role === 'mount'))
    if (npc) return { mapId: turnLayout === layoutOf('bamboo') && def.turnIn === 'chief' ? 'bamboo' : npc.id.startsWith('desert') ? 'desert' : npc.id.startsWith('frost') ? 'frost' : npc.id.startsWith('altar') ? 'altar' : def.mapId, x: npc.x, y: npc.y, label: npc.name }
  }
  if (def.kind === 'kill' && def.campId) {
    const camp = layout.camps.find((c) => c.id === def.campId)
    if (camp) return { mapId: def.mapId, x: camp.x, y: camp.y, label: camp.name }
  }
  if (def.kind === 'boss') {
    return { mapId: def.mapId, x: layout.boss.x, y: layout.boss.y, label: layout.boss.name }
  }
  if (def.kind === 'enhance') {
    const smith = layoutOf('bamboo').npcs.find((n) => n.role === 'smith')
    if (smith) return { mapId: 'bamboo', x: smith.x, y: smith.y, label: smith.name }
  }
  if (def.kind === 'upgrade') {
    const tamer = layoutOf(save.mapId).npcs.find((n) => n.role === 'mount') ?? layoutOf('bamboo').npcs.find((n) => n.role === 'mount')
    if (tamer) return { mapId: save.mapId, x: tamer.x, y: tamer.y, label: tamer.name }
  }
  return { mapId: def.mapId, x: layout.spawnX, y: layout.spawnY, label: def.title }
}
