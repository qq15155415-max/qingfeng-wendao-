import type {
  BeastId,
  CartQuality,
  DungeonId,
  GemId,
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
export {
  DUNGEON_H,
  DUNGEON_W,
  PAINTED_WORLD_H,
  PAINTED_WORLD_W,
  WORLD_H,
  WORLD_W,
  isPaintedMap,
  worldSizeFor,
} from './mapSpace'
export const WORLD_SCALE_X = 1920 / 2240
export const WORLD_SCALE_Y = 1080 / 1260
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
    name: '青雲城',
    desc: '八角太極廣場、朱柱牌坊與東側石橋。主城安全區，初入江湖的落腳之地。',
    unlockLevel: 1,
    sky: ['#d8efe4', '#b7d8c8'],
    ground: ['#d9d3c4', '#c4bba8'],
    fog: 'rgba(255, 244, 214, 0.02)',
    enemies: ['落草山賊', '碧鱗妖蛇', '青竹石衛'],
    boss: '竹林鎮守',
    art: 'maps/map_qingyun_city.webp',
    levelMax: 8,
    region: '青雲城',
  },
  grove: {
    id: 'grove',
    name: '竹林秘境',
    desc: '青竹夾道，秘境深處藏有舊日劍塚。',
    unlockLevel: 6,
    sky: ['#cfe8c8', '#8fbf88'],
    ground: ['#6f8f58', '#4d6a3c'],
    fog: 'rgba(180, 220, 150, 0.05)',
    enemies: ['竹林刀客', '青葉蛇', '竹傀'],
    boss: '竹塚劍魂',
    art: 'maps/map_bamboo_forest.webp',
    levelMax: 14,
    region: '竹林秘境',
  },
  desert: {
    id: 'desert',
    name: '大漠孤煙',
    desc: '黃沙萬里，馬賊與沙蠍橫行。',
    unlockLevel: 5,
    sky: ['#f0d7a0', '#d7b06a'],
    ground: ['#e0b56a', '#c4924a'],
    fog: 'rgba(255, 220, 150, 0.03)',
    enemies: ['沙蠍', '荒原馬賊', '荒漠石衛'],
    boss: '赤沙蠍王',
    art: 'v3/map_desert_camp.webp',
    levelMax: 12,
    region: '大漠孤煙',
  },
  frost: {
    id: 'frost',
    name: '寒潭絕壁',
    desc: '冰崖千仞，寒潭深處潛伏異獸。',
    unlockLevel: 10,
    sky: ['#d7eef8', '#9ec8dc'],
    ground: ['#c5dde8', '#8fb4c6'],
    fog: 'rgba(190, 230, 255, 0.06)',
    enemies: ['冰魄蝠', '霜甲衛', '寒潭蛟奴'],
    boss: '寒潭妖將',
    art: 'v3/map_dungeon_arena.webp',
    levelMax: 18,
    region: '寒潭絕壁',
  },
  altar: {
    id: 'altar',
    name: '炎魔火山',
    desc: '赤岩古殿與玄武岩王庭。炎流環繞，炎魔盤踞圓形祭台。',
    unlockLevel: 15,
    sky: ['#3a2218', '#1a100c'],
    ground: ['#4a3024', '#2a1810'],
    fog: 'rgba(255, 120, 48, 0.06)',
    enemies: ['炎岩傀儡', '炎魔祭司', '熔核衛'],
    boss: '炎魔殿主',
    art: 'maps/map_flame_peak.webp',
    levelMax: 24,
    region: '炎魔火山',
  },
  peach: {
    id: 'peach',
    name: '桃花幽谷',
    desc: '落英水榭、九曲石橋與比武石坪。桃花深處仍有劍奴出沒。',
    unlockLevel: 10,
    sky: ['#f7d6e4', '#f0b8c8'],
    ground: ['#d8c8b0', '#b9a48a'],
    fog: 'rgba(255, 196, 210, 0.06)',
    enemies: ['桃花劍客', '桃花劍奴'],
    boss: '桃花谷主',
    art: 'maps/map_taohua_valley.webp',
    levelMax: 22,
    region: '桃花幽谷',
  },
  valley: {
    id: 'valley',
    name: '翠竹劍谷',
    desc: '翠竹成峽，太極坪上劍意未散。',
    unlockLevel: 22,
    sky: ['#d8f0c8', '#8fbf78'],
    ground: ['#6f8a52', '#4a6238'],
    fog: 'rgba(170, 230, 180, 0.05)',
    enemies: ['劍谷叛徒', '青竹劍傀'],
    boss: '獨孤劍魔',
    art: 'maps/map_bamboo_valley.webp',
    levelMax: 35,
    region: '翠竹劍谷',
  },
  kunlun: {
    id: 'kunlun',
    name: '昆侖雪嶺',
    desc: '白玉仙台立於雲上，寒晶與雪狼共守天門。',
    unlockLevel: 35,
    sky: ['#e8f4ff', '#b8d4ee'],
    ground: ['#e8eef4', '#c5d4e4'],
    fog: 'rgba(210, 236, 255, 0.08)',
    enemies: ['雪域妖狼', '寒冰護法'],
    boss: '玄冰教主',
    art: 'maps/map_kunlun_snow.webp',
    levelMax: 55,
    region: '昆侖雪嶺',
  },
}

