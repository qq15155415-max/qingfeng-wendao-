import { worldSizeFor } from './mapSpace'
import type { MapId } from './types'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface OcclusionProp {
  kind: 'pavilion' | 'archway'
  x: number
  y: number
  scale: number
}

export const NAV_CELL = 30
export const LOOT_CLEARANCE = 16
const MAP_IMG_W = 1280
const MAP_IMG_H = 720
const NEW_IMG_W = 1600
const NEW_IMG_H = 900

export function worldBounds(dungeon: boolean, mapId: MapId = 'desert'): { w: number; h: number } {
  return worldSizeFor(mapId, dungeon)
}

function scaleRects(rects: Rect[], dungeon: boolean, mapId: MapId, imgW = MAP_IMG_W, imgH = MAP_IMG_H): Rect[] {
  const { w, h } = worldBounds(dungeon, mapId)
  const sx = w / imgW
  const sy = h / imgH
  return rects.map((r) => ({ x: r.x * sx, y: r.y * sy, w: r.w * sx, h: r.h * sy }))
}

function pctRects(mapId: MapId, rects: { x: number; y: number; w: number; h: number }[]): Rect[] {
  const { w, h } = worldSizeFor(mapId, false)
  return rects.map((r) => ({
    x: (r.x / 100) * w,
    y: (r.y / 100) * h,
    w: (r.w / 100) * w,
    h: (r.h / 100) * h,
  }))
}

function qingyunObstacles(): Rect[] {
  return pctRects('bamboo', [
    { x: 0, y: 0, w: 100, h: 3 },
    { x: 0, y: 97, w: 100, h: 3 },
    { x: 0, y: 0, w: 3, h: 100 },
    { x: 97, y: 0, w: 3, h: 100 },
    { x: 4, y: 3, w: 28, h: 16 },
    { x: 36, y: 3, w: 28, h: 14 },
    { x: 68, y: 3, w: 18, h: 14 },
    { x: 3, y: 22, w: 18, h: 22 },
    { x: 3, y: 70, w: 20, h: 24 },
    { x: 78, y: 8, w: 20, h: 34 },
    { x: 78, y: 58, w: 20, h: 38 },
    { x: 70, y: 42, w: 8, h: 16 },
    { x: 86, y: 42, w: 12, h: 16 },
    { x: 36, y: 68, w: 6, h: 10 },
    { x: 54, y: 68, w: 6, h: 10 },
    { x: 24, y: 78, w: 14, h: 16 },
    { x: 60, y: 80, w: 16, h: 14 },
  ])
}

function bambooForestObstacles(): Rect[] {
  return pctRects('grove', [
    { x: 0, y: 0, w: 100, h: 4 },
    { x: 0, y: 96, w: 100, h: 4 },
    { x: 0, y: 0, w: 8, h: 100 },
    { x: 90, y: 0, w: 10, h: 100 },
    { x: 12, y: 6, w: 22, h: 16 },
    { x: 8, y: 28, w: 12, h: 28 },
    { x: 78, y: 8, w: 14, h: 36 },
    { x: 62, y: 78, w: 28, h: 18 },
    { x: 8, y: 78, w: 16, h: 16 },
  ])
}

function taohuaObstacles(): Rect[] {
  return pctRects('peach', [
    { x: 0, y: 0, w: 100, h: 4 },
    { x: 0, y: 96, w: 100, h: 4 },
    { x: 0, y: 0, w: 4, h: 100 },
    { x: 96, y: 0, w: 4, h: 100 },
    { x: 4, y: 6, w: 22, h: 28 },
    { x: 4, y: 70, w: 18, h: 24 },
    { x: 68, y: 8, w: 26, h: 22 },
    { x: 70, y: 36, w: 24, h: 42 },
    { x: 78, y: 78, w: 18, h: 16 },
  ])
}

function flamePeakObstacles(): Rect[] {
  return pctRects('altar', [
    { x: 0, y: 0, w: 100, h: 5 },
    { x: 0, y: 95, w: 100, h: 5 },
    { x: 0, y: 0, w: 5, h: 100 },
    { x: 95, y: 0, w: 5, h: 100 },
    { x: 4, y: 8, w: 28, h: 28 },
    { x: 4, y: 62, w: 22, h: 32 },
    { x: 78, y: 6, w: 18, h: 28 },
    { x: 82, y: 68, w: 14, h: 26 },
    { x: 36, y: 8, w: 16, h: 14 },
  ])
}

