import type { MapId } from './types'
import type { AssetPath } from './assets'
import { assetsReady, img } from './assets'
import { clamp } from './formulas'
import { isPaintedMap } from './mapSpace'
import manifest from './map_occlusions_manifest.json'

export interface FadeRect {
  minX: number
  maxX: number
  minY: number
  maxY: number
}

export interface OcclusionPiece {
  id: string
  mapId: MapId
  file: AssetPath
  x: number
  y: number
  w: number
  h: number
  sortY: number
  fadeRect: FadeRect
  fadeAlpha: number
  currentAlpha: number
}

interface ManifestFadeRect {
  x?: number
  y?: number
  w?: number
  h?: number
  minX?: number
  maxX?: number
  minY?: number
  maxY?: number
}

interface ManifestPiece {
  id: string
  mapId: string
  file: string
  x: number
  y: number
  w: number
  h: number
  sortY: number
  fadeRect: ManifestFadeRect
  fadeAlpha: number
}

const FADE_IN_S = (manifest.fade?.fadeInMs ?? 180) / 1000
const FADE_OUT_S = (manifest.fade?.fadeOutMs ?? 260) / 1000
const TARGET_ALPHA = manifest.fade?.targetAlpha ?? 0.45

function normalizeFadeRect(rect: ManifestFadeRect): FadeRect {
  if (
    rect.minX != null &&
    rect.maxX != null &&
    rect.minY != null &&
    rect.maxY != null
  ) {
    return { minX: rect.minX, maxX: rect.maxX, minY: rect.minY, maxY: rect.maxY }
  }
  const x = rect.x ?? 0
  const y = rect.y ?? 0
  const w = rect.w ?? 0
  const h = rect.h ?? 0
  return { minX: x, maxX: x + w, minY: y, maxY: y + h }
}

function occlusionAssetPath(file: string): AssetPath {
  const name = file.replace(/^occlusions\//, '')
  return `maps/occlusions/${name}` as AssetPath
}

const PIECES: ManifestPiece[] = (manifest.occlusions ?? []) as ManifestPiece[]

export function createOcclusionPieces(mapId: MapId, dungeon = false): OcclusionPiece[] {
  if (dungeon || !isPaintedMap(mapId)) return []
  return PIECES.filter((p) => p.mapId === mapId).map((p) => ({
    id: p.id,
    mapId,
    file: occlusionAssetPath(p.file),
    x: p.x,
    y: p.y,
    w: p.w,
    h: p.h,
    sortY: p.sortY,
    fadeRect: normalizeFadeRect(p.fadeRect),
    fadeAlpha: p.fadeAlpha ?? TARGET_ALPHA,
    currentAlpha: 1,
  }))
}

function feetInsideFade(piece: OcclusionPiece, x: number, y: number): boolean {
  const r = piece.fadeRect
  return x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY
}

export function tickOcclusionFades(pieces: OcclusionPiece[], px: number, py: number, dt: number): void {
  for (const piece of pieces) {
    const behind = py < piece.sortY
    const inside = feetInsideFade(piece, px, py)
    const target = behind && inside ? piece.fadeAlpha : 1
    const duration = target < piece.currentAlpha ? FADE_IN_S : FADE_OUT_S
    const span = Math.max(0.001, 1 - piece.fadeAlpha)
    const step = (span * dt) / Math.max(0.001, duration)
    if (piece.currentAlpha < target) piece.currentAlpha = Math.min(target, piece.currentAlpha + step)
    else if (piece.currentAlpha > target) piece.currentAlpha = Math.max(target, piece.currentAlpha - step)
    piece.currentAlpha = clamp(piece.currentAlpha, piece.fadeAlpha, 1)
  }
}

export function occlusionImageReady(piece: OcclusionPiece): boolean {
  if (!assetsReady()) return false
  try {
    const image = img(piece.file)
    return image.complete && image.naturalWidth > 0
  } catch {
    return false
  }
}

export function drawOcclusionPiece(ctx: CanvasRenderingContext2D, piece: OcclusionPiece): void {
  if (!occlusionImageReady(piece)) return
  const image = img(piece.file)
  ctx.save()
  ctx.globalAlpha *= piece.currentAlpha
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, image.width, image.height, piece.x, piece.y, piece.w, piece.h)
  ctx.restore()
}

export function southPaifangStand(): { x: number; y: number } {
  const piece = PIECES.find((p) => p.id === 'qingyun_city_south_paifang')
  if (!piece) return { x: 864, y: 1036 }
  const fade = normalizeFadeRect(piece.fadeRect)
  return {
    x: (fade.minX + fade.maxX) / 2,
    y: fade.minY + 22,
  }
}
