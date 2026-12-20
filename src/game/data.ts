import type {
  MapDef,
  MapId,
  MeridianId,
  RarityId,
  RealmId,
  SectDef,
  SectId,
  SlotId,
} from './types'

export const SAVE_KEY = 'qingfeng-wendao-save-v1'
export const WORLD_W = 2400
export const WORLD_H = 1500
export const COMBO_WINDOW = 4.2
export const BAG_CAP = 48
export const BAG_COLS = 8
export const MOB_RESPAWN_MIN = 6
export const MOB_RESPAWN_MAX = 10
export const BOSS_RESPAWN = 45
export const AGGRO_RADIUS = 132
export const LEASH_RADIUS = 280
export const MELEE_RANGE = 62
export const SKILL_RANGE = 168

export const SECTS: Record<SectId, SectDef> = {
  qinglian: {
    id: 'qinglian',
    name: '青蓮劍宗',
    title: '蓮心劍意',
    desc: '以柔克剛，劍走青蓮。攻守均衡，連斬與會心皆有所長。',
    weapon: '青鋒長劍',
    color: '#7dcea0',
    accent: '#d8f3e4',
    robe: '#1f6b52',
    hp: 1,
    atk: 1,
    def: 1,
    crit: 0.08,
    spd: 1,
    comboNames: ['青蓮點翠', '迴風拂柳', '蓮開並蒂'],
    skills: [
      {
        id: 'lianxin',
        name: '蓮心一式',
        desc: '踏步疾刺，直線貫穿前方敵人。',
        cd: 4.2,
        mp: 12,
        mul: 1.7,
        shape: 'dash',
        radius: 150,
        color: '#9be7c4',
      },
      {
        id: 'qingfeng',
        name: '青鋒裂空',
        desc: '劍氣化虹，遠距離直線斬擊。',
        cd: 6.5,
        mp: 18,
        mul: 2.1,
        shape: 'line',
        radius: 280,
        color: '#b8ffe0',
      },
      {
        id: 'lianhua',
        name: '蓮華劍雨',
        desc: '萬千劍影自天而落，重創周遭群敵。',
        cd: 11,
        mp: 28,
        mul: 2.6,
        shape: 'rain',
        radius: 170,
        color: '#e8fff4',
      },
    ],
  },
  cangming: {
    id: 'cangming',
    name: '蒼冥影閣',
    title: '夜行無聲',
    desc: '身法迅捷，刃走偏鋒。會心極高，適合連斬與游鬥。',
    weapon: '蒼冥雙刃',
    color: '#b08cff',
    accent: '#eadfff',
    robe: '#3a2466',
    hp: 0.86,
    atk: 1.06,
    def: 0.86,
    crit: 0.16,
    spd: 1.16,
    comboNames: ['影刃交錯', '鬼步連環', '冥月斷魂'],
    skills: [
      {
        id: 'yeying',
        name: '夜影穿心',
        desc: '瞬至敵後，雙刃貫體。',
        cd: 4.8,
        mp: 14,
        mul: 2.0,
        shape: 'blink',
        radius: 220,
        color: '#d2b8ff',
      },
      {
        id: 'mingwu',
        name: '冥霧迷蹤',
        desc: '釋出蒼冥毒霧，持續侵蝕近敵。',
        cd: 7.2,
        mp: 18,
        mul: 1.8,
        shape: 'nova',
        radius: 140,
        color: '#8d6ad6',
      },
      {
        id: 'qianying',
        name: '千影絕殺',
        desc: '幻化千影同時出手，範圍連斬。',
        cd: 12,
        mp: 30,
        mul: 2.8,
        shape: 'rain',
        radius: 180,
        color: '#f0e6ff',
      },
    ],
  },
  xuanyang: {
    id: 'xuanyang',
    name: '玄陽霸刀',
    title: '一刀開山',
    desc: '刀勢沉雄，氣血雄厚。攻擊與防禦出眾，適合正面硬撼。',
    weapon: '玄陽重刀',
    color: '#ff8a4c',
    accent: '#ffe0c2',
    robe: '#8a2e16',
    hp: 1.22,
    atk: 1.16,
    def: 1.18,
    crit: 0.05,
    spd: 0.9,
    comboNames: ['開山一刀', '橫掃千軍', '霸刀裂地'],
    skills: [
      {
        id: 'lieyang',
        name: '烈陽開山',
        desc: '刀罡如日，扇形重劈前方。',
        cd: 4.5,
        mp: 13,
        mul: 1.9,
        shape: 'cone',
        radius: 160,
        color: '#ffb067',
      },
      {
        id: 'xuanfeng',
        name: '霸刀旋風',
        desc: '旋身揮刀，震退四周敵人。',
        cd: 7,
        mp: 20,
        mul: 2.0,
        shape: 'nova',
        radius: 150,
        color: '#ff7a3a',
      },
      {
        id: 'fenye',
        name: '玄陽焚野',
        desc: '刀意化焰，焚盡大範圍敵陣。',
        cd: 12.5,
        mp: 32,
        mul: 2.9,
        shape: 'rain',
        radius: 190,
        color: '#ffd19a',
      },
    ],
  },
  hanshuang: {
    id: 'hanshuang',
    name: '寒霜靈谷',
    title: '霜華凝息',
    desc: '靈谷心法，霜勁綿長。技能範圍廣，能遲滯敵軍。',
    weapon: '寒霜靈杖',
    color: '#8fd4ff',
    accent: '#e8f7ff',
    robe: '#1d4f78',
    hp: 0.94,
    atk: 1.08,
    def: 0.96,
    crit: 0.1,
    spd: 1.02,
    comboNames: ['霜針點穴', '寒息三疊', '冰輪迴轉'],
    skills: [
      {
        id: 'shuangzhen',
        name: '霜針點穴',
        desc: '射出寒霜靈針，命中後遲緩敵人。',
        cd: 3.8,
        mp: 11,
        mul: 1.6,
        shape: 'line',
        radius: 300,
        color: '#c8f0ff',
      },
      {
        id: 'hantan',
        name: '寒潭封陣',
        desc: '腳下凝成寒陣，凍結周遭敵軍。',
        cd: 8,
        mp: 20,
        mul: 1.9,
        shape: 'nova',
        radius: 165,
        color: '#7ec8ff',
      },
      {
        id: 'xuanbing',
        name: '玄冰天瀑',
        desc: '玄冰自九天傾瀉，重創大片戰場。',
        cd: 12,
        mp: 30,
        mul: 2.7,
        shape: 'rain',
        radius: 200,
        color: '#e9fbff',
      },
    ],
  },
}