export const MAP_ORDER: MapId[] = ['bamboo', 'grove', 'desert', 'peach', 'frost', 'altar', 'valley', 'kunlun']
export const WORLD_MAP_ORDER: MapId[] = ['bamboo', 'peach', 'valley', 'grove', 'desert', 'kunlun', 'frost', 'altar']
export const MAP_LINKS: Record<MapId, MapId[]> = {
  bamboo: ['grove', 'desert', 'peach'],
  grove: ['bamboo', 'valley'],
  desert: ['bamboo', 'frost'],
  frost: ['desert', 'altar', 'kunlun'],
  altar: ['frost'],
  peach: ['bamboo', 'valley'],
  valley: ['peach', 'grove', 'kunlun'],
  kunlun: ['valley', 'frost'],
}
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

export const RARITY_ORDER: RarityId[] = ['white', 'blue', 'green', 'purple', 'orange']

export const RARITY_NAMES: Record<RarityId, string> = {
  white: '普通',
  green: '稀有',
  blue: '優良',
  purple: '神級',
  orange: '傳說',
  red: '傳說',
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

export const MERIDIAN_ORDER: MeridianId[] = ['yangwei', 'yinwei', 'yangqiao', 'yinqiao', 'dai', 'chong', 'ren', 'du']

export const MERIDIAN_NAMES: Record<MeridianId, string> = {
  yangwei: '陽維脈',
  yinwei: '陰維脈',
  yangqiao: '陽蹺脈',
  yinqiao: '陰蹺脈',
  dai: '帶脈',
  chong: '沖脈',
  ren: '任脈',
  du: '督脈',
}

export const MERIDIAN_BONUS: Record<MeridianId, string> = {
  yangwei: '攻擊',
  yinwei: '內力',
  yangqiao: '攻擊',
  yinqiao: '閃避',
  dai: '生命',
  chong: '暴擊',
  ren: '防禦',
  du: '生命',
}

export const MERIDIAN_NODES: Record<MeridianId, number> = {
  yangwei: 24,
  yinwei: 16,
  yangqiao: 23,
  yinqiao: 18,
  dai: 19,
  chong: 24,
  ren: 24,
  du: 24,
}

export const MERIDIAN_TOTAL = 172
export const MERIDIAN_QI_COST = 500
export const COPPER_MAN_MAX = 9
export const COPPER_MAN_BONUS = 0.05

export function meridianNodes(id: MeridianId): number {
  return MERIDIAN_NODES[id]
}

export const QINGGONG = [
  { name: '踏雪無痕', costXiuwei: 0, costGold: 0, dist: 150, iframe: 0.28, stamina: 100, jump: 46 },
  { name: '流雲踏月', costXiuwei: 40, costGold: 180, dist: 190, iframe: 0.36, stamina: 115, jump: 58 },
  { name: '扶搖直上', costXiuwei: 120, costGold: 520, dist: 230, iframe: 0.46, stamina: 130, jump: 74 },
  { name: '御風登仙', costXiuwei: 280, costGold: 1400, dist: 280, iframe: 0.58, stamina: 150, jump: 92 },
]

export const MOUNT_SPECIES = ['的盧', '神牛', '狂狼', '聖虎', '魔獅', '炎豹', '麒麟', '聖獸'] as const

export const MOUNT_ADVANCE_COST = [
  { pills: 2, gold: 781 },
  { pills: 3, gold: 976 },
  { pills: 3, gold: 1220 },
  { pills: 4, gold: 1525 },
  { pills: 5, gold: 1906 },
  { pills: 5, gold: 2382 },
  { pills: 5, gold: 2977 },
] as const

export const MOUNTS = [
  {
    name: '的盧',
    species: '的盧',
    spd: 1.1,
    atk: 8,
    def: 6,
    hp: 120,
    speed: 10,
    power: 80,
    color: '#B8743A',
    secondary: '#E8C27A',
    accent: '#8C2B1E',
    mane: '#5a2418',
    art: 'mounts/mount_showcase_0.webp',
    skill: { name: '踏風疾馳', desc: '移動速度 +10%' },
    baseSuccess: 0.53,
  },
  {
    name: '金甲神牛',
    species: '神牛',
    spd: 1.14,
    atk: 18,
    def: 20,
    hp: 320,
    speed: 14,
    power: 160,
    color: '#6B4A2B',
    secondary: '#C9A24A',
    accent: '#8A5CFF',
    mane: '#3a2818',
    art: 'mounts/mount_showcase_1.webp',
    skill: { name: '蠻牛衝撞', desc: '受擊時 8% 機率震退周圍敵人並提升防禦' },
    baseSuccess: 0.45,
  },
  {
    name: '天煞狂狼',
    species: '狂狼',
    spd: 1.2,
    atk: 36,
    def: 34,
    hp: 560,
    speed: 20,
    power: 260,
    color: '#AFC6D9',
    secondary: '#EAF4FF',
    accent: '#4FA3FF',
    mane: '#2f3a44',
    art: 'mounts/mount_showcase_2.webp',
    skill: { name: '嘯月', desc: '暴擊率 +4%，對低血目標傷害 +6%' },
    baseSuccess: 0.38,
  },
  {
    name: '玄冥聖虎',
    species: '聖虎',
    spd: 1.24,
    atk: 60,
    def: 58,
    hp: 900,
    speed: 24,
    power: 380,
    color: '#C89B3C',
    secondary: '#F2D27A',
    accent: '#7B3FA0',
    mane: '#7B3FA0',
    art: 'mounts/mount_showcase_3.webp',
    skill: { name: '獅吼鎮魂', desc: '攻擊時 6% 機率使目標震懾 1 秒' },
    baseSuccess: 0.32,
  },
  {
    name: '赤焰魔獅',
    species: '魔獅',
    spd: 1.3,
    atk: 95,
    def: 88,
    hp: 1400,
    speed: 30,
    power: 540,
    color: '#D63A1E',
    secondary: '#FFB23E',
    accent: '#FFE08A',
    mane: '#ffb347',
    art: 'mounts/mount_showcase_4.webp',
    skill: { name: '焚天踏焰', desc: '攻擊附帶灼燒，每秒造成攻擊 3% 傷害，持續 3 秒' },
    baseSuccess: 0.26,
  },
  {
    name: '傲世炎豹',
    species: '炎豹',
    spd: 1.36,
    atk: 140,
    def: 130,
    hp: 2100,
    speed: 36,
    power: 740,
    color: '#2F6FB5',
    secondary: '#D8B24A',
    accent: '#9FD8FF',
    mane: '#9be7ff',
    art: 'mounts/mount_showcase_5.webp',
    skill: { name: '九霄雷引', desc: '攻擊時 8% 機率引落天雷，對目標及周圍造成 150% 傷害' },
    baseSuccess: 0.2,
  },
  {
    name: '紫金麒麟',
    species: '麒麟',
    spd: 1.42,
    atk: 195,
    def: 185,
    hp: 3000,
    speed: 42,
    power: 980,
    color: '#F4F1E6',
    secondary: '#BFE3D0',
    accent: '#FF7A6B',
    mane: '#BFE3D0',
    art: 'mounts/mount_showcase_6.webp',
    skill: { name: '白澤庇佑', desc: '生命低於 30% 時獲得護盾，吸收最大生命 12%' },
    baseSuccess: 0.15,
  },
  {
    name: '龍鱗聖獸',
    species: '聖獸',
    spd: 1.5,
    atk: 280,
    def: 260,
    hp: 4500,
    speed: 50,
    power: 1280,
    color: '#1C1A22',
    secondary: '#E6C86A',
    accent: '#FFF3C4',
    mane: '#E6C86A',
    art: 'mounts/mount_showcase_7.webp',
    skill: { name: '太初聖臨', desc: '全屬性 +8%；攻擊時 10% 機率聖光爆發，造成 220% 傷害並回復自身生命' },
    baseSuccess: null,
  },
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
  { need: 0, atk: 0, crit: 0, exp: 0, eliteMul: 1, label: '', bonus: '' },
  { need: 10, atk: 0.08, crit: 0.02, exp: 0.1, eliteMul: 1, label: '十連斬', bonus: '攻擊+8% 經驗+10%' },
  { need: 30, atk: 0.16, crit: 0.04, exp: 0.2, eliteMul: 1, label: '三十連斬', bonus: '攻擊+16% 經驗+20%' },
  { need: 50, atk: 0.15, crit: 0.05, exp: 0.1, eliteMul: 1, label: '破竹', bonus: '經驗+10% 攻擊+15%' },
  { need: 100, atk: 0.22, crit: 0.07, exp: 0.2, eliteMul: 2, label: '百連', bonus: '經驗+20% 精英魔頭傷害×2' },
  { need: 200, atk: 0.3, crit: 0.1, exp: 0.3, eliteMul: 3, label: '如麻', bonus: '經驗+30% 精英魔頭傷害×3' },
  { need: 500, atk: 0.4, crit: 0.14, exp: 0.5, eliteMul: 4, label: '無敵', bonus: '經驗+50% 精英魔頭傷害×4' },
]

export const GEM_ORDER: GemId[] = ['ruby', 'sapphire', 'jade', 'amethyst', 'topaz', 'moonstone']

export const GEM_NAMES: Record<GemId, string> = {
  ruby: '紅寶石',
  jade: '翡翠',
  sapphire: '藍寶石',
  topaz: '黃晶',
  amethyst: '紫晶',
  moonstone: '月光石',
}

export const GEM_STATS: Record<GemId, string> = {
  ruby: '攻擊',
  jade: '氣血',
  sapphire: '防禦',
  topaz: '暴擊',
  amethyst: '內力',
  moonstone: '閃避',
}

export const GEM_COLORS: Record<GemId, string> = {
  ruby: '#ff5d5d',
  jade: '#6dcc7a',
  sapphire: '#5aa7ff',
  topaz: '#ffd36a',
  amethyst: '#c084fc',
  moonstone: '#d8f3ff',
}

export const GEM_MAX_LV = 6

export const SOCKET_CAP: Record<SlotId, number> = {
  weapon: 5,
  armor: 5,
  helm: 5,
  bracer: 5,
  boots: 5,
  jade: 5,
}

export const BOW_ARROW_SKILLS = {
  連珠箭: '連續射出 3 箭',
  烈火箭: '命中附加灼燒',
  追蹤箭: '必中，無視閃避',
  破天箭: '隨機造成 1~5 倍傷害',
} as const

export const BOWS = [
  {
    name: '追風弓',
    atk: 6,
    def: 3,
    hp: 30,
    crit: 0,
    ignoreDef: 0,
    power: 36,
    proc: 0.18,
    color: '#2E4A3A',
    secondary: '#7FB08A',
    accent: '#C8E6C9',
    art: 'bows/bow_0.webp',
    skills: [] as { name: keyof typeof BOW_ARROW_SKILLS; desc: string }[],
  },
  {
    name: '裂雲弩',
    atk: 12,
    def: 6,
    hp: 60,
    crit: 0,
    ignoreDef: 0,
    power: 72,
    proc: 0.22,
    color: '#3B4654',
    secondary: '#8FA6BF',
    accent: '#5CC8FF',
    art: 'bows/bow_1.webp',
    skills: [{ name: '連珠箭' as const, desc: BOW_ARROW_SKILLS.連珠箭 }],
  },
  {
    name: '落日神弓',
    atk: 20,
    def: 10,
    hp: 100,
    crit: 0,
    ignoreDef: 0,
    power: 120,
    proc: 0.26,
    color: '#C2410C',
    secondary: '#F59E0B',
    accent: '#FFE08A',
    art: 'bows/bow_2.webp',
    skills: [
      { name: '連珠箭' as const, desc: BOW_ARROW_SKILLS.連珠箭 },
      { name: '烈火箭' as const, desc: BOW_ARROW_SKILLS.烈火箭 },
    ],
  },
  {
    name: '射雕天弓',
    atk: 32,
    def: 16,
    hp: 160,
    crit: 0,
    ignoreDef: 0,
    power: 190,
    proc: 0.3,
    color: '#D4A017',
    secondary: '#FFF1B8',
    accent: '#FFFFFF',
    art: 'bows/bow_3.webp',
    skills: [
      { name: '連珠箭' as const, desc: BOW_ARROW_SKILLS.連珠箭 },
      { name: '烈火箭' as const, desc: BOW_ARROW_SKILLS.烈火箭 },
      { name: '追蹤箭' as const, desc: BOW_ARROW_SKILLS.追蹤箭 },
    ],
  },
  {
    name: '軒轅破天弓',
    atk: 48,
    def: 24,
    hp: 240,
    crit: 0.05,
    ignoreDef: 0.08,
    power: 280,
    proc: 0.36,
    color: '#B8860B',
    secondary: '#FFE9A3',
    accent: '#FFFBE6',
    art: 'bows/bow_4.webp',
    skills: [
      { name: '連珠箭' as const, desc: BOW_ARROW_SKILLS.連珠箭 },
      { name: '烈火箭' as const, desc: BOW_ARROW_SKILLS.烈火箭 },
      { name: '追蹤箭' as const, desc: BOW_ARROW_SKILLS.追蹤箭 },
      { name: '破天箭' as const, desc: BOW_ARROW_SKILLS.破天箭 },
    ],
  },
]

export const BOW_BLESSING_MAX = 100

export const DUNGEON_ORDER: DungeonId[] = ['combo', 'maze', 'beasts']

export const DUNGEONS: Record<
  DungeonId,
  {
    id: DungeonId
    name: string
    desc: string
    recLevel: number
    viewMap: MapId
    spawnX: number
    spawnY: number
    maxWave: number
    timeLimit: number
    reward: string
  }
> = {
  combo: {
    id: 'combo',
    name: '連斬副本',
    desc: '限時三息百息之內連破八波精英與魔頭，專為疊加連斬絕技而設。',
    recLevel: 1,
    viewMap: 'bamboo',
    spawnX: 960,
    spawnY: 540,
    maxWave: 8,
    timeLimit: 180,
    reward: '大量經驗、銀兩、秘笈與寶石',
  },
  maze: {
    id: 'maze',
    name: '迷蹤陣',
    desc: '五重迷蹤陣法，守護者層層加劇。通關可獲經脈銅人、煉骨丹與精鐵寶石。',
    recLevel: 4,
    viewMap: 'frost',
    spawnX: 960,
    spawnY: 540,
    maxWave: 5,
    timeLimit: 0,
    reward: '經脈銅人、煉骨丹、精鐵與寶石',
  },
  beasts: {
    id: 'beasts',
    name: '四聖獸副本',
    desc: '依序挑戰青龍、白虎、朱雀、玄武。聖獸各懷元素殺招，通關必得紫金裝、高階寶石與秘笈。',
    recLevel: 8,
    viewMap: 'altar',
    spawnX: 960,
    spawnY: 540,
    maxWave: 4,
    timeLimit: 0,
    reward: '紫／金裝、高階寶石、秘笈',
  },
}

export const BEASTS: Record<
  BeastId,
  { name: string; sprite: 'dragon' | 'wolf' | 'phoenix' | 'golem'; aura: string; color: string; element: string }
> = {
  qinglong: { name: '青龍', sprite: 'dragon', aura: '#4dffb0', color: '#1f8a62', element: '木靈' },
  baihu: { name: '白虎', sprite: 'wolf', aura: '#f4f0e0', color: '#c8c0a8', element: '金煞' },
  zhuque: { name: '朱雀', sprite: 'phoenix', aura: '#ff6a3a', color: '#c43a22', element: '離火' },
  xuanwu: { name: '玄武', sprite: 'golem', aura: '#6ec8ff', color: '#2a5a78', element: '玄水' },
}

export const BEAST_ORDER: BeastId[] = ['qinglong', 'baihu', 'zhuque', 'xuanwu']

export const CART_ORDER: CartQuality[] = ['white', 'green', 'blue', 'purple', 'gold']

export const CART_NAMES: Record<CartQuality, string> = {
  white: '白鏢車',
  green: '綠鏢車',
  blue: '藍鏢車',
  purple: '紫鏢車',
  gold: '金鏢車',
}

export const CART_COLORS: Record<CartQuality, string> = {
  white: '#d9d3c5',
  green: '#6dcc7a',
  blue: '#5aa7ff',
  purple: '#c084fc',
  gold: '#ffd36a',
}

export const CART_MUL: Record<CartQuality, number> = {
  white: 1,
  green: 1.35,
  blue: 1.8,
  purple: 2.4,
  gold: 3.2,
}

export const ESCORT_REFRESH_COST = 40
export const COPPER_MAN_PRICE = 180
export const BOW_STONE_PRICE = 120
export const GEM_PRICE = 60
