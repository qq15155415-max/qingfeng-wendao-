import { DUNGEON_H, DUNGEON_W, WORLD_H, WORLD_W } from './data'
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

export function worldBounds(dungeon: boolean): { w: number; h: number } {
  return dungeon ? { w: DUNGEON_W, h: DUNGEON_H } : { w: WORLD_W, h: WORLD_H }
}

function cityObstacles(): Rect[] {
  // Single 2240×1260 plaza. Water canals sit on the painted top/bottom edges, with a bridge gap.
  return [
    { x: 40, y: 18, w: 860, h: 128 },
    { x: 1340, y: 18, w: 860, h: 128 },
    { x: 40, y: 1048, w: 860, h: 190 },
    { x: 1340, y: 1048, w: 860, h: 190 },
    { x: 70, y: 168, w: 280, h: 190 },
    { x: 1888, y: 168, w: 280, h: 190 },
    { x: 56, y: 820, w: 250, h: 180 },
    { x: 1930, y: 820, w: 250, h: 180 },
  ]
}

function desertObstacles(): Rect[] {
  return [
    { x: 70, y: 60, w: 250, h: 280 },
    { x: 110, y: 820, w: 300, h: 260 },
    { x: 24, y: 24, w: WORLD_W - 48, h: 28 },
    { x: 24, y: WORLD_H - 52, w: WORLD_W - 48, h: 28 },
    { x: 24, y: 24, w: 28, h: WORLD_H - 48 },
    { x: WORLD_W - 52, y: 24, w: 28, h: WORLD_H - 48 },
    { x: 1580, y: 820, w: 420, h: 250 },
  ]
}

function arenaObstacles(dungeon: boolean): Rect[] {
  const { w, h } = worldBounds(dungeon)
  const sx = w / 1280
  const sy = h / 720
  return [
    { x: 210 * sx, y: 118 * sy, w: 78 * sx, h: 78 * sy },
    { x: 912 * sx, y: 118 * sy, w: 78 * sx, h: 78 * sy },
    { x: 210 * sx, y: 430 * sy, w: 78 * sx, h: 78 * sy },
    { x: 912 * sx, y: 430 * sy, w: 78 * sx, h: 78 * sy },
    { x: 8, y: 8, w: w - 16, h: 28 },
    { x: 8, y: h - 36, w: w - 16, h: 28 },
  ]
}

export function occlusionProps(mapId: MapId, dungeon: boolean): OcclusionProp[] {
  if (dungeon || mapId !== 'bamboo') return []
  return [
    { kind: 'archway', x: 980, y: 700, scale: 0.46 },
    { kind: 'pavilion', x: 1380, y: 620, scale: 0.44 },
    { kind: 'archway', x: 1120, y: 430, scale: 0.4 },
  ]
}

export function propObstacles(props: OcclusionProp[]): Rect[] {
  const rects: Rect[] = []
  for (const p of props) {
    if (p.kind === 'pavilion') {
      const w = 210 * p.scale * 2.1
      const h = 78 * p.scale * 2.1
      rects.push({ x: p.x - w / 2, y: p.y - h, w, h })
    } else {
      const pillar = 34 * p.scale * 2.2
      const gap = 78 * p.scale * 2.2
      const depth = 42 * p.scale * 2.2
      rects.push({ x: p.x - gap / 2 - pillar, y: p.y - depth, w: pillar, h: depth })
      rects.push({ x: p.x + gap / 2, y: p.y - depth, w: pillar, h: depth })
    }
  }
  return rects
}

export function obstaclesFor(mapId: MapId, dungeon: boolean): Rect[] {
  const base =
    dungeon || mapId === 'frost' || mapId === 'altar'
      ? arenaObstacles(dungeon)
      : mapId === 'desert'
        ? desertObstacles()
        : cityObstacles()
  return [...base, ...propObstacles(occlusionProps(mapId, dungeon))]
}

function hits(rects: Rect[], x: number, y: number, pad = 10, dungeon = false): boolean {
  const { w, h } = worldBounds(dungeon)
  if (x < 24 || y < 24 || x > w - 24 || y > h - 24) return true
  for (const r of rects) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) return true
  }
  return false
}

export function isBlocked(rects: Rect[], x: number, y: number, pad = 10, dungeon = false): boolean {
  return hits(rects, x, y, pad, dungeon)
}

export function resolveMove(
  rects: Rect[],
  x: number,
  y: number,
  nx: number,
  ny: number,
  pad = 10,
  dungeon = false,
): { x: number; y: number } {
  if (!hits(rects, nx, ny, pad, dungeon)) return { x: nx, y: ny }
  if (!hits(rects, nx, y, pad, dungeon)) return { x: nx, y }
  if (!hits(rects, x, ny, pad, dungeon)) return { x, y: ny }
  return { x, y }
}

export function nearestWalkable(rects: Rect[], x: number, y: number, dungeon = false): { x: number; y: number } {
  if (!hits(rects, x, y, 10, dungeon)) return { x, y }
  for (let r = NAV_CELL; r <= 240; r += NAV_CELL) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2
      const nx = x + Math.cos(ang) * r
      const ny = y + Math.sin(ang) * r
      if (!hits(rects, nx, ny, 10, dungeon)) return { x: nx, y: ny }
    }
  }
  return { x, y }
}

export function findPath(
  rects: Rect[],
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  dungeon = false,
): { x: number; y: number }[] {
  const { w, h } = worldBounds(dungeon)
  const cols = Math.ceil(w / NAV_CELL)
  const rows = Math.ceil(h / NAV_CELL)
  const start = nearestWalkable(rects, sx, sy, dungeon)
  const goal = nearestWalkable(rects, tx, ty, dungeon)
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
      if (hits(rects, p.x, p.y, 8, dungeon)) blocked[key(c, r)] = 1
    }
  }
  blocked[key(s.c, s.r)] = 0
  blocked[key(g.c, g.r)] = 0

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
      const nc = cc + dc
      const nr = cr + dr
      if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue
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
  if (came[end] < 0 && end !== key(s.c, s.r)) return [goal]
  const cells: number[] = []
  let cur = end
  while (cur >= 0) {
    cells.push(cur)
    if (cur === key(s.c, s.r)) break
    cur = came[cur]!
  }
  cells.reverse()
  const path = cells.map((k) => cellCenter(k % cols, Math.floor(k / cols)))
  path.push(goal)
  return path
}
