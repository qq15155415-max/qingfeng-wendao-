import type { ArtifactId, HiddenId, HiddenVisualId, PersistState } from './types'
import type { AssetPath } from './assets'

export const ARTIFACT_ART: Record<ArtifactId, AssetPath> = {
  xuanyuan: 'ui/relics/artifact_0.webp',
  pangu: 'ui/relics/artifact_1.webp',
  donghuang: 'ui/relics/artifact_2.webp',
  lianyao: 'ui/relics/artifact_3.webp',
  kunlun: 'ui/relics/artifact_4.webp',
}

export const HIDDEN_ART: Record<HiddenId, AssetPath> = {
  jinqian: 'ui/relics/hidden_4.webp',
  feihuang: 'ui/relics/hidden_2.webp',
  shuaishou: 'ui/relics/hidden_2.webp',
  meihua: 'ui/relics/hidden_0.webp',
  ziwu: 'ui/relics/hidden_0.webp',
  bingpo: 'ui/relics/hidden_3.webp',
  kongque: 'ui/relics/hidden_1.webp',
}

export const HIDDEN_VISUAL: Record<HiddenId, HiddenVisualId> = {
  jinqian: 'jinshe',
  feihuang: 'xiaoli',
  shuaishou: 'xiaoli',
  meihua: 'lihua',
  ziwu: 'lihua',
  bingpo: 'bingpo',
  kongque: 'kongque',
}

export const ARTIFACT_ORDER: ArtifactId[] = ['xuanyuan', 'pangu', 'donghuang', 'lianyao', 'kunlun']
export const HIDDEN_ORDER: HiddenId[] = ['jinqian', 'feihuang', 'shuaishou', 'meihua', 'ziwu', 'bingpo', 'kongque']

export const HIDDEN_GRID = 14
export const HIDDEN_ICD = 0.9

export const HIDDEN_BREAKTHROUGHS = [
  { mat: 'rose' as const, matN: 1, gold: 25000, qi: 10, base: 0.3, luckCap: 10 },
  { mat: 'rose' as const, matN: 1, gold: 50000, qi: 10, base: 0.15, luckCap: 15 },
  { mat: 'target' as const, matN: 5, gold: 10000, qi: 10, base: 0.05, luckCap: 350 },
  { mat: 'target' as const, matN: 10, gold: 10000, qi: 10, base: 0.05, luckCap: 650 },
  { mat: 'target' as const, matN: 20, gold: 20000, qi: 10, base: 0.05, luckCap: 800 },
  { mat: 'target' as const, matN: 30, gold: 35000, qi: 10, base: 0.05, luckCap: 1400 },
]

export interface RelicPalette {
  glow: string
  border: string
  accent: string
  tag: string
}

export const ARTIFACT_PALETTE: Record<ArtifactId, RelicPalette> = {
  xuanyuan: { glow: '#FFC14A', border: '#F0C35A', accent: '#FF7A2A', tag: '金火' },
  pangu: { glow: '#FFB23F', border: '#E8B23A', accent: '#FF8A2A', tag: '金火' },
  donghuang: { glow: '#F2C14E', border: '#E0B84A', accent: '#FF9A3A', tag: '金火' },
  lianyao: { glow: '#A855F7', border: '#C084FC', accent: '#7C3AED', tag: '紫金' },
  kunlun: { glow: '#6FD0FF', border: '#A8ECFF', accent: '#38BDF8', tag: '冰魄' },
}

export const HIDDEN_PALETTE: Record<HiddenId, RelicPalette> = {
  jinqian: { glow: '#F5C542', border: '#FDE68A', accent: '#F59E0B', tag: '金鏢' },
  feihuang: { glow: '#F43F5E', border: '#E2E8F0', accent: '#FB7185', tag: '飛石' },
  shuaishou: { glow: '#F43F5E', border: '#E2E8F0', accent: '#FB7185', tag: '甩箭' },
  meihua: { glow: '#7DD3FC', border: '#E0F2FE', accent: '#38BDF8', tag: '梅花' },
  ziwu: { glow: '#7DD3FC', border: '#E0F2FE', accent: '#38BDF8', tag: '子午' },
  bingpo: { glow: '#67E8F9', border: '#E0F2FE', accent: '#22D3EE', tag: '冰魄' },
  kongque: { glow: '#34D399', border: '#D4AF37', accent: '#F5D76E', tag: '翠金' },
}