/** Image-space (1920×1080) blockers for map_city_hd. Bridge deck, stair treads, and plaza stay open. */
function cityObstaclesImg(): Rect[] {
  return [
    // Outer frame
    { x: 0, y: 0, w: 1920, h: 18 },
    { x: 0, y: 1062, w: 1920, h: 18 },
    { x: 0, y: 0, w: 18, h: 1080 },
    { x: 1902, y: 0, w: 18, h: 1080 },
    // Top-left hall and rock garden; front stairs stay walkable.
    { x: 20, y: 18, w: 430, h: 210 },
    { x: 20, y: 220, w: 250, h: 70 },
    // Top-center / top-right halls. Stair flights remain open.
    { x: 1088, y: 18, w: 430, h: 168 },
    { x: 1548, y: 18, w: 352, h: 150 },
    { x: 1188, y: 186, w: 250, h: 70 },
    // Left canal and willow bank. Bridge deck is a gap between rails.
    { x: 18, y: 300, w: 250, h: 430 },
    { x: 250, y: 430, w: 70, h: 250 },
    { x: 300, y: 500, w: 28, h: 150 },
    { x: 500, y: 500, w: 28, h: 150 },
    // Right willow grove and hall.
    { x: 1540, y: 300, w: 360, h: 250 },
    { x: 1488, y: 560, w: 412, h: 150 },
    // Bottom-left hall, canal, and stone bank.
    { x: 18, y: 820, w: 360, h: 242 },
    { x: 360, y: 900, w: 280, h: 162 },
    { x: 430, y: 980, w: 420, h: 82 },
    // Bottom-right hall; stair treads stay open.
    { x: 1480, y: 760, w: 420, h: 302 },
    { x: 1320, y: 900, w: 170, h: 162 },
    // Plaza braziers — small plinths, walk around them.
    { x: 688, y: 392, w: 36, h: 36 },
    { x: 1168, y: 392, w: 36, h: 36 },
    { x: 688, y: 768, w: 36, h: 36 },
    { x: 1168, y: 768, w: 36, h: 36 },
  ]
}

function desertObstaclesImg(): Rect[] {
  return [
    { x: 62, y: 18, w: 188, h: 228 },
    { x: 68, y: 408, w: 176, h: 158 },
    { x: 888, y: 292, w: 292, h: 236 },
    { x: 430, y: 0, w: 520, h: 78 },
    { x: 0, y: 0, w: 1280, h: 22 },
    { x: 0, y: 698, w: 1280, h: 22 },
    { x: 0, y: 0, w: 22, h: 720 },
    { x: 1258, y: 0, w: 22, h: 720 },
    { x: 48, y: 248, w: 210, h: 28 },
    { x: 300, y: 668, w: 680, h: 36 },
    { x: 1048, y: 248, w: 200, h: 28 },
  ]
}

function arenaObstaclesImg(): Rect[] {
  return [
    // Elemental braziers, aligned to the painted plinths.
    { x: 332, y: 142, w: 72, h: 78 },
    { x: 890, y: 142, w: 72, h: 78 },
    { x: 332, y: 412, w: 72, h: 78 },
    { x: 890, y: 412, w: 72, h: 78 },
    // Outer cliffs, with gaps left open for the four stair flights.
    { x: 0, y: 0, w: 548, h: 36 },
    { x: 732, y: 0, w: 548, h: 36 },
    { x: 0, y: 0, w: 42, h: 248 },
    { x: 0, y: 508, w: 42, h: 212 },
    { x: 1238, y: 0, w: 42, h: 248 },
    { x: 1238, y: 508, w: 42, h: 212 },
    { x: 0, y: 688, w: 528, h: 32 },
    { x: 752, y: 688, w: 528, h: 32 },
    // Stair balustrades — rails only, treads remain walkable.
    { x: 48, y: 248, w: 16, h: 78 },
    { x: 168, y: 248, w: 16, h: 78 },
    { x: 48, y: 430, w: 16, h: 78 },
    { x: 168, y: 430, w: 16, h: 78 },
    { x: 1096, y: 248, w: 16, h: 78 },
    { x: 1216, y: 248, w: 16, h: 78 },
    { x: 1096, y: 430, w: 16, h: 78 },
    { x: 1216, y: 430, w: 16, h: 78 },
    { x: 528, y: 548, w: 16, h: 140 },
    { x: 736, y: 548, w: 16, h: 140 },
    { x: 548, y: 36, w: 14, h: 78 },
    { x: 718, y: 36, w: 14, h: 78 },
  ]
}

