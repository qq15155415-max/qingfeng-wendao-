import type { ArtifactId, HiddenId } from './types'

export interface ShowcasePalette {
  primary: string
  secondary: string
  accent: string
}

export type ShowcaseVfxStyle =
  | 'sword_dragon_pillar'
  | 'imperial_seal_quake'
  | 'bell_sonic_ripples'
  | 'gourd_spirit_vortex'
  | 'frost_mirror_prism'
  | 'needle_fan_barrage'
  | 'peacock_iridescent_fan'
  | 'crimson_flash_slash'
  | 'icicle_chill_mist'
  | 'golden_serpent_arc'
  | 'wind_gallop'
  | 'earth_thunder'
  | 'moon_frost'
  | 'solar_roar_flame'
  | 'qilin_inferno'
  | 'dragon_tempest'
  | 'jade_lotus_aura'
  | 'cosmic_starlight'
  | 'wind_converge'
  | 'gale_volley'
  | 'sun_flare'
  | 'sky_thunder_string'
  | 'sovereign_beam'

export const ARTIFACT_VFX_STYLE: Record<ArtifactId, ShowcaseVfxStyle> = {
  xuanyuan: 'sword_dragon_pillar',
  pangu: 'imperial_seal_quake',
  donghuang: 'bell_sonic_ripples',
  lianyao: 'gourd_spirit_vortex',
  kunlun: 'frost_mirror_prism',
}

export const HIDDEN_VFX_STYLE: Record<HiddenId, ShowcaseVfxStyle> = {
  jinqian: 'golden_serpent_arc',
  feihuang: 'crimson_flash_slash',
  shuaishou: 'crimson_flash_slash',
  meihua: 'needle_fan_barrage',
  ziwu: 'needle_fan_barrage',
  bingpo: 'icicle_chill_mist',
  kongque: 'peacock_iridescent_fan',
}

export const MOUNT_VFX_STYLE: ShowcaseVfxStyle[] = [
  'wind_gallop',
  'earth_thunder',
  'moon_frost',
  'solar_roar_flame',
  'qilin_inferno',
  'dragon_tempest',
  'jade_lotus_aura',
  'cosmic_starlight',
]

export const BOW_VFX_STYLE: ShowcaseVfxStyle[] = [
  'wind_converge',
  'gale_volley',
  'sun_flare',
  'sky_thunder_string',
  'sovereign_beam',
]

export const MOUNT_VFX: ShowcasePalette[] = [
  { primary: '#F0C35A', secondary: '#FFE7A8', accent: '#FFF6D8' },
  { primary: '#F5B942', secondary: '#FFD36A', accent: '#FFF1B8' },
  { primary: '#C9D7E8', secondary: '#7DD3FC', accent: '#EAF4FF' },
  { primary: '#FFD36A', secondary: '#FFB23E', accent: '#FFF3C4' },
  { primary: '#FF5A2A', secondary: '#FFB23E', accent: '#FFE08A' },
  { primary: '#38BDF8', secondary: '#67E8F9', accent: '#9FD8FF' },
  { primary: '#34D399', secondary: '#A7F3D0', accent: '#6EE7B7' },
  { primary: '#A78BFA', secondary: '#F5D76E', accent: '#FDE68A' },
]

export const BOW_VFX: ShowcasePalette[] = [
  { primary: '#34D399', secondary: '#A7F3D0', accent: '#C8E6C9' },
  { primary: '#94A3B8', secondary: '#67E8F9', accent: '#E0F2FE' },
  { primary: '#F97316', secondary: '#FBBF24', accent: '#FFE08A' },
  { primary: '#38BDF8', secondary: '#F5D76E', accent: '#FFF1B8' },
  { primary: '#F5C542', secondary: '#FFE9A3', accent: '#FFFBE6' },
]

export function mountVfxPalette(tier: number): ShowcasePalette {
  return MOUNT_VFX[Math.max(0, Math.min(MOUNT_VFX.length - 1, tier))] ?? MOUNT_VFX[0]!
}

export function bowVfxPalette(tier: number): ShowcasePalette {
  return BOW_VFX[Math.max(0, Math.min(BOW_VFX.length - 1, tier))] ?? BOW_VFX[0]!
}

export function mountVfxStyle(tier: number): ShowcaseVfxStyle {
  return MOUNT_VFX_STYLE[Math.max(0, Math.min(MOUNT_VFX_STYLE.length - 1, tier))] ?? MOUNT_VFX_STYLE[0]!
}

export function bowVfxStyle(tier: number): ShowcaseVfxStyle {
  return BOW_VFX_STYLE[Math.max(0, Math.min(BOW_VFX_STYLE.length - 1, tier))] ?? BOW_VFX_STYLE[0]!
}

export function tierIntensity(tier: number, maxTier: number): number {
  if (maxTier <= 0) return 0.55
  return 0.42 + (Math.max(0, Math.min(maxTier, tier)) / maxTier) * 0.58
}
