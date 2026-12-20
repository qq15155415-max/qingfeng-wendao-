import { WORLD_H, WORLD_W } from '../data'
import type { DungeonId, MapId } from '../types'

export const CELL = 32

export interface BlockRect {
  x: number
  y: number
  w: number
  h: number
}

export interface NavSpec {
  waters: BlockRect[]
  walls: BlockRect[]
  bridges: BlockRect[]
  walkForce: { x: number; y: number; r: number }[]
}

function idx(cols: number, cx: number, cy: number): number {
  return cy * cols + cx
}

export class NavGrid {
  readonly cell = CELL
  readonly cols: number
  readonly rows: number
  readonly blocked: Uint8Array

  constructor(spec: NavSpec) {
    this.cols = Math.ceil(WORLD_W / CELL)
    this.rows = Math.ceil(WORLD_H / CELL)
    this.blocked = new Uint8Array(this.cols * this.rows)
    this.paint(spec.waters, 1)
    this.paint(spec.walls, 1)
    this.paint(spec.bridges, 0)
    for (const f of spec.walkForce) this.carveCircle(f.x, f.y, f.r)
    this.blockBorder()
  }

  private paint(rects: BlockRect[], value: number): void {
    for (const r of rects) {
      const x0 = Math.max(0, Math.floor(r.x / CELL))
      const y0 = Math.max(0, Math.floor(r.y / CELL))
      const x1 = Math.min(this.cols - 1, Math.floor((r.x + r.w) / CELL))
      const y1 = Math.min(this.rows - 1, Math.floor((r.y + r.h) / CELL))
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) this.blocked[idx(this.cols, cx, cy)] = value
      }
    }
  }

  private carveCircle(x: number, y: number, r: number): void {
    const x0 = Math.max(0, Math.floor((x - r) / CELL))
    const y0 = Math.max(0, Math.floor((y - r) / CELL))
    const x1 = Math.min(this.cols - 1, Math.floor((x + r) / CELL))
    const y1 = Math.min(this.rows - 1, Math.floor((y + r) / CELL))
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const px = cx * CELL + CELL / 2
        const py = cy * CELL + CELL / 2
        if (Math.hypot(px - x, py - y) <= r) this.blocked[idx(this.cols, cx, cy)] = 0
      }
    }
  }

  private blockBorder(): void {
    for (let x = 0; x < this.cols; x++) {
      this.blocked[idx(this.cols, x, 0)] = 1
      this.blocked[idx(this.cols, x, this.rows - 1)] = 1
    }
    for (let y = 0; y < this.rows; y++) {
      this.blocked[idx(this.cols, 0, y)] = 1
      this.blocked[idx(this.cols, this.cols - 1, y)] = 1
    }
  }

  cellOf(x: number, y: number): { cx: number; cy: number } {
    return {
      cx: Math.max(0, Math.min(this.cols - 1, Math.floor(x / CELL))),
      cy: Math.max(0, Math.min(this.rows - 1, Math.floor(y / CELL))),
    }
  }

  isBlockedCell(cx: number, cy: number): boolean {
    if (cx < 0 || cy < 0 || cx >= this.cols || cy >= this.rows) return true
    return this.blocked[idx(this.cols, cx, cy)] === 1
  }

  walkable(x: number, y: number, radius = 14): boolean {
    const samples = [
      [0, 0],
      [radius, 0],
      [-radius, 0],
      [0, radius],
      [0, -radius],
    ]
    for (const [ox, oy] of samples) {
      const { cx, cy } = this.cellOf(x + ox!, y + oy!)
      if (this.isBlockedCell(cx, cy)) return false
    }
    return x > 24 && y > 24 && x < WORLD_W - 24 && y < WORLD_H - 24
  }

  nearestWalkable(x: number, y: number): { x: number; y: number } {
    if (this.walkable(x, y)) return { x, y }
    const start = this.cellOf(x, y)
    for (let rad = 1; rad < 28; rad++) {
      for (let dy = -rad; dy <= rad; dy++) {
        for (let dx = -rad; dx <= rad; dx++) {
          if (Math.abs(dx) !== rad && Math.abs(dy) !== rad) continue
          const cx = start.cx + dx
          const cy = start.cy + dy
          if (this.isBlockedCell(cx, cy)) continue
          return { x: cx * CELL + CELL / 2, y: cy * CELL + CELL / 2 }
        }
      }
    }
    return { x, y }
  }

  tryMove(x: number, y: number, nx: number, ny: number, radius = 14): { x: number; y: number } {
    if (this.walkable(nx, ny, radius)) return { x: nx, y: ny }
    if (this.walkable(nx, y, radius)) return { x: nx, y }
    if (this.walkable(x, ny, radius)) return { x, y: ny }
    return { x, y }
  }

  findPath(sx: number, sy: number, tx: number, ty: number): { x: number; y: number }[] {
    const startW = this.nearestWalkable(sx, sy)
    const goalW = this.nearestWalkable(tx, ty)
    const start = this.cellOf(startW.x, startW.y)
    const goal = this.cellOf(goalW.x, goalW.y)
    const key = (cx: number, cy: number) => cy * this.cols + cx
    const open: number[] = [key(start.cx, start.cy)]
    const came = new Map<number, number>()
    const gScore = new Map<number, number>()
    const fScore = new Map<number, number>()
    gScore.set(key(start.cx, start.cy), 0)
    const heur = (cx: number, cy: number) => Math.hypot(cx - goal.cx, cy - goal.cy)
    fScore.set(key(start.cx, start.cy), heur(start.cx, start.cy))
    const dirs = [
      [1, 0, 1],
      [-1, 0, 1],
      [0, 1, 1],
      [0, -1, 1],
      [1, 1, 1.41],
      [1, -1, 1.41],
      [-1, 1, 1.41],
      [-1, -1, 1.41],
    ]
    let guard = 0
    while (open.length && guard++ < 6000) {
      let bestI = 0
      let bestF = Infinity
      for (let i = 0; i < open.length; i++) {
        const f = fScore.get(open[i]!) ?? Infinity
        if (f < bestF) {
          bestF = f
          bestI = i
        }
      }
      const current = open.splice(bestI, 1)[0]!
      const ccx = current % this.cols
      const ccy = Math.floor(current / this.cols)
      if (ccx === goal.cx && ccy === goal.cy) {
        const cells: { x: number; y: number }[] = []
        let k: number | undefined = current
        while (k != null) {
          const cx = k % this.cols
          const cy = Math.floor(k / this.cols)
          cells.push({ x: cx * CELL + CELL / 2, y: cy * CELL + CELL / 2 })
          k = came.get(k)
        }
        cells.reverse()
        if (cells.length) cells[cells.length - 1] = goalW
        return this.simplify(cells)
      }
      for (const [dx, dy, cost] of dirs) {
        const nx = ccx + dx!
        const ny = ccy + dy!
        if (this.isBlockedCell(nx, ny)) continue
        if (dx !== 0 && dy !== 0 && (this.isBlockedCell(ccx + dx!, ccy) || this.isBlockedCell(ccx, ccy + dy!))) continue
        const nk = key(nx, ny)
        const tentative = (gScore.get(current) ?? Infinity) + cost!
        if (tentative < (gScore.get(nk) ?? Infinity)) {
          came.set(nk, current)
          gScore.set(nk, tentative)
          fScore.set(nk, tentative + heur(nx, ny))
          if (!open.includes(nk)) open.push(nk)
        }
      }
    }
    return [goalW]
  }

  private simplify(path: { x: number; y: number }[]): { x: number; y: number }[] {
    if (path.length <= 2) return path
    const out = [path[0]!]
    for (let i = 1; i < path.length - 1; i++) {
      const a = out[out.length - 1]!
      const b = path[i]!
      const c = path[i + 1]!
      const abx = b.x - a.x
      const aby = b.y - a.y
      const bcx = c.x - b.x
      const bcy = c.y - b.y
      if (Math.abs(abx * bcy - aby * bcx) > 8) out.push(b)
    }
    out.push(path[path.length - 1]!)
    return out
  }
}