export const ARTIFACTS: Record<
  ArtifactId,
  {
    id: ArtifactId
    name: string
    desc: string
    color: string
    unlockLevel: number
    awakenCost: { essence: number; gold: number; qi: number }
    atk: number
    def: number
    hp: number
    crit: number
    proc: string
  }
> = {
  xuanyuan: {
    id: 'xuanyuan',
    name: '軒轅青鋒',
    desc: '上古神劍，劍氣化龍。覺醒後環繞俠客，並定期降下金色劍雨。',
    color: '#FFC83D',
    unlockLevel: 8,
    awakenCost: { essence: 4, gold: 280, qi: 24 },
    atk: 18,
    def: 4,
    hp: 40,
    crit: 0.02,
    proc: '金色劍雨',
  },
  pangu: {
    id: 'pangu',
    name: '盤古開天印',
    desc: '開天神印，鎮壓八荒。震波擴散時重創周遭群敵。',
    color: '#FFB23F',
    unlockLevel: 14,
    awakenCost: { essence: 8, gold: 520, qi: 36 },
    atk: 14,
    def: 16,
    hp: 90,
    crit: 0.01,
    proc: '開天震波',
  },
  donghuang: {
    id: 'donghuang',
    name: '東皇太一鐘',
    desc: '太一金鐘，音波裂空。週期震鳴可遲滯並重創近敵。',
    color: '#F2C14E',
    unlockLevel: 20,
    awakenCost: { essence: 12, gold: 860, qi: 48 },
    atk: 16,
    def: 18,
    hp: 120,
    crit: 0.015,
    proc: '太一鐘鳴',
  },
  lianyao: {
    id: 'lianyao',
    name: '煉妖紫金壺',
    desc: '紫金寶壺吞吐妖氛，煉化敵勢並回饋真氣。',
    color: '#A855F7',
    unlockLevel: 28,
    awakenCost: { essence: 16, gold: 1280, qi: 60 },
    atk: 22,
    def: 12,
    hp: 80,
    crit: 0.03,
    proc: '紫金煉妖',
  },
  kunlun: {
    id: 'kunlun',
    name: '崑崙冰魄鏡',
    desc: '冰魄寶鏡映照寒芒，凍結來敵並激發霜華劍雨。',
    color: '#6FD0FF',
    unlockLevel: 36,
    awakenCost: { essence: 22, gold: 1800, qi: 80 },
    atk: 26,
    def: 14,
    hp: 110,
    crit: 0.025,
    proc: '冰魄霜雨',
  },
}

function hiddenTierStats(tier: number) {
  const t = Math.max(0, Math.min(6, tier))
  const u = t / 6
  return {
    dmg: 0.16 + u * 0.28,
    range: 12 + u * 18,
    targets: Math.max(1, Math.round(1 + u * 3)),
    proc: 0.12 + u * 0.32,
  }
}

export const HIDDENS: Record<
  HiddenId,
  {
    id: HiddenId
    name: string
    desc: string
    color: string
    unlockLevel: number
    forgeCost: { ore: number; gold: number }
    atk: number
    crit: number
    pierce: number
    status: 'poison' | 'slow' | 'bleed'
    statusLabel: string
    tier: number
    dmg: number
    range: number
    targets: number
    proc: number
  }
