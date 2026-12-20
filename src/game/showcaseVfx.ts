export interface ShowcasePalette {
  primary: string
  secondary: string
  accent: string
}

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

export function tierIntensity(tier: number, maxTier: number): number {
  if (maxTier <= 0) return 0.55
  return 0.42 + (Math.max(0, Math.min(maxTier, tier)) / maxTier) * 0.58
}
