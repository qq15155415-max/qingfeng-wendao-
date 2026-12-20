import { MAP_LINKS, MAPS, WORLD_H, WORLD_SCALE_X, WORLD_SCALE_Y, WORLD_W } from './data'
import type { MapId, MapLayout, NpcDef, PortalDef } from './types'

function sx(x: number): number {
  return Math.round(x * WORLD_SCALE_X)
}
function sy(y: number): number {
  return Math.round(y * WORLD_SCALE_Y)
}

function scaleNpc(n: NpcDef): NpcDef {
  return { ...n, x: sx(n.x), y: sy(n.y) }
}

const BAMBOO_NPCS: NpcDef[] = [
  {
    id: 'chief',
    name: '青雲村長',
    title: '青雲城',
    x: 1308,
    y: 584,
    portrait: 'portraits/portrait_qinglian.webp',
    role: 'chief',
    sect: 'qinglian',
  },
  {
    id: 'smith',
    name: '鍛造師・鐵山',
    title: '百鍊坊',
    x: 1634,
    y: 746,
    portrait: 'portraits/portrait_xuanyang.webp',
    role: 'smith',
    sect: 'xuanyang',
  },
  {
    id: 'tamer',
    name: '馴獸使者',
    title: '馬廄',
    x: 746,
    y: 934,
    portrait: 'portraits/portrait_hanshuang.webp',
    role: 'mount',
    sect: 'hanshuang',
  },
  {
    id: 'lore',
    name: '江湖百曉生',
    title: '說書人',
    x: 724,
    y: 584,
    portrait: 'portraits/portrait_cangming.webp',
    role: 'lore',
    sect: 'cangming',
  },
  {
    id: 'escort',
    name: '總鏢頭・鎮遠',
    title: '青雲鏢局',
    x: 1494,
    y: 980,
    portrait: 'portraits/portrait_xuanyang.webp',
    role: 'escort',
    sect: 'xuanyang',
  },
]

function villageNpcs(prefix: string, ox: number, oy: number, chiefName: string): NpcDef[] {
  return [
    {
      id: `${prefix}-chief`,
      name: chiefName,
      title: '驛丞',
      x: ox,
      y: oy,
      portrait: 'portraits/portrait_qinglian.webp',
      role: 'chief',
      sect: 'qinglian',
    },
    {
      id: `${prefix}-smith`,
      name: '鍛造師・鐵山',
      title: '隨營鐵匠',
      x: ox + 110,
      y: oy + 52,
      portrait: 'portraits/portrait_xuanyang.webp',
      role: 'smith',
      sect: 'xuanyang',
    },
    {
      id: `${prefix}-tamer`,
      name: '馴獸使者',
      title: '馬廄',
      x: ox - 78,
      y: oy + 78,
      portrait: 'portraits/portrait_hanshuang.webp',
      role: 'mount',
      sect: 'hanshuang',
    },
    {
      id: `${prefix}-lore`,
      name: '江湖百曉生',
      title: '說書人',
      x: ox + 64,
      y: oy + 128,
      portrait: 'portraits/portrait_cangming.webp',
      role: prefix === 'altar' ? 'daily' : 'lore',
      sect: 'cangming',
    },
    ...(prefix === 'desert'
      ? [
          {
            id: 'desert-escort',
            name: '鏢局掌櫃',
            title: '黃沙鏢局',
            x: ox + 148,
            y: oy - 36,
            portrait: 'portraits/portrait_xuanyang.webp',
            role: 'escort' as const,
            sect: 'xuanyang' as const,
          },
        ]
      : []),
  ]
}

function portals(list: PortalDef[]): PortalDef[] {
  return list
}

function scaleLayout(layout: MapLayout): MapLayout {
  return {
    ...layout,
    spawnX: sx(layout.spawnX),
    spawnY: sy(layout.spawnY),
    zones: layout.zones.map((z) => ({ ...z, x: sx(z.x), y: sy(z.y), radius: Math.round(z.radius * WORLD_SCALE_X) })),
    camps: layout.camps.map((c) => ({ ...c, x: sx(c.x), y: sy(c.y), radius: Math.round(c.radius * WORLD_SCALE_X) })),
    roads: layout.roads.map((road) => road.map((p) => ({ x: sx(p.x), y: sy(p.y) }))),
    boss: { ...layout.boss, x: sx(layout.boss.x), y: sy(layout.boss.y) },
    npcs: layout.npcs.map(scaleNpc),
    portals: layout.portals.map((p) => ({ ...p, x: sx(p.x), y: sy(p.y) })),
  }
}