export const MAPS: Record<MapId, MapDef> = {
  bamboo: {
    id: 'bamboo',
    name: '竹林幽徑',
    desc: '翠竹夾道，盜匪出沒。初入江湖的試煉之地。',
    unlockLevel: 1,
    sky: ['#163024', '#0d1a14'],
    ground: ['#1d3b2c', '#14281e'],
    fog: 'rgba(140, 200, 160, 0.08)',
    enemies: ['竹葉盜', '青竹蛇', '迷途刀客'],
    boss: '竹林鎮守',
    art: 'maps/map_bamboo.webp',
  },
  desert: {
    id: 'desert',
    name: '大漠孤煙',
    desc: '黃沙萬里，馬賊與沙蠍橫行。',
    unlockLevel: 5,
    sky: ['#4a3018', '#1c120c'],
    ground: ['#8a6232', '#5c3d1c'],
    fog: 'rgba(255, 210, 140, 0.08)',
    enemies: ['沙蠍', '荒原馬賊', '荒漠石衛'],
    boss: '赤沙蠍王',
    art: 'maps/map_desert.webp',
  },
  frost: {
    id: 'frost',
    name: '寒潭絕壁',
    desc: '冰崖千仞，寒潭深處潛伏異獸。',
    unlockLevel: 10,
    sky: ['#1a3348', '#0b1520'],
    ground: ['#6f93a8', '#3d5d72'],
    fog: 'rgba(190, 230, 255, 0.1)',
    enemies: ['冰魄蝠', '霜甲衛', '寒潭蛟奴'],
    boss: '寒潭妖將',
    art: 'maps/map_cliff.webp',
  },
  altar: {
    id: 'altar',
    name: '玄冥祭壇',
    desc: '古壇幽火不熄，祭主率傀儡鎮守禁地。',
    unlockLevel: 15,
    sky: ['#241428', '#0d0810'],
    ground: ['#3a2438', '#22141f'],
    fog: 'rgba(180, 90, 160, 0.1)',
    enemies: ['祭壇傀儡', '玄冥祭司', '血符衛'],
    boss: '鎮殿魔王',
    art: 'maps/map_altar.webp',
  },
}

