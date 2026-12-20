import type { AssetPath } from './assets'

export function mountArt(tier: number): AssetPath {
  if (tier >= 4) return 'mounts/mount_dragon.webp'
  if (tier >= 3) return 'mounts/mount_phoenix.webp'
  if (tier >= 2) return 'mounts/mount_wolf.webp'
  return 'mounts/mount_horse.webp'
}
