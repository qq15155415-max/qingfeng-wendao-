import type { MapId } from './types'

export const WORLD_W = 1920
export const WORLD_H = 1080
export const PAINTED_WORLD_W = 1920
export const PAINTED_WORLD_H = 1280
export const DUNGEON_W = 1920
export const DUNGEON_H = 1080

export const PAINTED_MAP_IDS: readonly MapId[] = ['bamboo', 'grove', 'peach', 'altar']

export function isPaintedMap(mapId: MapId): boolean {
  return (PAINTED_MAP_IDS as readonly string[]).includes(mapId)
}

export function worldSizeFor(mapId: MapId, dungeon = false): { w: number; h: number } {
  if (dungeon) return { w: DUNGEON_W, h: DUNGEON_H }
  if (isPaintedMap(mapId)) return { w: PAINTED_WORLD_W, h: PAINTED_WORLD_H }
  return { w: WORLD_W, h: WORLD_H }
}

export function pctX(mapId: MapId, xPercent: number, dungeon = false): number {
  return Math.round((worldSizeFor(mapId, dungeon).w * xPercent) / 100)
}

export function pctY(mapId: MapId, yPercent: number, dungeon = false): number {
  return Math.round((worldSizeFor(mapId, dungeon).h * yPercent) / 100)
}

export function pctPoint(mapId: MapId, xPercent: number, yPercent: number): { x: number; y: number } {
  return { x: pctX(mapId, xPercent), y: pctY(mapId, yPercent) }
}

/** Verified 青雲城 Safe Zone from maps_manifest.json. */
export const QINGYUN_SAFE_ZONE = {
  centerXPercent: 45.5,
  centerYPercent: 48.5,
  radiusXPercent: 20.5,
  radiusYPercent: 22.5,
  archwayXPercent: 45.5,
  archwayYPercent: 73,
  eastBridgeXPercent: 84,
  eastBridgeYPercent: 50,
} as const

export const FLAME_BOSS_ARENA = {
  centerXPercent: 64,
  centerYPercent: 46,
  radiusXPercent: 21,
  radiusYPercent: 22,
} as const

export interface SafeEllipse {
  x: number
  y: number
  rx: number
  ry: number
}

export function qingyunSafeEllipse(): SafeEllipse {
  return {
    x: pctX('bamboo', QINGYUN_SAFE_ZONE.centerXPercent),
    y: pctY('bamboo', QINGYUN_SAFE_ZONE.centerYPercent),
    rx: pctX('bamboo', QINGYUN_SAFE_ZONE.radiusXPercent),
    ry: pctY('bamboo', QINGYUN_SAFE_ZONE.radiusYPercent),
  }
}

export function inSafeEllipse(x: number, y: number, zone: SafeEllipse): boolean {
  const nx = (x - zone.x) / Math.max(1, zone.rx)
  const ny = (y - zone.y) / Math.max(1, zone.ry)
  return nx * nx + ny * ny <= 1
}
