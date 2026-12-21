import { HANDPAINTED_ANIM_PATHS, loadHandpaintedAnims } from './handpaintedAnims'

export const ASSET_PATHS = [
  'maps/map_bamboo.webp',
  'maps/map_desert.webp',
  'maps/map_cliff.webp',
  'maps/map_altar.webp',
  'maps/map_peach_harbor.webp',
  'maps/map_bamboo_valley.webp',
  'maps/map_kunlun_snow.webp',
  'maps/map_city_hd.webp',
  'maps/map_qingyun_city.webp',
  'maps/map_bamboo_forest.webp',
  'maps/map_taohua_valley.webp',
  'maps/map_flame_peak.webp',
  'world_hero/world_hero_tier_0.webp',
  'world_hero/world_hero_tier_1.webp',
  'world_hero/world_hero_tier_2.webp',
  'world_hero/world_hero_tier_3.webp',
  'world_hero/rider_hero_tier_0.webp',
  'world_hero/rider_hero_tier_1.webp',
  'world_hero/rider_hero_tier_2.webp',
  'world_hero/rider_hero_tier_3.webp',
  'ui/meridian_body.webp',
  'ui/hero_showcase.webp',
  'ui/relics/artifact_0.webp',
  'ui/relics/artifact_1.webp',
  'ui/relics/artifact_2.webp',
  'ui/relics/artifact_3.webp',
  'ui/relics/artifact_4.webp',
  'ui/relics/hidden_0.webp',
  'ui/relics/hidden_1.webp',
  'ui/relics/hidden_2.webp',
  'ui/relics/hidden_3.webp',
  'ui/relics/hidden_4.webp',
  'artifacts/artifact_0.webp',
  'artifacts/artifact_1.webp',
  'artifacts/artifact_2.webp',
  'artifacts/artifact_3.webp',
  'artifacts/artifact_4.webp',
  'hidden/hidden_0.webp',
  'hidden/hidden_1.webp',
  'hidden/hidden_2.webp',
  'hidden/hidden_3.webp',
  'hidden/hidden_4.webp',
  'icons/weapon_t0.webp',
  'icons/weapon_t1.webp',
  'icons/weapon_t2.webp',
  'icons/weapon_t3.webp',
  'icons/armor_t0.webp',
  'icons/armor_t1.webp',
  'icons/armor_t2.webp',
  'icons/armor_t3.webp',
  'icons/boots_t0.webp',
  'icons/boots_t1.webp',
  'icons/boots_t2.webp',
  'icons/boots_t3.webp',
  'icons/acc_t0.webp',
  'icons/acc_t1.webp',
  'icons/acc_t2.webp',
  'icons/acc_t3.webp',
  'hero_appearances/helm_0.webp',
  'hero_appearances/helm_1.webp',
  'hero_appearances/helm_2.webp',
  'hero_appearances/helm_3.webp',
  'hero_appearances/hero_tier_0.webp',
  'hero_appearances/hero_tier_1.webp',
  'hero_appearances/hero_tier_2.webp',
  'hero_appearances/hero_tier_3.webp',
  'v3/map_city_plaza.webp',
  'v3/map_desert_camp.webp',
  'v3/map_dungeon_arena.webp',
  'v3/prop_pavilion_occlusion.webp',
  'v3/prop_archway_occlusion.webp',
  'v3/ui_hud_bar_frame.webp',
  'v3/ui_hud_bar_frame_slim.webp',
  'v3/ui_portrait_frame.webp',
  'v3/icons/icon_01_azure_sword_slash.webp',
  'v3/icons/icon_02_golden_saber_wave.webp',
  'v3/icons/icon_03_violet_dagger_burst.webp',
  'v3/icons/icon_04_frost_lotus_storm.webp',
  'v3/icons/icon_05_qinggong_feather_boot.webp',
  'v3/icons/icon_06_red_healing_gourd.webp',
  'v3/icons/icon_07_blue_mana_bottle.webp',
  'v3/icons/icon_08_golden_warhorse.webp',
  'v3/icons/icon_09_meditation_lotus.webp',
  'v3/icons/icon_10_martial_scroll_book.webp',
  'v3/icons/icon_11_jade_gem.webp',
  'v3/icons/icon_12_golden_divine_bow.webp',
  'v3/icons/icon_13_crossed_swords_autobattle.webp',
  'v3/icons/icon_14_dungeon_gate.webp',
  'v3/icons/icon_15_escort_banner_cart.webp',
  'v3/icons/icon_16_dragon_meridian.webp',
  'props/prop_pillar.webp',
  'props/prop_tree.webp',
  'props/prop_lantern.webp',
  'anim/hero_qinglian_walk_sheet.webp',
  'anim/hero_qinglian_attack_sheet.webp',
  'anim/mount_horse_gallop_sheet.webp',
  'anim/hero_qinglian_mounted_horse_gallop.webp',
  'anim/hero_qinglian_mounted_horse_idle.webp',
  'sprites/hero_qinglian_walk_12f.webp',
  'sprites/hero_qinglian_walk_back_12f.webp',
  'sprites/hero_qinglian_mounted_horse_12f.webp',
  'sprites/hero_qinglian_mounted_white_horse_12f.webp',
  'sprites/hero_qinglian_mounted_wolf_12f.webp',
  'sprites/hero_qinglian_mounted_qilin_12f.webp',
  'sprites/hero_qinglian_mounted_dragon_12f.webp',
  'sprites/hero_walk_sheet.webp',
  'sprites/hero_attack_sheet.webp',
  'sprites/mount_gallop_sheet.webp',
  'sprites/hero_mounted_sheet.webp',
  'ui/depth/mount_showcase_0_depth.webp',
  'ui/depth/mount_showcase_1_depth.webp',
  'ui/depth/mount_showcase_2_depth.webp',
  'ui/depth/mount_showcase_3_depth.webp',
  'ui/depth/mount_showcase_4_depth.webp',
  'ui/depth/mount_showcase_5_depth.webp',
  'ui/depth/mount_showcase_6_depth.webp',
  'ui/depth/mount_showcase_7_depth.webp',
  'ui/depth/bow_0_depth.webp',
  'ui/depth/bow_1_depth.webp',
  'ui/depth/bow_2_depth.webp',
  'ui/depth/bow_3_depth.webp',
  'ui/depth/bow_4_depth.webp',
  'ui/depth/artifact_0_depth.webp',
  'ui/depth/artifact_1_depth.webp',
  'ui/depth/artifact_2_depth.webp',
  'ui/depth/artifact_3_depth.webp',
  'ui/depth/artifact_4_depth.webp',
  'ui/depth/hidden_0_depth.webp',
  'ui/depth/hidden_1_depth.webp',
  'ui/depth/hidden_2_depth.webp',
  'ui/depth/hidden_3_depth.webp',
  'ui/depth/hidden_4_depth.webp',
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
  'mounts/mount_showcase_0.webp',
  'mounts/mount_showcase_1.webp',
  'mounts/mount_showcase_2.webp',
  'mounts/mount_showcase_3.webp',
  'mounts/mount_showcase_4.webp',
  'mounts/mount_showcase_5.webp',
  'mounts/mount_showcase_6.webp',
  'mounts/mount_showcase_7.webp',
  'bows/bow_0.webp',
  'bows/bow_1.webp',
  'bows/bow_2.webp',
  'bows/bow_3.webp',
  'bows/bow_4.webp',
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
  'skills/skill_basic-strike.webp',
  'skills/skill_sect-starter.webp',
  'skills/skill_lianxin.webp',
  'skills/skill_yeying.webp',
  'skills/skill_lieyang.webp',
  'skills/skill_shuangzhen.webp',
  'skills/skill_flame-palm.webp',
  'skills/skill_ice-art.webp',
  'skills/skill_vajra-shield.webp',
  'skills/skill_earth-slash.webp',
  'skills/skill_sword-rain.webp',
  'skills/skill_thunder-array.webp',
  'skills/skill_taiji-breath.webp',
  'skills/skill_dugu-intent.webp',
  'skills/skill_iron-shirt.webp',
  'skills/skill_gale-qi.webp',
  'sects_pets/sect_qinglian.webp',
  'sects_pets/sect_cangming.webp',
  'sects_pets/sect_xuanyang.webp',
  'sects_pets/sect_hanshuang.webp',
  'sects_pets/pet_0.webp',
  'sects_pets/pet_1.webp',
  'sects_pets/pet_2.webp',
  'sects_pets/pet_3.webp',
  'sects_pets/pet_4.webp',
  'vfx/relics/aura_xuanyuan.webp',
  'vfx/relics/aura_pangu.webp',
  'vfx/relics/aura_donghuang.webp',
  'vfx/relics/aura_lianyao.webp',
  'vfx/relics/aura_kunlun.webp',
  'vfx/relics/proc_xuanyuan.webp',
  'vfx/relics/proc_pangu.webp',
  'vfx/relics/proc_donghuang.webp',
  'vfx/relics/proc_lianyao.webp',
  'vfx/relics/proc_kunlun.webp',
  'vfx/relics/volley_lihua.webp',
  'vfx/relics/volley_kongque.webp',
  'vfx/relics/volley_xiaoli.webp',
  'vfx/relics/volley_bingpo.webp',
  'vfx/relics/volley_jinshe.webp',
  'maps/occlusions/qingyun_city_westhall.webp',
  'maps/occlusions/qingyun_city_swhall.webp',
  'maps/occlusions/qingyun_city_north_tree.webp',
  'maps/occlusions/qingyun_city_south_paifang.webp',
  'maps/occlusions/qingyun_city_east_bridge.webp',
  'maps/occlusions/bamboo_forest_tea_pavilion.webp',
  'maps/occlusions/bamboo_forest_west_bamboo.webp',
  'maps/occlusions/bamboo_forest_east_bamboo.webp',
  'maps/occlusions/bamboo_forest_south_boulder.webp',
  'maps/occlusions/taohua_valley_nw_dead_tree.webp',
  'maps/occlusions/taohua_valley_west_peach_tree.webp',
  'maps/occlusions/taohua_valley_stone_bridge.webp',
  'maps/occlusions/taohua_valley_pavilion.webp',
  'maps/occlusions/flame_peak_fp1.webp',
  'maps/occlusions/flame_peak_fp2.webp',
  'maps/occlusions/flame_peak_fp3.webp',
  'maps/occlusions/flame_peak_fp4.webp',
  'polish/vfx/slash_vfx_0.webp',
  'polish/vfx/slash_vfx_1.webp',
  'polish/vfx/slash_vfx_2.webp',
  'polish/vfx/slash_vfx_3.webp',
] as const