function roadsWalk(points: { x: number; y: number }[]): { x: number; y: number; r: number }[] {
  return points.map((p) => ({ x: p.x, y: p.y, r: 70 }))
}

export function navSpecFor(mapId: MapId, dungeon: DungeonId | null, anchors: { x: number; y: number }[]): NavSpec {
  const walkForce = anchors.map((p) => ({ x: p.x, y: p.y, r: 78 }))
  if (dungeon) {
    const cx = 1200
    const cy = dungeon === 'maze' ? 760 : dungeon === 'beasts' ? 760 : 780
    return {
      waters: [],
      walls: [
        { x: cx - 420, y: cy - 320, w: 840, h: 28 },
        { x: cx - 420, y: cy + 292, w: 840, h: 28 },
        { x: cx - 420, y: cy - 320, w: 28, h: 640 },
        { x: cx + 392, y: cy - 320, w: 28, h: 640 },
      ],
      bridges: [],
      walkForce: [...walkForce, { x: cx, y: cy, r: 260 }],
    }
  }
  if (mapId === 'bamboo') {
    return {
      waters: [{ x: 150, y: 968, w: 760, h: 78 }],
      walls: [
        { x: 250, y: 1070, w: 36, h: 220 },
        { x: 700, y: 1070, w: 36, h: 220 },
        { x: 600, y: 1168, w: 92, h: 70 },
        { x: 900, y: 620, w: 70, h: 70 },
        { x: 1540, y: 980, w: 80, h: 54 },
      ],
      bridges: [{ x: 392, y: 960, w: 84, h: 96 }],
      walkForce: [
        ...walkForce,
        { x: 430, y: 1006, r: 50 },
        ...roadsWalk([
          { x: 430, y: 1140 },
          { x: 700, y: 980 },
          { x: 980, y: 760 },
          { x: 1480, y: 1088 },
          { x: 1688, y: 430 },
          { x: 2088, y: 286 },
          { x: 2268, y: 742 },
        ]),
      ],
    }
  }
  if (mapId === 'desert') {
    return {
      waters: [],
      walls: [
        { x: 300, y: 1040, w: 150, h: 70 },
        { x: 500, y: 1088, w: 80, h: 60 },
        { x: 1600, y: 360, w: 90, h: 70 },
      ],
      bridges: [],
      walkForce: [
        ...walkForce,
        ...roadsWalk([
          { x: 360, y: 1100 },
          { x: 980, y: 720 },
          { x: 1500, y: 1100 },
          { x: 1680, y: 420 },
          { x: 2090, y: 270 },
          { x: 2268, y: 742 },
        ]),
      ],
    }
  }
  if (mapId === 'frost') {
    return {
      waters: [{ x: 1180, y: 860, w: 280, h: 160 }],
      walls: [
        { x: 200, y: 980, w: 40, h: 260 },
        { x: 620, y: 980, w: 40, h: 180 },
        { x: 1460, y: 1040, w: 70, h: 50 },
      ],
      bridges: [{ x: 1280, y: 900, w: 80, h: 90 }],
      walkForce: [
        ...walkForce,
        { x: 1320, y: 940, r: 50 },
        ...roadsWalk([
          { x: 360, y: 1100 },
          { x: 980, y: 720 },
          { x: 1500, y: 1100 },
          { x: 1680, y: 420 },
          { x: 2090, y: 270 },
        ]),
      ],
    }
  }
  return {
    waters: [],
    walls: [
      { x: 1120, y: 200, w: 160, h: 80 },
      { x: 300, y: 1040, w: 70, h: 70 },
    ],
    bridges: [],
    walkForce: [
      ...walkForce,
      ...roadsWalk([
        { x: 360, y: 1100 },
        { x: 980, y: 720 },
        { x: 1500, y: 1100 },
        { x: 1680, y: 420 },
        { x: 2090, y: 270 },
      ]),
    ],
  }
}