> = {
  jinqian: {
    id: 'jinqian',
    name: '金錢鏢',
    desc: '金錢幫入門暗器，出手迅疾，可遲滯來敵。',
    color: '#E6B422',
    unlockLevel: 1,
    forgeCost: { ore: 0, gold: 0 },
    atk: 6,
    crit: 0.02,
    pierce: 0.06,
    status: 'slow',
    statusLabel: '遲緩',
    tier: 0,
    ...hiddenTierStats(0),
  },
  feihuang: {
    id: 'feihuang',
    name: '飛蝗石',
    desc: '飛蝗石密如雨點，中者氣血翻湧。',
    color: '#C8202F',
    unlockLevel: 1,
    forgeCost: { ore: 1, gold: 25000 },
    atk: 8,
    crit: 0.025,
    pierce: 0.08,
    status: 'bleed',
    statusLabel: '裂創',
    tier: 1,
    ...hiddenTierStats(1),
  },
  shuaishou: {
    id: 'shuaishou',
    name: '甩手箭',
    desc: '甩手箭例無虛發，貫甲裂骨。',
    color: '#C8202F',
    unlockLevel: 1,
    forgeCost: { ore: 1, gold: 50000 },
    atk: 10,
    crit: 0.03,
    pierce: 0.1,
    status: 'bleed',
    statusLabel: '裂創',
    tier: 2,
    ...hiddenTierStats(2),
  },
  meihua: {
    id: 'meihua',
    name: '梅花針',
    desc: '梅花針細密如雨，附帶流血。',
    color: '#E23A3A',
    unlockLevel: 1,
    forgeCost: { ore: 5, gold: 10000 },
    atk: 12,
    crit: 0.035,
    pierce: 0.12,
    status: 'bleed',
    statusLabel: '流血',
    tier: 3,
    ...hiddenTierStats(3),
  },
  ziwu: {
    id: 'ziwu',
    name: '子午釘',
    desc: '子午釘專破護體真氣，附帶麻木。',
    color: '#F5C542',
    unlockLevel: 1,
    forgeCost: { ore: 10, gold: 10000 },
    atk: 14,
    crit: 0.04,
    pierce: 0.14,
    status: 'slow',
    statusLabel: '麻木',
    tier: 4,
    ...hiddenTierStats(4),
  },
  bingpo: {
    id: 'bingpo',
    name: '冰魄針',
    desc: '冰魄針寒氣入脈，遲滯身法。',
    color: '#4FB8FF',
    unlockLevel: 1,
    forgeCost: { ore: 20, gold: 20000 },
    atk: 16,
    crit: 0.045,
    pierce: 0.16,
    status: 'slow',
    statusLabel: '霜緩',
    tier: 5,
    ...hiddenTierStats(5),
  },
  kongque: {
    id: 'kongque',
    name: '孔雀翎',
    desc: '孔雀翎五彩齊射，見血封喉，附帶劇毒。',
    color: '#1FBF6A',
    unlockLevel: 1,
    forgeCost: { ore: 30, gold: 35000 },
    atk: 20,
    crit: 0.055,
    pierce: 0.18,
    status: 'poison',
    statusLabel: '劇毒',
    tier: 6,
    ...hiddenTierStats(6),
  },
}

export function hiddenByTier(tier: number): HiddenId {
  return HIDDEN_ORDER[Math.max(0, Math.min(HIDDEN_ORDER.length - 1, tier))]!
}

export function hiddenBreakthroughChance(tier: number, blessing: number): number {
  const step = HIDDEN_BREAKTHROUGHS[tier]
  if (!step) return 0
  const luck = Math.max(0, Math.min(step.luckCap, blessing))
  return Math.min(1, step.base + (1 - step.base) * (luck / Math.max(1, step.luckCap)))
}

export function emptyArtifacts(): Partial<Record<ArtifactId, { awakened: boolean; star: number }>> {
  return {}
}

export function emptyHiddens(): Partial<Record<HiddenId, { forged: boolean; rank: number }>> {
  return { jinqian: { forged: true, rank: 1 } }
}

export function artifactStarCost(star: number): { essence: number; gold: number } {
  return { essence: 2 + star * 2, gold: 160 + star * 140 }
}

export function hiddenRankCost(rank: number): { ore: number; gold: number } {
  return { ore: 1 + rank, gold: 80 + rank * 70 }
}

export function relicBonuses(save: PersistState): {
  atk: number
  def: number
  hp: number
  crit: number
  pierce: number
  power: number
} {
  let atk = 0
  let def = 0
  let hp = 0
  let crit = 0
  let pierce = 0
  const artId = save.artifactId
  if (artId) {
    const st = save.artifacts?.[artId]
    const defn = ARTIFACTS[artId]
    if (st?.awakened && defn) {
      const mul = 1 + (st.star ?? 0) * 0.18
      atk += defn.atk * mul
      def += defn.def * mul
      hp += defn.hp * mul
      crit += defn.crit * mul
    }
  }
  const hid = save.hiddenId && HIDDENS[save.hiddenId] ? save.hiddenId : hiddenByTier(save.hiddenTier ?? 0)
  if (hid) {
    const defn = HIDDENS[hid]
    if (defn) {
      const mul = 1 + (save.hiddenTier ?? defn.tier) * 0.08
      atk += defn.atk * mul
      crit += defn.crit * mul
      pierce += defn.pierce * mul
    }
  }
  const power = Math.floor(atk * 8 + def * 6 + hp * 0.35 + crit * 220 + pierce * 160)
  return { atk, def, hp, crit, pierce, power }
}
