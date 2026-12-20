import { MAPS } from './data'
import type { MapId, MapLayout, NpcDef, PortalDef } from './types'

const BAMBOO_NPCS: NpcDef[] = [
  {
    id: 'chief',
    name: '青雲村長',
    title: '青雲村',
    x: 392,
    y: 1088,
    portrait: 'portraits/portrait_qinglian.webp',
    role: 'chief',
    sect: 'qinglian',
  },
  {
    id: 'smith',
    name: '鍛造師・鐵山',
    title: '百鍊坊',
    x: 508,
    y: 1148,
    portrait: 'portraits/portrait_xuanyang.webp',
    role: 'smith',
    sect: 'xuanyang',
  },
  {
    id: 'tamer',
    name: '馴獸使者',
    title: '馬廄',
    x: 318,
    y: 1186,
    portrait: 'portraits/portrait_hanshuang.webp',
    role: 'mount',
    sect: 'hanshuang',
  },
  {
    id: 'lore',
    name: '江湖百曉生',
    title: '說書人',
    x: 468,
    y: 1238,
    portrait: 'portraits/portrait_cangming.webp',
    role: 'lore',
    sect: 'cangming',
  },
  {
    id: 'escort',
    name: '總鏢頭・鎮遠',
    title: '青雲鏢局',
    x: 548,
    y: 1088,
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

export const MAP_LAYOUTS: Record<MapId, MapLayout> = {
  bamboo: {
    spawnX: 430,
    spawnY: 1188,
    safeName: '青雲村',
    zones: [
      { id: 'safe', name: '青雲村', kind: 'safe', x: 420, y: 1140, radius: 250 },
      { id: 'bandit', name: '山賊營地', kind: 'camp', x: 980, y: 760, radius: 168 },
      { id: 'serpent', name: '碧鱗蛇澤', kind: 'camp', x: 1480, y: 1088, radius: 172 },
      { id: 'golem', name: '石衛古陣', kind: 'camp', x: 1688, y: 430, radius: 164 },
      { id: 'boss', name: '鎮守祭壇', kind: 'boss', x: 2088, y: 286, radius: 190 },
    ],
    camps: [
      { id: 'bandit', name: '山賊營地', x: 980, y: 760, radius: 150, count: 14, mobName: '落草山賊', sprite: 'bandit' },
      { id: 'serpent', name: '碧鱗蛇澤', x: 1480, y: 1088, radius: 154, count: 14, mobName: '碧鱗妖蛇', sprite: 'serpent' },
      { id: 'golem', name: '石衛古陣', x: 1688, y: 430, radius: 148, count: 14, mobName: '青竹石衛', sprite: 'golem' },
    ],
    npcs: BAMBOO_NPCS,
    portals: portals([{ id: 'to-desert', x: 2268, y: 742, dest: 'desert', recLevel: 5 }]),
    roads: [
      [
        { x: 430, y: 1140 },
        { x: 700, y: 980 },
        { x: 980, y: 760 },
      ],
      [
        { x: 980, y: 760 },
        { x: 1240, y: 920 },
        { x: 1480, y: 1088 },
      ],
      [
        { x: 980, y: 760 },
        { x: 1320, y: 560 },
        { x: 1688, y: 430 },
      ],
      [
        { x: 1688, y: 430 },
        { x: 1900, y: 340 },
        { x: 2088, y: 286 },
      ],
      [
        { x: 1480, y: 1088 },
        { x: 1880, y: 900 },
        { x: 2268, y: 742 },
      ],
    ],
    boss: { name: '竹林鎮守', x: 2088, y: 286 },
  },
  desert: {
    spawnX: 360,
    spawnY: 1120,
    safeName: '黃沙驛站',
    zones: [
      { id: 'safe', name: '黃沙驛站', kind: 'safe', x: 380, y: 1100, radius: 240 },
      { id: 'golem', name: '石衛荒原', kind: 'camp', x: 980, y: 720, radius: 168 },
      { id: 'serpent', name: '沙蠍巢穴', kind: 'camp', x: 1500, y: 1100, radius: 168 },
      { id: 'bandit', name: '馬賊營地', kind: 'camp', x: 1680, y: 420, radius: 160 },
      { id: 'boss', name: '蠍王祭壇', kind: 'boss', x: 2090, y: 270, radius: 190 },
    ],
    camps: [
      { id: 'golem', name: '石衛荒原', x: 980, y: 720, radius: 150, count: 14, mobName: '荒漠石衛', sprite: 'golem' },
      { id: 'serpent', name: '沙蠍巢穴', x: 1500, y: 1100, radius: 150, count: 14, mobName: '沙蠍', sprite: 'serpent' },
      { id: 'bandit', name: '馬賊營地', x: 1680, y: 420, radius: 148, count: 14, mobName: '荒原馬賊', sprite: 'bandit' },
    ],
    npcs: villageNpcs('desert', 360, 1068, '驛站掌櫃'),
    portals: portals([
      { id: 'to-bamboo', x: 150, y: 760, dest: 'bamboo', recLevel: 1 },
      { id: 'to-frost', x: 2268, y: 742, dest: 'frost', recLevel: 10 },
    ]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1260, y: 920 },
        { x: 1500, y: 1100 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1320, y: 540 },
        { x: 1680, y: 420 },
      ],
      [
        { x: 1680, y: 420 },
        { x: 1900, y: 330 },
        { x: 2090, y: 270 },
      ],
      [
        { x: 1500, y: 1100 },
        { x: 1900, y: 900 },
        { x: 2268, y: 742 },
      ],
    ],
    boss: { name: '赤沙蠍王', x: 2090, y: 270 },
  },
  frost: {
    spawnX: 360,
    spawnY: 1120,
    safeName: '寒潭棧道',
    zones: [
      { id: 'safe', name: '寒潭棧道', kind: 'safe', x: 380, y: 1100, radius: 240 },
      { id: 'golem', name: '霜甲古陣', kind: 'camp', x: 980, y: 720, radius: 168 },
      { id: 'serpent', name: '寒潭蛟窟', kind: 'camp', x: 1500, y: 1100, radius: 168 },
      { id: 'bandit', name: '冰崖刀客', kind: 'camp', x: 1680, y: 420, radius: 160 },
      { id: 'boss', name: '妖將寒壇', kind: 'boss', x: 2090, y: 270, radius: 190 },
    ],
    camps: [
      { id: 'golem', name: '霜甲古陣', x: 980, y: 720, radius: 150, count: 14, mobName: '霜甲衛', sprite: 'golem' },
      { id: 'serpent', name: '寒潭蛟窟', x: 1500, y: 1100, radius: 150, count: 14, mobName: '寒潭蛟奴', sprite: 'serpent' },
      { id: 'bandit', name: '冰崖刀客', x: 1680, y: 420, radius: 148, count: 14, mobName: '冰魄刀客', sprite: 'bandit' },
    ],
    npcs: villageNpcs('frost', 360, 1068, '棧道守將'),
    portals: portals([
      { id: 'to-desert', x: 150, y: 760, dest: 'desert', recLevel: 5 },
      { id: 'to-altar', x: 2268, y: 742, dest: 'altar', recLevel: 15 },
    ]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1260, y: 920 },
        { x: 1500, y: 1100 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1320, y: 540 },
        { x: 1680, y: 420 },
      ],
      [
        { x: 1680, y: 420 },
        { x: 1900, y: 330 },
        { x: 2090, y: 270 },
      ],
      [
        { x: 1500, y: 1100 },
        { x: 1900, y: 900 },
        { x: 2268, y: 742 },
      ],
    ],
    boss: { name: '寒潭妖將', x: 2090, y: 270 },
  },
  altar: {
    spawnX: 360,
    spawnY: 1120,
    safeName: '祭壇外圍',
    zones: [
      { id: 'safe', name: '祭壇外圍', kind: 'safe', x: 380, y: 1100, radius: 240 },
      { id: 'golem', name: '傀儡古陣', kind: 'camp', x: 980, y: 720, radius: 168 },
      { id: 'serpent', name: '血符蛇窟', kind: 'camp', x: 1500, y: 1100, radius: 168 },
      { id: 'bandit', name: '祭司營地', kind: 'camp', x: 1680, y: 420, radius: 160 },
      { id: 'boss', name: '鎮殿魔壇', kind: 'boss', x: 2090, y: 270, radius: 200 },
    ],
    camps: [
      { id: 'golem', name: '傀儡古陣', x: 980, y: 720, radius: 150, count: 14, mobName: '祭壇傀儡', sprite: 'golem' },
      { id: 'serpent', name: '血符蛇窟', x: 1500, y: 1100, radius: 150, count: 14, mobName: '血符妖蛇', sprite: 'serpent' },
      { id: 'bandit', name: '祭司營地', x: 1680, y: 420, radius: 148, count: 15, mobName: '玄冥祭司', sprite: 'bandit' },
    ],
    npcs: villageNpcs('altar', 360, 1068, '守壇道人'),
    portals: portals([{ id: 'to-frost', x: 150, y: 760, dest: 'frost', recLevel: 10 }]),
    roads: [
      [
        { x: 360, y: 1100 },
        { x: 680, y: 900 },
        { x: 980, y: 720 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1260, y: 920 },
        { x: 1500, y: 1100 },
      ],
      [
        { x: 980, y: 720 },
        { x: 1320, y: 540 },
        { x: 1680, y: 420 },
      ],
      [
        { x: 1680, y: 420 },
        { x: 1900, y: 330 },
        { x: 2090, y: 270 },
      ],
      [
        { x: 1500, y: 1100 },
        { x: 1900, y: 900 },
        { x: 2100, y: 520 },
      ],
    ],
    boss: { name: '鎮殿魔王', x: 2090, y: 270 },
  },
}

export function layoutOf(mapId: MapId): MapLayout {
  return MAP_LAYOUTS[mapId]
}

export function portalLabel(dest: MapId, recLevel: number): string {
  return `前往：${MAPS[dest].name} (建議 Lv.${recLevel})`
}

export const JIANGHU_NAMES = [
  { name: '獨孤殘月', title: '【孤峰劍客】', sect: 'cangming' as const, mountTier: 1 },
  { name: '江南煙雨', title: '【煙雨樓主】', sect: 'qinglian' as const, mountTier: 0 },
  { name: '霸刀無雙', title: '【霸刀門】', sect: 'xuanyang' as const, mountTier: 2 },
  { name: '紫霞仙子', title: '【紫霞宮】', sect: 'hanshuang' as const, mountTier: 1 },
  { name: '北冥有魚', title: '【北冥散人】', sect: 'cangming' as const, mountTier: 0 },
  { name: '青衫酒客', title: '【醉裡挑燈】', sect: 'qinglian' as const, mountTier: 3 },
]