export type AssetPath = (typeof ASSET_PATHS)[number]

export interface AssetBank {
  images: Record<AssetPath, HTMLImageElement>
}

let bank: AssetBank | null = null
let loading: Promise<AssetBank> | null = null

export const ASSET_CACHE = 'v32'

export function depthPathFromColor(colorPath: string): string {
  const file = colorPath.split('/').pop() ?? colorPath
  return `ui/depth/${file.replace(/\.webp$/i, '')}_depth.webp`
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './'
  const prefix = base.endsWith('/') ? base : `${base}/`
  return `${prefix}assets/${path}?v=${ASSET_CACHE}`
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

export function assetLoadTotal(): number {
  return ASSET_PATHS.length + HANDPAINTED_ANIM_PATHS.length
}

export function loadAssets(onProgress?: (loaded: number, total: number) => void): Promise<AssetBank> {
  if (bank) {
    onProgress?.(assetLoadTotal(), assetLoadTotal())
    return Promise.resolve(bank)
  }
  if (loading) return loading

  loading = (async () => {
    const images = {} as Record<AssetPath, HTMLImageElement>
    let loaded = 0
    const total = assetLoadTotal()
    onProgress?.(0, total)
    await Promise.all([
      ...ASSET_PATHS.map(async (path) => {
        images[path] = await loadImage(path)
        loaded += 1
        onProgress?.(loaded, total)
      }),
      fetch(assetUrl('vfx/relics/relic_vfx_manifest.json')).then((res) => {
        if (!res.ok) throw new Error('無法載入 relic_vfx_manifest.json')
        return res.json()
      }),
      fetch(assetUrl('maps/occlusions/map_occlusions_manifest.json')).then((res) => {
        if (!res.ok) throw new Error('無法載入 map_occlusions_manifest.json')
        return res.json()
      }),
      loadHandpaintedAnims(() => {
        loaded += 1
        onProgress?.(loaded, total)
      }),
    ])
    bank = { images }
    return bank
  })()

  return loading
}

export function img(path: AssetPath): HTMLImageElement {
  return getAssets().images[path]
}

export const V3_ICONS = {
  skill1: 'v3/icons/icon_01_azure_sword_slash.webp',
  skill2: 'v3/icons/icon_02_golden_saber_wave.webp',
  skill3: 'v3/icons/icon_03_violet_dagger_burst.webp',
  skill4: 'v3/icons/icon_04_frost_lotus_storm.webp',
  qinggong: 'v3/icons/icon_05_qinggong_feather_boot.webp',
  hp: 'v3/icons/icon_06_red_healing_gourd.webp',
  mp: 'v3/icons/icon_07_blue_mana_bottle.webp',
  mount: 'v3/icons/icon_08_golden_warhorse.webp',
  sit: 'v3/icons/icon_09_meditation_lotus.webp',
  martial: 'v3/icons/icon_10_martial_scroll_book.webp',
  gem: 'v3/icons/icon_11_jade_gem.webp',
  bow: 'v3/icons/icon_12_golden_divine_bow.webp',
  auto: 'v3/icons/icon_13_crossed_swords_autobattle.webp',
  dungeon: 'v3/icons/icon_14_dungeon_gate.webp',
  escort: 'v3/icons/icon_15_escort_banner_cart.webp',
  meridian: 'v3/icons/icon_16_dragon_meridian.webp',
} as const
