export const ASSET_PATHS = [
  'maps/map_bamboo.webp',
  'maps/map_desert.webp',
  'maps/map_cliff.webp',
  'maps/map_altar.webp',
  'props/prop_pillar.webp',
  'props/prop_tree.webp',
  'props/prop_lantern.webp',
  'heroes/hero_qinglian.webp',
  'heroes/hero_cangming.webp',
  'heroes/hero_xuanyang.webp',
  'heroes/hero_hanshuang.webp',
  'portraits/portrait_qinglian.webp',
  'portraits/portrait_cangming.webp',
  'portraits/portrait_xuanyang.webp',
  'portraits/portrait_hanshuang.webp',
  'mounts/mount_horse.webp',
  'mounts/mount_wolf.webp',
  'mounts/mount_phoenix.webp',
  'mounts/mount_dragon.webp',
  'enemies/mob_bandit.webp',
  'enemies/mob_serpent.webp',
  'enemies/mob_golem.webp',
  'enemies/boss_demon.webp',
  'vfx/vfx_blade_arc.webp',
  'vfx/vfx_fire_burst.webp',
  'vfx/vfx_ice_nova.webp',
  'vfx/vfx_shield_dome.webp',
  'vfx/vfx_ground_seal.webp',
  'ui/title_bg.webp',
] as const

export type AssetPath = (typeof ASSET_PATHS)[number]

export interface AssetBank {
  images: Record<AssetPath, HTMLImageElement>
}

let bank: AssetBank | null = null
let loading: Promise<AssetBank> | null = null

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}assets/${path}`
}

export function getAssets(): AssetBank {
  if (!bank) throw new Error('畫卷尚未展開')
  return bank
}

export function assetsReady(): boolean {
  return bank !== null
}

function loadImage(path: AssetPath): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`無法載入 ${path}`))
    img.src = assetUrl(path)
  })
}

export function loadAssets(onProgress?: (loaded: number, total: number) => void): Promise<AssetBank> {
  if (bank) {
    onProgress?.(ASSET_PATHS.length, ASSET_PATHS.length)
    return Promise.resolve(bank)
  }
  if (loading) return loading

  loading = (async () => {
    const images = {} as Record<AssetPath, HTMLImageElement>
    let loaded = 0
    const total = ASSET_PATHS.length
    onProgress?.(0, total)
    await Promise.all(
      ASSET_PATHS.map(async (path) => {
        images[path] = await loadImage(path)
        loaded += 1
        onProgress?.(loaded, total)
      }),
    )
    bank = { images }
    return bank
  })()

  return loading
}

export function img(path: AssetPath): HTMLImageElement {
  return getAssets().images[path]
}
