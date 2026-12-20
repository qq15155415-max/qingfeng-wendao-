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
export const WORLD_W = 3200
export const WORLD_H = 1800
export const WORLD_SCALE_X = WORLD_W / 2240
export const WORLD_SCALE_Y = WORLD_H / 1260
export const DUNGEON_W = 1920
export const DUNGEON_H = 1080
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
    name: '青雲城・竹林城郊',
    desc: '白石廣場、蓮渠拱橋與朱柱亭台。初入江湖的試煉之地。',
    unlockLevel: 1,
    sky: ['#d8efe4', '#b7d8c8'],
    ground: ['#d9d3c4', '#c4bba8'],
    fog: 'rgba(255, 244, 214, 0.02)',
    enemies: ['竹葉盜', '青竹蛇', '迷途刀客'],
    boss: '竹林鎮守',
    art: 'v3/map_city_plaza.webp',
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
    art: 'maps/map_bamboo.webp',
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
    name: '玄冥祭壇',
    desc: '古壇幽火不熄，祭主率傀儡鎮守禁地。',
    unlockLevel: 15,
    sky: ['#efe0b8', '#c4a46a'],
    ground: ['#d8c49a', '#8a7048'],
    fog: 'rgba(255, 196, 90, 0.05)',
    enemies: ['祭壇傀儡', '玄冥祭司', '血符衛'],
    boss: '鎮殿魔王',
    art: 'v3/map_dungeon_arena.webp',
    levelMax: 24,
    region: '玄冥祭壇',
  },
  peach: {
    id: 'peach',
    name: '江南桃花渡',
    desc: '桃花夾岸，石橋橫波。水賊與劍奴盤踞渡口。',
    unlockLevel: 10,
    sky: ['#f7d6e4', '#f0b8c8'],
    ground: ['#d8c8b0', '#b9a48a'],
    fog: 'rgba(255, 196, 210, 0.06)',
    enemies: ['太湖水賊', '桃花劍奴'],
    boss: '血手浪人',
    art: 'maps/map_peach_harbor.webp',
    levelMax: 22,
    region: '江南桃花渡',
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
  yangwei: '攻擊、會心',
  yinwei: '氣血、防禦',
  yangqiao: '閃避、身法',
  yinqiao: '真氣回復、閃避',
  dai: '防禦',
  chong: '會心、內力',
  ren: '氣血',
  du: '攻擊',
}

export const MERIDIAN_NODES = 6

export const QINGGONG = [
  { name: '踏雪無痕', costXiuwei: 0, costGold: 0, dist: 150, iframe: 0.28, stamina: 100, jump: 46 },
  { name: '流雲踏月', costXiuwei: 40, costGold: 180, dist: 190, iframe: 0.36, stamina: 115, jump: 58 },
  { name: '扶搖直上', costXiuwei: 120, costGold: 520, dist: 230, iframe: 0.46, stamina: 130, jump: 74 },
  { name: '御風登仙', costXiuwei: 280, costGold: 1400, dist: 280, iframe: 0.58, stamina: 150, jump: 92 },
]

export const MOUNTS = [
  { name: '青雲駿馬', spd: 1.12, atk: 4, hp: 20, power: 40, color: '#a14a32', mane: '#5a2418' },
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
  { need: 0, atk: 0, crit: 0, exp: 0, eliteMul: 1, label: '', bonus: '' },
  { need: 10, atk: 0.08, crit: 0.02, exp: 0.1, eliteMul: 1, label: '十連斬', bonus: '攻擊+8% 經驗+10%' },
  { need: 30, atk: 0.16, crit: 0.04, exp: 0.2, eliteMul: 1, label: '三十連斬', bonus: '攻擊+16% 經驗+20%' },
  { need: 50, atk: 0.15, crit: 0.05, exp: 0.1, eliteMul: 1, label: '破竹', bonus: '經驗+10% 攻擊+15%' },
  { need: 100, atk: 0.22, crit: 0.07, exp: 0.2, eliteMul: 2, label: '百連', bonus: '經驗+20% 精英魔頭傷害×2' },
  { need: 200, atk: 0.3, crit: 0.1, exp: 0.3, eliteMul: 3, label: '如麻', bonus: '經驗+30% 精英魔頭傷害×3' },
]

export const GEM_ORDER: GemId[] = ['ruby', 'jade', 'sapphire', 'topaz']

export const GEM_NAMES: Record<GemId, string> = {
  ruby: '紅寶石',
  jade: '翡翠',
  sapphire: '藍寶石',
  topaz: '黃寶石',
}

export const GEM_STATS: Record<GemId, string> = {
  ruby: '攻擊',
  jade: '氣血',
  sapphire: '防禦',
  topaz: '暴擊',
}

export const GEM_COLORS: Record<GemId, string> = {
  ruby: '#ff5d5d',
  jade: '#6dcc7a',
  sapphire: '#5aa7ff',
  topaz: '#ffd36a',
}

export const GEM_MAX_LV = 5

export const SOCKET_CAP: Record<SlotId, number> = {
  weapon: 3,
  armor: 3,
  helm: 2,
  bracer: 2,
  boots: 2,
  jade: 3,
}

export const BOWS = [
  { name: '追風弓', atk: 6, power: 36, proc: 0.18 },
  { name: '裂雲弩', atk: 12, power: 72, proc: 0.22 },
  { name: '落日神弓', atk: 20, power: 120, proc: 0.26 },
  { name: '射雕天弓', atk: 32, power: 190, proc: 0.3 },
  { name: '軒轅破天弓', atk: 48, power: 280, proc: 0.36 },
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
    desc: '五重迷蹤陣法，守護者層層加劇。通關可獲經脈銅人、坐騎進階丹與精鐵寶石。',
    recLevel: 4,
    viewMap: 'frost',
    spawnX: 960,
    spawnY: 540,
    maxWave: 5,
    timeLimit: 0,
    reward: '經脈銅人、坐騎進階丹、精鐵與寶石',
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