const RAW_LAYOUTS: Record<MapId, MapLayout> = {
  bamboo: {
    spawnX: 1120,
    spawnY: 700,
    safeName: '青雲城',
    zones: [
      { id: 'safe', name: '青雲城', kind: 'safe', x: 1120, y: 700, radius: 280 },
      { id: 'bandit', name: '橋頭刀客', kind: 'camp', x: 430, y: 980, radius: 110 },
      { id: 'serpent', name: '東階蛇影', kind: 'camp', x: 1380, y: 1160, radius: 110 },
      { id: 'golem', name: '北坪石衛', kind: 'camp', x: 1680, y: 560, radius: 100 },
      { id: 'boss', name: '鎮守祭壇', kind: 'boss', x: 1280, y: 400, radius: 140 },
    ],
    camps: [
      { id: 'bandit', name: '橋頭刀客', x: 430, y: 980, radius: 96, count: 14, mobName: '落草山賊', sprite: 'bandit' },
      { id: 'serpent', name: '東階蛇影', x: 1380, y: 1160, radius: 96, count: 15, mobName: '碧鱗妖蛇', sprite: 'serpent' },
      { id: 'golem', name: '北坪石衛', x: 1680, y: 560, radius: 88, count: 14, mobName: '青竹石衛', sprite: 'golem' },
    ],
    npcs: BAMBOO_NPCS,
    portals: portals([
      { id: 'to-desert', x: 1880, y: 700, dest: 'desert', recLevel: 5 },
      { id: 'to-grove', x: 760, y: 980, dest: 'grove', recLevel: 6 },
      { id: 'to-peach', x: 1680, y: 980, dest: 'peach', recLevel: 10 },
    ]),
    roads: [
      [
        { x: 760, y: 980 },
        { x: 960, y: 820 },
        { x: 1120, y: 700 },
      ],
      [
        { x: 1120, y: 700 },
        { x: 1400, y: 820 },
        { x: 1680, y: 980 },
      ],
      [
        { x: 1120, y: 700 },
        { x: 1280, y: 500 },
        { x: 1280, y: 400 },
      ],
    ],
    boss: { name: '竹林鎮守', x: 1280, y: 400 },
  },
  grove: {
    spawnX: 420,
    spawnY: 780,
    safeName: '竹林山門',
    zones: [
      { id: 'safe', name: '竹林山門', kind: 'safe', x: 420, y: 780, radius: 220 },
      { id: 'bandit', name: '竹蔭刀客', kind: 'camp', x: 860, y: 520, radius: 150 },
      { id: 'serpent', name: '青葉蛇窟', kind: 'camp', x: 1480, y: 820, radius: 150 },
      { id: 'golem', name: '竹傀古陣', kind: 'camp', x: 1620, y: 460, radius: 148 },
      { id: 'boss', name: '竹塚劍台', kind: 'boss', x: 1120, y: 400, radius: 160 },
    ],
    camps: [
      { id: 'bandit', name: '竹蔭刀客', x: 860, y: 520, radius: 132, count: 14, mobName: '竹林刀客', sprite: 'bandit' },
      { id: 'serpent', name: '青葉蛇窟', x: 1480, y: 820, radius: 132, count: 15, mobName: '青葉蛇', sprite: 'serpent' },
      { id: 'golem', name: '竹傀古陣', x: 1620, y: 460, radius: 128, count: 14, mobName: '竹傀', sprite: 'golem' },
    ],
    npcs: villageNpcs('grove', 420, 780, '守林道人'),
    portals: portals([
      { id: 'to-bamboo', x: 180, y: 760, dest: 'bamboo', recLevel: 1 },
      { id: 'to-valley', x: 2060, y: 640, dest: 'valley', recLevel: 22 },
    ]),
    roads: [
      [
        { x: 280, y: 900 },
        { x: 640, y: 760 },
        { x: 980, y: 620 },
      ],
    ],
    boss: { name: '竹塚劍魂', x: 1120, y: 400 },
  },
  desert: {
    spawnX: 860,
    spawnY: 680,
    safeName: '黃沙驛站',
    zones: [
      { id: 'safe', name: '黃沙驛站', kind: 'safe', x: 860, y: 680, radius: 220 },
      { id: 'golem', name: '石衛荒原', kind: 'camp', x: 1180, y: 520, radius: 150 },
      { id: 'serpent', name: '沙蠍巢穴', kind: 'camp', x: 1480, y: 760, radius: 150 },
      { id: 'bandit', name: '馬賊營地', kind: 'camp', x: 1560, y: 420, radius: 148 },
      { id: 'boss', name: '蠍王祭壇', kind: 'boss', x: 1760, y: 360, radius: 160 },
    ],
    camps: [
      { id: 'golem', name: '石衛荒原', x: 1180, y: 520, radius: 132, count: 14, mobName: '荒漠石衛', sprite: 'golem' },
      { id: 'serpent', name: '沙蠍巢穴', x: 1480, y: 760, radius: 132, count: 15, mobName: '沙蠍', sprite: 'serpent' },
      { id: 'bandit', name: '馬賊營地', x: 1560, y: 420, radius: 128, count: 14, mobName: '荒原馬賊', sprite: 'bandit' },
    ],
    npcs: villageNpcs('desert', 860, 680, '驛站掌櫃'),
    portals: portals([
      { id: 'to-bamboo', x: 180, y: 640, dest: 'bamboo', recLevel: 1 },
      { id: 'to-frost', x: 2060, y: 640, dest: 'frost', recLevel: 10 },
    ]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
    ],
    boss: { name: '赤沙蠍王', x: 1760, y: 360 },
  },
  frost: {
    spawnX: 1120,
    spawnY: 700,
    safeName: '寒潭棧道',
    zones: [
      { id: 'safe', name: '寒潭棧道', kind: 'safe', x: 1120, y: 700, radius: 200 },
      { id: 'golem', name: '霜甲古陣', kind: 'camp', x: 760, y: 520, radius: 150 },
      { id: 'serpent', name: '寒潭蛟窟', kind: 'camp', x: 1480, y: 760, radius: 150 },
      { id: 'bandit', name: '冰崖刀客', kind: 'camp', x: 1500, y: 460, radius: 148 },
      { id: 'boss', name: '妖將寒壇', kind: 'boss', x: 1120, y: 400, radius: 150 },
    ],
    camps: [
      { id: 'golem', name: '霜甲古陣', x: 760, y: 520, radius: 132, count: 14, mobName: '霜甲衛', sprite: 'golem' },
      { id: 'serpent', name: '寒潭蛟窟', x: 1480, y: 760, radius: 132, count: 15, mobName: '寒潭蛟奴', sprite: 'serpent' },
      { id: 'bandit', name: '冰崖刀客', x: 1500, y: 460, radius: 128, count: 14, mobName: '冰魄刀客', sprite: 'bandit' },
    ],
    npcs: villageNpcs('frost', 1120, 700, '棧道守將'),
    portals: portals([
      { id: 'to-desert', x: 180, y: 640, dest: 'desert', recLevel: 5 },
      { id: 'to-altar', x: 2060, y: 640, dest: 'altar', recLevel: 15 },
      { id: 'to-kunlun', x: 1120, y: 180, dest: 'kunlun', recLevel: 35 },
    ]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
    ],
    boss: { name: '寒潭妖將', x: 1120, y: 400 },
  },
  altar: {
    spawnX: 1120,
    spawnY: 700,
    safeName: '祭壇外圍',
    zones: [
      { id: 'safe', name: '祭壇外圍', kind: 'safe', x: 1120, y: 700, radius: 200 },
      { id: 'golem', name: '傀儡古陣', kind: 'camp', x: 760, y: 520, radius: 150 },
      { id: 'serpent', name: '血符蛇窟', kind: 'camp', x: 1480, y: 760, radius: 150 },
      { id: 'bandit', name: '祭司營地', kind: 'camp', x: 1500, y: 460, radius: 148 },
      { id: 'boss', name: '鎮殿魔壇', kind: 'boss', x: 1120, y: 400, radius: 150 },
    ],
    camps: [
      { id: 'golem', name: '傀儡古陣', x: 760, y: 520, radius: 132, count: 14, mobName: '祭壇傀儡', sprite: 'golem' },
      { id: 'serpent', name: '血符蛇窟', x: 1480, y: 760, radius: 132, count: 16, mobName: '血符妖蛇', sprite: 'serpent' },
      { id: 'bandit', name: '祭司營地', x: 1500, y: 460, radius: 128, count: 15, mobName: '玄冥祭司', sprite: 'bandit' },
    ],
    npcs: villageNpcs('altar', 1120, 700, '守壇道人'),
    portals: portals([{ id: 'to-frost', x: 180, y: 640, dest: 'frost', recLevel: 10 }]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
    ],
    boss: { name: '鎮殿魔王', x: 1120, y: 400 },
  },
  peach: {
    spawnX: 700,
    spawnY: 620,
    safeName: '桃花渡口',
    zones: [
      { id: 'safe', name: '桃花渡口', kind: 'safe', x: 700, y: 620, radius: 240 },
      { id: 'bandit', name: '太湖水寨', kind: 'camp', x: 380, y: 860, radius: 160 },
      { id: 'serpent', name: '畫舫劍奴', kind: 'camp', x: 1180, y: 900, radius: 150 },
      { id: 'golem', name: '石橋伏兵', kind: 'camp', x: 1560, y: 420, radius: 148 },
      { id: 'boss', name: '浪人碼頭', kind: 'boss', x: 1760, y: 760, radius: 160 },
    ],
    camps: [
      { id: 'bandit', name: '太湖水寨', x: 380, y: 860, radius: 140, count: 15, mobName: '太湖水賊', sprite: 'bandit' },
      { id: 'serpent', name: '畫舫劍奴', x: 1180, y: 900, radius: 136, count: 15, mobName: '桃花劍奴', sprite: 'serpent' },
      { id: 'golem', name: '石橋伏兵', x: 1560, y: 420, radius: 128, count: 14, mobName: '桃花劍奴', sprite: 'golem', elite: true },
    ],
    npcs: villageNpcs('peach', 700, 620, '渡口船娘'),
    portals: portals([
      { id: 'to-bamboo', x: 220, y: 600, dest: 'bamboo', recLevel: 1 },
      { id: 'to-valley', x: 2060, y: 380, dest: 'valley', recLevel: 22 },
    ]),
    roads: [
      [
        { x: 320, y: 720 },
        { x: 700, y: 620 },
        { x: 1120, y: 760 },
      ],
      [
        { x: 1120, y: 760 },
        { x: 1560, y: 520 },
        { x: 1960, y: 420 },
      ],
    ],
    boss: { name: '血手浪人', x: 1760, y: 760 },
  },
  valley: {
    spawnX: 460,
    spawnY: 720,
    safeName: '劍谷山門',
    zones: [
      { id: 'safe', name: '劍谷山門', kind: 'safe', x: 460, y: 720, radius: 220 },
      { id: 'bandit', name: '叛徒竹寨', kind: 'camp', x: 720, y: 440, radius: 150 },
      { id: 'golem', name: '劍傀石坪', kind: 'camp', x: 1560, y: 860, radius: 150 },
      { id: 'serpent', name: '溪谷伏兵', kind: 'camp', x: 1780, y: 540, radius: 148 },
      { id: 'boss', name: '太極劍坪', kind: 'boss', x: 1120, y: 640, radius: 170 },
    ],
    camps: [
      { id: 'bandit', name: '叛徒竹寨', x: 720, y: 440, radius: 136, count: 15, mobName: '劍谷叛徒', sprite: 'bandit' },
      { id: 'golem', name: '劍傀石坪', x: 1560, y: 860, radius: 136, count: 15, mobName: '青竹劍傀', sprite: 'golem' },
      { id: 'serpent', name: '溪谷伏兵', x: 1780, y: 540, radius: 128, count: 14, mobName: '劍谷叛徒', sprite: 'serpent', elite: true },
    ],
    npcs: villageNpcs('valley', 460, 720, '劍谷執事'),
    portals: portals([
      { id: 'to-peach', x: 180, y: 760, dest: 'peach', recLevel: 10 },
      { id: 'to-grove', x: 360, y: 300, dest: 'grove', recLevel: 6 },
      { id: 'to-kunlun', x: 2060, y: 340, dest: 'kunlun', recLevel: 35 },
    ]),
    roads: [
      [
        { x: 280, y: 820 },
        { x: 640, y: 720 },
        { x: 1120, y: 640 },
      ],
    ],
    boss: { name: '獨孤劍魔', x: 1120, y: 640 },
  },
  kunlun: {
    spawnX: 1120,
    spawnY: 900,
    safeName: '雪嶺天門',
    zones: [
      { id: 'safe', name: '雪嶺天門', kind: 'safe', x: 1120, y: 900, radius: 220 },
      { id: 'bandit', name: '雪狼坡', kind: 'camp', x: 620, y: 700, radius: 150 },
      { id: 'golem', name: '寒冰護法台', kind: 'camp', x: 1680, y: 700, radius: 150 },
      { id: 'serpent', name: '晶簇雪原', kind: 'camp', x: 700, y: 1040, radius: 148 },
      { id: 'boss', name: '玄冰神殿', kind: 'boss', x: 1120, y: 420, radius: 170 },
    ],
    camps: [
      { id: 'bandit', name: '雪狼坡', x: 620, y: 700, radius: 136, count: 15, mobName: '雪域妖狼', sprite: 'wolf' },
      { id: 'golem', name: '寒冰護法台', x: 1680, y: 700, radius: 136, count: 15, mobName: '寒冰護法', sprite: 'golem' },
      { id: 'serpent', name: '晶簇雪原', x: 700, y: 1040, radius: 128, count: 14, mobName: '雪域妖狼', sprite: 'wolf', elite: true },
    ],
    npcs: villageNpcs('kunlun', 1120, 900, '守嶺仙吏'),
    portals: portals([
      { id: 'to-valley', x: 280, y: 900, dest: 'valley', recLevel: 22 },
      { id: 'to-frost', x: 1980, y: 900, dest: 'frost', recLevel: 10 },
    ]),
    roads: [
      [
        { x: 1120, y: 1080 },
        { x: 1120, y: 780 },
        { x: 1120, y: 500 },
      ],
    ],
    boss: { name: '玄冰教主', x: 1120, y: 420 },
  },
}