export const MAP_ORDER: MapId[] = ['bamboo', 'desert', 'frost', 'altar']
export const SECT_ORDER: SectId[] = ['qinglian', 'cangming', 'xuanyang', 'hanshuang']
export const SLOT_ORDER: SlotId[] = ['weapon', 'armor', 'helm', 'bracer', 'boots', 'jade']

export const SLOT_NAMES: Record<SlotId, string> = {
  weapon: '武器',
  armor: '戰甲',
  helm: '頭盔',
  bracer: '護腕',
  boots: '靴子',
  jade: '玉佩',
}

export const RARITY_ORDER: RarityId[] = ['white', 'green', 'blue', 'purple', 'orange', 'red']

export const RARITY_NAMES: Record<RarityId, string> = {
  white: '凡品',
  green: '良品',
  blue: '精品',
  purple: '極品',
  orange: '傳說',
  red: '神兵',
}

export const RARITY_COLORS: Record<RarityId, string> = {
  white: '#d9d3c5',
  green: '#6dcc7a',
  blue: '#5aa7ff',
  purple: '#c084fc',
  orange: '#ffb347',
  red: '#ff5d5d',
}

export const REALM_ORDER: RealmId[] = ['houtian', 'xiantian', 'zongshi', 'dazongshi']

export const REALM_NAMES: Record<RealmId, string> = {
  houtian: '後天',
  xiantian: '先天',
  zongshi: '宗師',
  dazongshi: '大宗師',
}

export const MERIDIAN_ORDER: MeridianId[] = ['ren', 'du', 'chong', 'dai']

export const MERIDIAN_NAMES: Record<MeridianId, string> = {
  ren: '任脈',
  du: '督脈',
  chong: '衝脈',
  dai: '帶脈',
}

export const MERIDIAN_NODES = 6

export const QINGGONG = [
  { name: '踏雪無痕', costXiuwei: 0, costGold: 0, dist: 150, iframe: 0.28, stamina: 100, jump: 46 },
  { name: '流雲踏月', costXiuwei: 40, costGold: 180, dist: 190, iframe: 0.36, stamina: 115, jump: 58 },
  { name: '扶搖直上', costXiuwei: 120, costGold: 520, dist: 230, iframe: 0.46, stamina: 130, jump: 74 },
  { name: '御風登仙', costXiuwei: 280, costGold: 1400, dist: 280, iframe: 0.58, stamina: 150, jump: 92 },
]

export const MOUNTS = [
  { name: '棗紅駿馬', spd: 1.12, atk: 4, hp: 20, power: 40, color: '#a14a32', mane: '#5a2418' },
  { name: '踏雪白駒', spd: 1.2, atk: 8, hp: 40, power: 90, color: '#e8eef4', mane: '#b7c4d0' },
  { name: '蒼狼戰騎', spd: 1.28, atk: 14, hp: 70, power: 160, color: '#6d7c8a', mane: '#2f3a44' },
  { name: '赤焰麒麟', spd: 1.36, atk: 24, hp: 110, power: 260, color: '#e25822', mane: '#ffb347' },
  { name: '九霄玄龍', spd: 1.46, atk: 40, hp: 180, power: 420, color: '#3d6b8a', mane: '#9be7ff' },
]

export const MOUNT_BLESSING_MAX = 100

export const ITEM_NAMES: Record<SlotId, string[]> = {
  weapon: ['青鋒長劍', '流雲軟劍', '玄陽重刀', '蒼冥雙刃', '寒霜靈杖', '赤霄古刃'],
  armor: ['青布勁裝', '鎖子軟甲', '玄鐵戰甲', '霜紋寶衣', '麒麟戰袍'],
  helm: ['青巾', '青銅盔', '玄鐵盔', '寒玉冠', '赤焰盔'],
  bracer: ['纏絲護腕', '精鐵護腕', '玄鐵護腕', '霜華護腕'],
  boots: ['快靴', '踏雲靴', '玄鐵戰靴', '流雲履'],
  jade: ['青玉佩', '暖玉佩', '寒玉佩', '玄冥玉佩', '九霄玉佩'],
}

export const COMBO_TIERS = [
  { need: 0, atk: 0, crit: 0, exp: 0, label: '' },
  { need: 10, atk: 0.08, crit: 0.02, exp: 0.1, label: '十連斬' },
  { need: 30, atk: 0.16, crit: 0.04, exp: 0.2, label: '三十連斬' },
  { need: 100, atk: 0.28, crit: 0.07, exp: 0.35, label: '百人斬' },
  { need: 300, atk: 0.45, crit: 0.12, exp: 0.55, label: '三百連斬' },
]