function valleyObstaclesImg(): Rect[] {
  return [
    { x: 40, y: 20, w: 340, h: 210 },
    { x: 1180, y: 40, w: 420, h: 280 },
    { x: 1280, y: 300, w: 320, h: 420 },
    { x: 0, y: 0, w: 70, h: 900 },
    { x: 0, y: 820, w: 420, h: 80 },
    { x: 0, y: 0, w: 1600, h: 22 },
    { x: 1540, y: 0, w: 60, h: 900 },
    { x: 1480, y: 700, w: 120, h: 200 },
  ]
}

function kunlunObstaclesImg(): Rect[] {
  return [
    { x: 690, y: 18, w: 240, h: 118 },
    { x: 0, y: 0, w: 280, h: 220 },
    { x: 1320, y: 0, w: 280, h: 220 },
    { x: 0, y: 680, w: 240, h: 220 },
    { x: 1360, y: 680, w: 240, h: 220 },
    { x: 180, y: 300, w: 70, h: 70 },
    { x: 1340, y: 300, w: 70, h: 70 },
    { x: 200, y: 560, w: 64, h: 64 },
    { x: 1330, y: 560, w: 64, h: 64 },
    { x: 0, y: 0, w: 1600, h: 28 },
    { x: 0, y: 872, w: 1600, h: 28 },
    { x: 0, y: 0, w: 36, h: 900 },
    { x: 1564, y: 0, w: 36, h: 900 },
  ]
}

export function occlusionProps(mapId: MapId, dungeon: boolean): OcclusionProp[] {
  if (dungeon) return []
  const s = 1920 / 2240
  if (mapId === 'bamboo' || mapId === 'peach' || mapId === 'grove' || mapId === 'altar') return []
  if (mapId === 'valley') return [{ kind: 'pavilion', x: 380 * s, y: 260 * s, scale: 0.4 }]
  if (mapId === 'kunlun') return [{ kind: 'archway', x: 1120 * s, y: 520 * s, scale: 0.38 }]
  return []
}

export function propObstacles(props: OcclusionProp[]): Rect[] {
  const rects: Rect[] = []
  for (const p of props) {
    if (p.kind === 'pavilion') {
      const w = 168 * p.scale * 2.1
      const h = 52 * p.scale * 2.1
      rects.push({ x: p.x - w / 2, y: p.y - h, w, h })
    } else {
      const pillar = 26 * p.scale * 2.2
      const gap = 92 * p.scale * 2.2
      const depth = 28 * p.scale * 2.2
      rects.push({ x: p.x - gap / 2 - pillar, y: p.y - depth, w: pillar, h: depth })
      rects.push({ x: p.x + gap / 2, y: p.y - depth, w: pillar, h: depth })
    }
  }
  return rects
}

export function obstaclesFor(mapId: MapId, dungeon: boolean): Rect[] {
  if (dungeon || mapId === 'frost') {
    return [...scaleRects(arenaObstaclesImg(), dungeon, mapId), ...propObstacles(occlusionProps(mapId, dungeon))]
  }
  if (mapId === 'altar') return flamePeakObstacles()
  if (mapId === 'desert') {
    return [...scaleRects(desertObstaclesImg(), dungeon, mapId), ...propObstacles(occlusionProps(mapId, dungeon))]
  }
  if (mapId === 'peach') return taohuaObstacles()
  if (mapId === 'valley') {
    return [...scaleRects(valleyObstaclesImg(), dungeon, mapId, NEW_IMG_W, NEW_IMG_H), ...propObstacles(occlusionProps(mapId, dungeon))]
  }
  if (mapId === 'kunlun') {
    return [...scaleRects(kunlunObstaclesImg(), dungeon, mapId, NEW_IMG_W, NEW_IMG_H), ...propObstacles(occlusionProps(mapId, dungeon))]
  }
  if (mapId === 'grove') return bambooForestObstacles()
  if (mapId === 'bamboo') return qingyunObstacles()
  return [...scaleRects(cityObstaclesImg(), dungeon, mapId, 1920, 1080), ...propObstacles(occlusionProps(mapId, dungeon))]
}

function hits(rects: Rect[], x: number, y: number, pad = 10, dungeon = false, mapId: MapId = 'desert'): boolean {
  const { w, h } = worldBounds(dungeon, mapId)
  if (x < 24 || y < 24 || x > w - 24 || y > h - 24) return true
  for (const r of rects) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) return true
  }
  return false
}

