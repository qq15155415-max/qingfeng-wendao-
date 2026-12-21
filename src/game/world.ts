import { MAP_LINKS, MAPS, WORLD_H, WORLD_SCALE_X, WORLD_SCALE_Y, WORLD_W } from './data'
import { isPaintedMap, pctPoint, pctX, pctY, qingyunSafeEllipse } from './mapSpace'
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

function npcAt(
  mapId: MapId,
  def: Omit<NpcDef, 'x' | 'y'> & { xPercent: number; yPercent: number },
): NpcDef {
  const p = pctPoint(mapId, def.xPercent, def.yPercent)
  return { ...def, x: p.x, y: p.y }
}

const BAMBOO_NPCS: NpcDef[] = [
  npcAt('bamboo', {
    id: 'chief',
    name: '青雲村長',
    title: '青雲城',
    xPercent: 45.5,
    yPercent: 31.5,
    portrait: 'portraits/portrait_qinglian.webp',
    role: 'chief',
    sect: 'qinglian',
  }),
  npcAt('bamboo', {
    id: 'bounty',
    name: '懸賞使者',
    title: '江湖懸賞',
    xPercent: 34.2,
    yPercent: 36.8,
    portrait: 'portraits/portrait_cangming.webp',
    role: 'daily',
    sect: 'cangming',
  }),
  npcAt('bamboo', {
    id: 'smith',
    name: '鍛造師・鐵山',
    title: '百鍊坊',
    xPercent: 29.4,
    yPercent: 47.2,
    portrait: 'portraits/portrait_xuanyang.webp',
    role: 'smith',
    sect: 'xuanyang',
  }),
  npcAt('bamboo', {
    id: 'lore',
    name: '江湖百曉生',
    title: '說書人',
    xPercent: 60.8,
    yPercent: 37.4,
    portrait: 'portraits/portrait_cangming.webp',
    role: 'lore',
    sect: 'cangming',
  }),
  npcAt('bamboo', {
    id: 'tamer',
    name: '馴獸使者',
    title: '馬廄',
    xPercent: 32.6,
    yPercent: 60.4,
    portrait: 'portraits/portrait_hanshuang.webp',
    role: 'mount',
    sect: 'hanshuang',
  }),
  npcAt('bamboo', {
    id: 'escort',
    name: '總鏢頭・鎮遠',
    title: '青雲鏢局',
    xPercent: 58.6,
    yPercent: 61.8,
    portrait: 'portraits/portrait_xuanyang.webp',
    role: 'escort',
    sect: 'xuanyang',
  }),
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
    safeEllipse: layout.safeEllipse ?? null,
  }
}

