import type { ArtifactId, HiddenId, PersistState } from './types'
import type { AssetPath } from './assets'

export const ARTIFACT_ART: Record<ArtifactId, AssetPath> = {
  xuanyuan: 'ui/relics/artifact_0.webp',
  pangu: 'ui/relics/artifact_1.webp',
  donghuang: 'ui/relics/artifact_2.webp',
  lianyao: 'ui/relics/artifact_3.webp',
  kunlun: 'ui/relics/artifact_4.webp',
}

export const HIDDEN_ART: Record<HiddenId, AssetPath> = {
  lihua: 'ui/relics/hidden_0.webp',
  kongque: 'ui/relics/hidden_1.webp',
  xiaoli: 'ui/relics/hidden_2.webp',
  bingpo: 'ui/relics/hidden_3.webp',
  jinshe: 'ui/relics/hidden_4.webp',
}

export const ARTIFACT_ORDER: ArtifactId[] = ['xuanyuan', 'pangu', 'donghuang', 'lianyao', 'kunlun']
export const HIDDEN_ORDER: HiddenId[] = ['lihua', 'kongque', 'xiaoli', 'bingpo', 'jinshe']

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
  lihua: { glow: '#7DD3FC', border: '#E0F2FE', accent: '#38BDF8', tag: '冰魄' },
  kongque: { glow: '#34D399', border: '#D4AF37', accent: '#F5D76E', tag: '翠金' },
  xiaoli: { glow: '#F43F5E', border: '#E2E8F0', accent: '#FB7185', tag: '赤銀' },
  bingpo: { glow: '#67E8F9', border: '#E0F2FE', accent: '#22D3EE', tag: '冰魄' },
  jinshe: { glow: '#F5C542', border: '#FDE68A', accent: '#F59E0B', tag: '金火' },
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
  }
> = {
  lihua: {
    id: 'lihua',
    name: '暴雨梨花針',
    desc: '細針如雨，中者氣血翻湧，附帶流血。',
    color: '#E23A3A',
    unlockLevel: 6,
    forgeCost: { ore: 3, gold: 180 },
    atk: 8,
    crit: 0.03,
    pierce: 0.08,
    status: 'bleed',
    statusLabel: '流血',
  },
  kongque: {
    id: 'kongque',
    name: '孔雀翎',
    desc: '五彩翎羽齊射，見血封喉，附帶劇毒。',
    color: '#1FBF6A',
    unlockLevel: 12,
    forgeCost: { ore: 6, gold: 360 },
    atk: 12,
    crit: 0.04,
    pierce: 0.1,
    status: 'poison',
    statusLabel: '劇毒',
  },
  xiaoli: {
    id: 'xiaoli',
    name: '小李飛刀',
    desc: '例無虛發的飛刀，貫甲裂骨，附帶流血。',
    color: '#C8202F',
    unlockLevel: 18,
    forgeCost: { ore: 9, gold: 620 },
    atk: 18,
    crit: 0.06,
    pierce: 0.16,
    status: 'bleed',
    statusLabel: '裂創',
  },
  bingpo: {
    id: 'bingpo',
    name: '冰魄銀針',
    desc: '寒針入脈，遲滯身法，附帶霜緩。',
    color: '#4FB8FF',
    unlockLevel: 26,
    forgeCost: { ore: 12, gold: 980 },
    atk: 16,
    crit: 0.045,
    pierce: 0.12,
    status: 'slow',
    statusLabel: '霜緩',
  },
  jinshe: {
    id: 'jinshe',
    name: '金蛇錐',
    desc: '金蛇吐信，錐影連環，附帶劇毒。',
    color: '#E6B422',
    unlockLevel: 34,
    forgeCost: { ore: 16, gold: 1460 },
    atk: 22,
    crit: 0.055,
    pierce: 0.18,
    status: 'poison',
    statusLabel: '蛇毒',
  },
}

export function emptyArtifacts(): Partial<Record<ArtifactId, { awakened: boolean; star: number }>> {
  return {}
}

export function emptyHiddens(): Partial<Record<HiddenId, { forged: boolean; rank: number }>> {
  return {}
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
  const hid = save.hiddenId
  if (hid) {
    const st = save.hiddenWeapons?.[hid]
    const defn = HIDDENS[hid]
    if (st?.forged && defn) {
      const mul = 1 + (st.rank ?? 0) * 0.14
      atk += defn.atk * mul
      crit += defn.crit * mul
      pierce += defn.pierce * mul
    }
  }
  const power = Math.floor(atk * 8 + def * 6 + hp * 0.35 + crit * 220 + pierce * 160)
  return { atk, def, hp, crit, pierce, power }
}