export function isBlocked(rects: Rect[], x: number, y: number, pad = 10, dungeon = false, mapId: MapId = 'desert'): boolean {
  return hits(rects, x, y, pad, dungeon, mapId)
}

export function isWalkable(rects: Rect[], x: number, y: number, pad = 10, dungeon = false, mapId: MapId = 'desert'): boolean {
  return !hits(rects, x, y, pad, dungeon, mapId)
}

export function hasClearance(
  rects: Rect[],
  x: number,
  y: number,
  clearance = LOOT_CLEARANCE,
  dungeon = false,
  mapId: MapId = 'desert',
): boolean {
  if (!isWalkable(rects, x, y, 10, dungeon, mapId)) return false
  const samples = [
    [clearance, 0],
    [-clearance, 0],
    [0, clearance],
    [0, -clearance],
    [clearance * 0.7, clearance * 0.7],
    [-clearance * 0.7, clearance * 0.7],
    [clearance * 0.7, -clearance * 0.7],
    [-clearance * 0.7, -clearance * 0.7],
  ]
  return samples.every(([dx, dy]) => isWalkable(rects, x + dx, y + dy, 8, dungeon, mapId))
}

export function resolveMove(
  rects: Rect[],
  x: number,
  y: number,
  nx: number,
  ny: number,
  pad = 10,
  dungeon = false,
  mapId: MapId = 'desert',
): { x: number; y: number } {
  if (!hits(rects, nx, ny, pad, dungeon, mapId)) return { x: nx, y: ny }
  if (!hits(rects, nx, y, pad, dungeon, mapId)) {
    if (!hits(rects, nx, ny, pad, dungeon, mapId)) return { x: nx, y: ny }
    const slideY = y + (ny - y) * 0.55
    if (!hits(rects, nx, slideY, pad, dungeon, mapId)) return { x: nx, y: slideY }
    return { x: nx, y }
  }
  if (!hits(rects, x, ny, pad, dungeon, mapId)) {
    if (!hits(rects, nx, ny, pad, dungeon, mapId)) return { x: nx, y: ny }
    const slideX = x + (nx - x) * 0.55
    if (!hits(rects, slideX, ny, pad, dungeon, mapId)) return { x: slideX, y: ny }
    return { x, y: ny }
  }
  const hx = x + (nx - x) * 0.5
  const hy = y + (ny - y) * 0.5
  if (!hits(rects, hx, hy, pad, dungeon, mapId)) return { x: hx, y: hy }
  if (!hits(rects, hx, y, pad, dungeon, mapId)) return { x: hx, y }
  if (!hits(rects, x, hy, pad, dungeon, mapId)) return { x, y: hy }
  return { x, y }
}

export function nearestWalkable(
  rects: Rect[],
  x: number,
  y: number,
  dungeon = false,
  mapId: MapId = 'desert',
): { x: number; y: number } {
  if (isWalkable(rects, x, y, 10, dungeon, mapId)) return { x, y }
  for (let r = 8; r <= 280; r += 8) {
    for (let a = 0; a < 24; a++) {
      const ang = (a / 24) * Math.PI * 2
      const nx = x + Math.cos(ang) * r
      const ny = y + Math.sin(ang) * r
      if (isWalkable(rects, nx, ny, 10, dungeon, mapId)) return { x: nx, y: ny }
    }
  }
  return { x, y }
}

export function snapLootPosition(
  rects: Rect[],
  x: number,
  y: number,
  dungeon = false,
  mapId: MapId = 'desert',
): { x: number; y: number } {
  if (hasClearance(rects, x, y, LOOT_CLEARANCE, dungeon, mapId)) return { x, y }
  const origin = nearestWalkable(rects, x, y, dungeon, mapId)
  if (hasClearance(rects, origin.x, origin.y, LOOT_CLEARANCE, dungeon, mapId)) return origin
  for (let r = NAV_CELL; r <= 300; r += 10) {
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2
      const nx = origin.x + Math.cos(ang) * r
      const ny = origin.y + Math.sin(ang) * r
      if (hasClearance(rects, nx, ny, LOOT_CLEARANCE, dungeon, mapId)) return { x: nx, y: ny }
    }
  }
  return nearestWalkable(rects, origin.x, origin.y, dungeon, mapId)
}

