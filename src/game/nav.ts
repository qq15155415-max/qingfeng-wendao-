import { WORLD_H, WORLD_W } from './data'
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

export const TILE_W = 1200
export const TILE_H = 675
export const NAV_CELL = 30

const COLS = Math.ceil(WORLD_W / NAV_CELL)
const ROWS = Math.ceil(WORLD_H / NAV_CELL)

function tiles(): { ox: number; oy: number }[] {
  const out: { ox: number; oy: number }[] = []
  for (let oy = 0; oy < WORLD_H; oy += TILE_H) {
    for (let ox = 0; ox < WORLD_W; ox += TILE_W) out.push({ ox, oy })
  }
  return out
}

function cityObstacles(): Rect[] {
  const rects: Rect[] = []
  for (const { ox, oy } of tiles()) {
    // Lotus canals along the top and bottom of each plaza tile, with a bridge gap.
    rects.push({ x: ox + 18, y: oy + 8, w: 500, h: 78 })
    rects.push({ x: ox + 682, y: oy + 8, w: 500, h: 78 })
    rects.push({ x: ox + 18, y: oy + 548, w: 500, h: 112 })
    rects.push({ x: ox + 682, y: oy + 548, w: 500, h: 112 })
    // Painted corner pavilion plinths
    rects.push({ x: ox + 36, y: oy + 92, w: 168, h: 118 })
    rects.push({ x: ox + 996, y: oy + 92, w: 168, h: 118 })
    rects.push({ x: ox + 28, y: oy + 430, w: 150, h: 108 })
    rects.push({ x: ox + 1022, y: oy + 430, w: 150, h: 108 })
  }
  return rects
}

function desertObstacles(): Rect[] {
  const rects: Rect[] = []
  for (const { ox, oy } of tiles()) {
    rects.push({ x: ox + 40, y: oy + 36, w: 150, h: 168 }) // watchtower
    rects.push({ x: ox + 70, y: oy + 430, w: 168, h: 150 }) // oasis
    rects.push({ x: ox + 18, y: oy + 18, w: TILE_W - 36, h: 22 })
    rects.push({ x: ox + 18, y: oy + TILE_H - 40, w: TILE_W - 36, h: 22 })
    rects.push({ x: ox + 18, y: oy + 18, w: 22, h: TILE_H - 36 })
    rects.push({ x: ox + TILE_W - 40, y: oy + 18, w: 22, h: TILE_H - 36 })
    rects.push({ x: ox + 860, y: oy + 430, w: 250, h: 150 }) // tents
  }
  return rects
}

function arenaObstacles(): Rect[] {
  const rects: Rect[] = []
  for (const { ox, oy } of tiles()) {
    rects.push({ x: ox + 210, y: oy + 118, w: 78, h: 78 })
    rects.push({ x: ox + 912, y: oy + 118, w: 78, h: 78 })
    rects.push({ x: ox + 210, y: oy + 430, w: 78, h: 78 })
    rects.push({ x: ox + 912, y: oy + 430, w: 78, h: 78 })
    rects.push({ x: ox + 8, y: oy + 8, w: TILE_W - 16, h: 28 })
    rects.push({ x: ox + 8, y: oy + TILE_H - 36, w: TILE_W - 16, h: 28 })
  }
  return rects
}

export function occlusionProps(mapId: MapId, dungeon: boolean): OcclusionProp[] {
  if (dungeon || mapId !== 'bamboo') return []
  return [
    { kind: 'archway', x: 548, y: 1018, scale: 0.42 },
    { kind: 'pavilion', x: 838, y: 968, scale: 0.4 },
    { kind: 'archway', x: 1688, y: 1018, scale: 0.38 },
    { kind: 'pavilion', x: 1960, y: 430, scale: 0.36 },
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
  const base = dungeon || mapId === 'frost' || mapId === 'altar' ? arenaObstacles() : mapId === 'desert' ? desertObstacles() : cityObstacles()
  return [...base, ...propObstacles(occlusionProps(mapId, dungeon))]
}

function hits(rects: Rect[], x: number, y: number, pad = 10): boolean {
  if (x < 24 || y < 24 || x > WORLD_W - 24 || y > WORLD_H - 24) return true
  for (const r of rects) {
    if (x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad) return true
  }
  return false
}

export function isBlocked(rects: Rect[], x: number, y: number, pad = 10): boolean {
  return hits(rects, x, y, pad)
}

export function resolveMove(rects: Rect[], x: number, y: number, nx: number, ny: number, pad = 10): { x: number; y: number } {
  if (!hits(rects, nx, ny, pad)) return { x: nx, y: ny }
  if (!hits(rects, nx, y, pad)) return { x: nx, y }
  if (!hits(rects, x, ny, pad)) return { x, y: ny }
  return { x, y }
}

export function nearestWalkable(rects: Rect[], x: number, y: number): { x: number; y: number } {
  if (!hits(rects, x, y)) return { x, y }
  for (let r = NAV_CELL; r <= 240; r += NAV_CELL) {
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2
      const nx = x + Math.cos(ang) * r
      const ny = y + Math.sin(ang) * r
      if (!hits(rects, nx, ny)) return { x: nx, y: ny }
    }
  }
  return { x, y }
}

function cellOf(x: number, y: number): { c: number; r: number } {
  return {
    c: Math.max(0, Math.min(COLS - 1, Math.floor(x / NAV_CELL))),
    r: Math.max(0, Math.min(ROWS - 1, Math.floor(y / NAV_CELL))),
  }
}

function cellCenter(c: number, r: number): { x: number; y: number } {
  return { x: c * NAV_CELL + NAV_CELL / 2, y: r * NAV_CELL + NAV_CELL / 2 }
}

export function findPath(rects: Rect[], sx: number, sy: number, tx: number, ty: number): { x: number; y: number }[] {
  const start = nearestWalkable(rects, sx, sy)
  const goal = nearestWalkable(rects, tx, ty)
  const s = cellOf(start.x, start.y)
  const g = cellOf(goal.x, goal.y)
  const key = (c: number, r: number) => r * COLS + c
  const blocked = new Uint8Array(COLS * ROWS)
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = cellCenter(c, r)
      if (hits(rects, p.x, p.y, 8)) blocked[key(c, r)] = 1
    }
  }
  blocked[key(s.c, s.r)] = 0
  blocked[key(g.c, g.r)] = 0

  const open: number[] = [key(s.c, s.r)]
  const came = new Int32Array(COLS * ROWS).fill(-1)
  const gScore = new Float32Array(COLS * ROWS).fill(1e9)
  const fScore = new Float32Array(COLS * ROWS).fill(1e9)
  const closed = new Uint8Array(COLS * ROWS)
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
    const cc = current % COLS
    const cr = Math.floor(current / COLS)
    for (const [dc, dr] of dirs) {
      const nc = cc + dc
      const nr = cr + dr
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue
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
  const path = cells.map((k) => cellCenter(k % COLS, Math.floor(k / COLS)))
  path.push(goal)
  return path
}