const RAW_LAYOUTS: Record<MapId, MapLayout> = {
  bamboo: {
    spawnX: 1120,
    spawnY: 700,
    safeName: '青雲城',
    zones: [],
    camps: [],
    npcs: [],
    portals: [],
    roads: [],
    boss: { name: '竹林鎮守', x: 1280, y: 400 },
  },
  grove: {
    spawnX: 420,
    spawnY: 780,
    safeName: '竹林秘境',
    zones: [],
    camps: [],
    npcs: [],
    portals: [],
    roads: [],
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
    safeName: '炎魔火山',
    zones: [],
    camps: [],
    npcs: [],
    portals: [],
    roads: [],
    boss: { name: '炎魔殿主', x: 1120, y: 400 },
  },
  peach: {
    spawnX: 700,
    spawnY: 620,
    safeName: '桃花幽谷',
    zones: [],
    camps: [],
    npcs: [],
    portals: [],
    roads: [],
    boss: { name: '桃花谷主', x: 1760, y: 760 },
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

function paintedLayouts(): Record<'bamboo' | 'grove' | 'peach' | 'altar', MapLayout> {
  const citySafe = qingyunSafeEllipse()
  const citySpawn = pctPoint('bamboo', 45.5, 48.5)
  const groveSpawn = pctPoint('grove', 28, 76)
  const peachSpawn = pctPoint('peach', 36, 62)
  const flameSpawn = pctPoint('altar', 26, 54)
  const flameBoss = pctPoint('altar', 64, 46)
  return {
    bamboo: {
      spawnX: citySpawn.x,
      spawnY: citySpawn.y,
      safeName: '安全區',
      safeEllipse: citySafe,
      zones: [
        { id: 'safe', name: '安全區', kind: 'safe', x: citySafe.x, y: citySafe.y, radius: Math.round((citySafe.rx + citySafe.ry) / 2) },
        { id: 'bandit', name: '南郊山賊', kind: 'camp', x: pctX('bamboo', 42), y: pctY('bamboo', 86), radius: 120 },
        { id: 'serpent', name: '東橋蛇影', kind: 'camp', x: pctX('bamboo', 90), y: pctY('bamboo', 36), radius: 110 },
        { id: 'golem', name: '東岸石衛', kind: 'camp', x: pctX('bamboo', 90), y: pctY('bamboo', 70), radius: 110 },
        { id: 'boss', name: '南郊鎮守', kind: 'boss', x: pctX('bamboo', 54), y: pctY('bamboo', 88), radius: 130 },
      ],
      camps: [
        { id: 'bandit', name: '南郊山賊', x: pctX('bamboo', 42), y: pctY('bamboo', 86), radius: 108, count: 14, mobName: '落草山賊', sprite: 'bandit' },
        { id: 'serpent', name: '東橋蛇影', x: pctX('bamboo', 90), y: pctY('bamboo', 36), radius: 96, count: 15, mobName: '碧鱗妖蛇', sprite: 'serpent' },
        { id: 'golem', name: '東岸石衛', x: pctX('bamboo', 90), y: pctY('bamboo', 70), radius: 96, count: 14, mobName: '青竹石衛', sprite: 'golem' },
      ],
      npcs: BAMBOO_NPCS,
      portals: portals([
        { id: 'to-grove', ...pctPoint('bamboo', 12, 50), dest: 'grove', recLevel: 6 },
        { id: 'to-desert', ...pctPoint('bamboo', 93.5, 50), dest: 'desert', recLevel: 5 },
        { id: 'to-peach', ...pctPoint('bamboo', 46, 93), dest: 'peach', recLevel: 10 },
      ]),
      roads: [
        [pctPoint('bamboo', 12, 50), pctPoint('bamboo', 28, 49), citySpawn],
        [citySpawn, pctPoint('bamboo', 68, 50), pctPoint('bamboo', 93.5, 50)],
        [citySpawn, pctPoint('bamboo', 45.5, 73), pctPoint('bamboo', 46, 93)],
      ],
      boss: { name: '竹林鎮守', ...pctPoint('bamboo', 54, 88) },
    },
    grove: {
      spawnX: groveSpawn.x,
      spawnY: groveSpawn.y,
      safeName: '竹林秘境',
      safeEllipse: null,
      zones: [
        { id: 'bandit', name: '竹蔭刀客', kind: 'camp', x: pctX('grove', 52), y: pctY('grove', 52), radius: 140 },
        { id: 'serpent', name: '青葉蛇窟', kind: 'camp', x: pctX('grove', 74), y: pctY('grove', 78), radius: 130 },
        { id: 'golem', name: '竹傀古陣', kind: 'camp', x: pctX('grove', 70), y: pctY('grove', 28), radius: 128 },
        { id: 'boss', name: '竹塚劍台', kind: 'boss', x: pctX('grove', 52), y: pctY('grove', 34), radius: 150 },
      ],
      camps: [
        { id: 'bandit', name: '竹蔭刀客', x: pctX('grove', 52), y: pctY('grove', 52), radius: 124, count: 14, mobName: '竹林刀客', sprite: 'bandit' },
        { id: 'serpent', name: '青葉蛇窟', x: pctX('grove', 74), y: pctY('grove', 78), radius: 112, count: 15, mobName: '青葉蛇', sprite: 'serpent' },
        { id: 'golem', name: '竹傀古陣', x: pctX('grove', 70), y: pctY('grove', 28), radius: 112, count: 14, mobName: '竹傀', sprite: 'golem' },
      ],
      npcs: [
        npcAt('grove', {
          id: 'grove-chief',
          name: '守林道人',
          title: '驛丞',
          xPercent: 24,
          yPercent: 28,
          portrait: 'portraits/portrait_qinglian.webp',
          role: 'chief',
          sect: 'qinglian',
        }),
        npcAt('grove', {
          id: 'grove-smith',
          name: '鍛造師・鐵山',
          title: '隨營鐵匠',
          xPercent: 30,
          yPercent: 22,
          portrait: 'portraits/portrait_xuanyang.webp',
          role: 'smith',
          sect: 'xuanyang',
        }),
        npcAt('grove', {
          id: 'grove-tamer',
          name: '馴獸使者',
          title: '馬廄',
          xPercent: 18,
          yPercent: 26,
          portrait: 'portraits/portrait_hanshuang.webp',
          role: 'mount',
          sect: 'hanshuang',
        }),
        npcAt('grove', {
          id: 'grove-lore',
          name: '江湖百曉生',
          title: '說書人',
          xPercent: 27,
          yPercent: 34,
          portrait: 'portraits/portrait_cangming.webp',
          role: 'lore',
          sect: 'cangming',
        }),
      ],
      portals: portals([
        { id: 'to-bamboo', ...pctPoint('grove', 18, 82), dest: 'bamboo', recLevel: 1 },
        { id: 'to-valley', ...pctPoint('grove', 86, 42), dest: 'valley', recLevel: 22 },
      ]),
      roads: [[groveSpawn, pctPoint('grove', 40, 64), pctPoint('grove', 52, 52)]],
      boss: { name: '竹塚劍魂', ...pctPoint('grove', 52, 34) },
    },
    peach: {
      spawnX: peachSpawn.x,
      spawnY: peachSpawn.y,
      safeName: '桃花幽谷',
      safeEllipse: null,
      zones: [
        { id: 'bandit', name: '落英刀客', kind: 'camp', x: pctX('peach', 22), y: pctY('peach', 78), radius: 130 },
        { id: 'serpent', name: '水榭劍奴', kind: 'camp', x: pctX('peach', 76), y: pctY('peach', 24), radius: 120 },
        { id: 'golem', name: '石橋伏兵', kind: 'camp', x: pctX('peach', 58), y: pctY('peach', 56), radius: 110 },
        { id: 'boss', name: '比武石坪', kind: 'boss', x: pctX('peach', 38), y: pctY('peach', 42), radius: 140 },
      ],
      camps: [
        { id: 'bandit', name: '落英刀客', x: pctX('peach', 22), y: pctY('peach', 78), radius: 116, count: 15, mobName: '桃花劍客', sprite: 'bandit' },
        { id: 'serpent', name: '水榭劍奴', x: pctX('peach', 76), y: pctY('peach', 42), radius: 112, count: 15, mobName: '桃花劍奴', sprite: 'serpent' },
        { id: 'golem', name: '石橋伏兵', x: pctX('peach', 62), y: pctY('peach', 70), radius: 108, count: 14, mobName: '桃花劍奴', sprite: 'golem', elite: true },
      ],
      npcs: [
        npcAt('peach', {
          id: 'peach-chief',
          name: '谷中花娘',
          title: '驛丞',
          xPercent: 32,
          yPercent: 54,
          portrait: 'portraits/portrait_qinglian.webp',
          role: 'chief',
          sect: 'qinglian',
        }),
        npcAt('peach', {
          id: 'peach-smith',
          name: '鍛造師・鐵山',
          title: '隨營鐵匠',
          xPercent: 28,
          yPercent: 60,
          portrait: 'portraits/portrait_xuanyang.webp',
          role: 'smith',
          sect: 'xuanyang',
        }),
        npcAt('peach', {
          id: 'peach-tamer',
          name: '馴獸使者',
          title: '馬廄',
          xPercent: 40,
          yPercent: 66,
          portrait: 'portraits/portrait_hanshuang.webp',
          role: 'mount',
          sect: 'hanshuang',
        }),
        npcAt('peach', {
          id: 'peach-lore',
          name: '江湖百曉生',
          title: '說書人',
          xPercent: 44,
          yPercent: 52,
          portrait: 'portraits/portrait_cangming.webp',
          role: 'lore',
          sect: 'cangming',
        }),
      ],
      portals: portals([
        { id: 'to-bamboo', ...pctPoint('peach', 18, 70), dest: 'bamboo', recLevel: 1 },
        { id: 'to-valley', ...pctPoint('peach', 82, 18), dest: 'valley', recLevel: 22 },
      ]),
      roads: [[peachSpawn, pctPoint('peach', 38, 58), pctPoint('peach', 58, 56), pctPoint('peach', 76, 24)]],
      boss: { name: '桃花谷主', ...pctPoint('peach', 38, 42) },
    },
    altar: {
      spawnX: flameSpawn.x,
      spawnY: flameSpawn.y,
      safeName: '炎魔火山',
      safeEllipse: null,
      zones: [
        { id: 'golem', name: '炎岩古陣', kind: 'camp', x: pctX('altar', 38), y: pctY('altar', 62), radius: 120 },
        { id: 'serpent', name: '熔核蛇窟', kind: 'camp', x: pctX('altar', 50), y: pctY('altar', 84), radius: 120 },
        { id: 'bandit', name: '炎魔祭司', kind: 'camp', x: pctX('altar', 78), y: pctY('altar', 62), radius: 118 },
        { id: 'boss', name: '玄武岩王庭', kind: 'boss', x: flameBoss.x, y: flameBoss.y, radius: 160 },
      ],
      camps: [
        { id: 'golem', name: '炎岩古陣', x: pctX('altar', 38), y: pctY('altar', 62), radius: 108, count: 14, mobName: '炎岩傀儡', sprite: 'golem' },
        { id: 'serpent', name: '熔核蛇窟', x: pctX('altar', 50), y: pctY('altar', 84), radius: 108, count: 16, mobName: '熔核妖蛇', sprite: 'serpent' },
        { id: 'bandit', name: '炎魔祭司', x: pctX('altar', 78), y: pctY('altar', 62), radius: 104, count: 15, mobName: '炎魔祭司', sprite: 'bandit' },
      ],
      npcs: [
        npcAt('altar', {
          id: 'altar-chief',
          name: '守焰道人',
          title: '驛丞',
          xPercent: 22,
          yPercent: 50,
          portrait: 'portraits/portrait_qinglian.webp',
          role: 'chief',
          sect: 'qinglian',
        }),
        npcAt('altar', {
          id: 'altar-smith',
          name: '鍛造師・鐵山',
          title: '隨營鐵匠',
          xPercent: 28,
          yPercent: 58,
          portrait: 'portraits/portrait_xuanyang.webp',
          role: 'smith',
          sect: 'xuanyang',
        }),
        npcAt('altar', {
          id: 'altar-tamer',
          name: '馴獸使者',
          title: '馬廄',
          xPercent: 18,
          yPercent: 58,
          portrait: 'portraits/portrait_hanshuang.webp',
          role: 'mount',
          sect: 'hanshuang',
        }),
        npcAt('altar', {
          id: 'altar-lore',
          name: '江湖百曉生',
          title: '說書人',
          xPercent: 30,
          yPercent: 48,
          portrait: 'portraits/portrait_cangming.webp',
          role: 'daily',
          sect: 'cangming',
        }),
      ],
      portals: portals([{ id: 'to-frost', ...pctPoint('altar', 12, 54), dest: 'frost', recLevel: 10 }]),
      roads: [[flameSpawn, pctPoint('altar', 40, 52), flameBoss]],
      boss: { name: '炎魔殿主', ...flameBoss },
    },
  }
}

const PAINTED_LAYOUTS = paintedLayouts()

export const MAP_LAYOUTS: Record<MapId, MapLayout> = Object.fromEntries(
  (Object.keys(RAW_LAYOUTS) as MapId[]).map((id) => [
    id,
    isPaintedMap(id) ? PAINTED_LAYOUTS[id as 'bamboo' | 'grove' | 'peach' | 'altar'] : scaleLayout(RAW_LAYOUTS[id]!),
  ]),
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

export function clampWorld(x: number, y: number, mapId: MapId = 'desert'): { x: number; y: number } {
  const size = isPaintedMap(mapId) ? { w: 1920, h: 1280 } : { w: WORLD_W, h: WORLD_H }
  return {
    x: Math.max(40, Math.min(size.w - 40, x)),
    y: Math.max(40, Math.min(size.h - 40, y)),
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