function lineWalkable(
  rects: Rect[],
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  dungeon: boolean,
  mapId: MapId,
): boolean {
  const d = Math.hypot(x1 - x0, y1 - y0)
  const steps = Math.max(2, Math.ceil(d / 10))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    if (!isWalkable(rects, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 10, dungeon, mapId)) return false
  }
  return true
}

export function findPath(
  rects: Rect[],
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  dungeon = false,
  mapId: MapId = 'desert',
): { x: number; y: number }[] {
  const { w, h } = worldBounds(dungeon, mapId)
  const cols = Math.ceil(w / NAV_CELL)
  const rows = Math.ceil(h / NAV_CELL)
  const start = nearestWalkable(rects, sx, sy, dungeon, mapId)
  const goal = nearestWalkable(rects, tx, ty, dungeon, mapId)
  if (lineWalkable(rects, start.x, start.y, goal.x, goal.y, dungeon, mapId)) return [goal]

  const cellOf = (x: number, y: number) => ({
    c: Math.max(0, Math.min(cols - 1, Math.floor(x / NAV_CELL))),
    r: Math.max(0, Math.min(rows - 1, Math.floor(y / NAV_CELL))),
  })
  const cellCenter = (c: number, r: number) => ({ x: c * NAV_CELL + NAV_CELL / 2, y: r * NAV_CELL + NAV_CELL / 2 })
  const s = cellOf(start.x, start.y)
  const g = cellOf(goal.x, goal.y)
  const key = (c: number, r: number) => r * cols + c
  const blocked = new Uint8Array(cols * rows)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = cellCenter(c, r)
      if (!isWalkable(rects, p.x, p.y, 8, dungeon, mapId)) blocked[key(c, r)] = 1
    }
  }
  if (!isWalkable(rects, start.x, start.y, 8, dungeon, mapId)) blocked[key(s.c, s.r)] = 0
  if (isWalkable(rects, goal.x, goal.y, 8, dungeon, mapId)) blocked[key(g.c, g.r)] = 0

  const open: number[] = [key(s.c, s.r)]
  const came = new Int32Array(cols * rows).fill(-1)
  const gScore = new Float32Array(cols * rows).fill(1e9)
  const fScore = new Float32Array(cols * rows).fill(1e9)
  const closed = new Uint8Array(cols * rows)
  gScore[key(s.c, s.r)] = 0
  fScore[key(s.c, s.r)] = Math.hypot(g.c - s.c, g.r - s.r)

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ]

  while (open.length) {
    let bestI = 0
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]!]! < fScore[open[bestI]!]!) bestI = i
    }
    const current = open.splice(bestI, 1)[0]!
    if (current === key(g.c, g.r)) break
    closed[current] = 1
    const cc = current % cols
    const cr = Math.floor(current / cols)
    for (const [dc, dr] of dirs) {
      const nc = cc + dc!
      const nr = cr + dr!
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue
      if (dc !== 0 && dr !== 0) {
        if (blocked[key(cc + dc!, cr)] || blocked[key(cc, cr + dr!)]) continue
      }
      const nk = key(nc, nr)
      if (blocked[nk] || closed[nk]) continue
      const step = dc !== 0 && dr !== 0 ? 1.414 : 1
      const tentative = gScore[current]! + step
      if (tentative >= gScore[nk]!) continue
      came[nk] = current
      gScore[nk] = tentative
      fScore[nk] = tentative + Math.hypot(g.c - nc, g.r - nr)
      if (!open.includes(nk)) open.push(nk)
    }
  }

  const end = key(g.c, g.r)
  if (came[end] < 0 && end !== key(s.c, s.r)) {
    const fallback = nearestWalkable(rects, goal.x, goal.y, dungeon, mapId)
    return lineWalkable(rects, start.x, start.y, fallback.x, fallback.y, dungeon, mapId) ? [fallback] : [start]
  }
  const cells: number[] = []
  let cur = end
  while (cur >= 0) {
    cells.push(cur)
    if (cur === key(s.c, s.r)) break
    cur = came[cur]!
  }
  cells.reverse()
  const raw = cells.map((k) => cellCenter(k % cols, Math.floor(k / cols)))
  raw.push(goal)
  const path: { x: number; y: number }[] = []
  let anchor = start
  for (let i = 0; i < raw.length; i++) {
    const next = raw[i]!
    const look = raw[i + 1]
    if (look && lineWalkable(rects, anchor.x, anchor.y, look.x, look.y, dungeon, mapId)) continue
    path.push(next)
    anchor = next
  }
  return path.length ? path : [goal]
}