export const MAP_LAYOUTS: Record<MapId, MapLayout> = Object.fromEntries(
  (Object.keys(RAW_LAYOUTS) as MapId[]).map((id) => [id, scaleLayout(RAW_LAYOUTS[id]!)]),
) as Record<MapId, MapLayout>

export function layoutOf(mapId: MapId): MapLayout {
  return MAP_LAYOUTS[mapId]
}

export function portalLabel(dest: MapId, recLevel: number): string {
  return `前往：${MAPS[dest].name} (建議 Lv.${recLevel})`
}

export function linkedMaps(id: MapId): MapId[] {
  return MAP_LINKS[id] ?? []
}

export function clampWorld(x: number, y: number): { x: number; y: number } {
  return {
    x: Math.max(40, Math.min(WORLD_W - 40, x)),
    y: Math.max(40, Math.min(WORLD_H - 40, y)),
  }
}

export const JIANGHU_NAMES = [
  { name: '獨孤殘月', title: '【武林盟主】', sect: 'cangming' as const, mountTier: 3, mounted: true },
  { name: '江南煙雨', title: '【青蓮劍聖】', sect: 'qinglian' as const, mountTier: 1, mounted: true },
  { name: '霸刀無雙', title: '【玄陽刀皇】', sect: 'xuanyang' as const, mountTier: 2, mounted: false },
  { name: '紫霞仙子', title: '【寒霜仙子】', sect: 'hanshuang' as const, mountTier: 1, mounted: false },
  { name: '北冥有魚', title: '【北冥散人】', sect: 'cangming' as const, mountTier: 0, mounted: false },
  { name: '青衫酒客', title: '【醉裡挑燈】', sect: 'qinglian' as const, mountTier: 2, mounted: true },
]
