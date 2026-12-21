import { useEffect, useRef, type PointerEvent } from 'react'
import { assetsReady, getAssets } from '../game/assets'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, MinimapDot, MinimapFrame } from '../game/types'

const terrainCache = new Map<string, HTMLCanvasElement>()

function compactMapName(name: string): string {
  return name.split('・')[0] ?? name
}

function cachedTerrain(frame: MinimapFrame): HTMLCanvasElement | null {
  if (!assetsReady()) return null
  const key = `${frame.mapArt}:${frame.worldW}x${frame.worldH}`
  const hit = terrainCache.get(key)
  if (hit) return hit
  const img = getAssets().images[frame.mapArt]
  if (!img) return null
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 144
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.imageSmoothingEnabled = true
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
  terrainCache.set(key, canvas)
  return canvas
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 - Math.PI / 2
    const rad = i % 2 === 0 ? r : r * 0.42
    const px = x + Math.cos(ang) * rad
    const py = y + Math.sin(ang) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

function drawRadar(
  ctx: CanvasRenderingContext2D,
  size: number,
  frame: MinimapFrame,
  pulse: number,
): void {
  const cx = size / 2
  const cy = size / 2
  const radius = size * 0.455
  ctx.clearRect(0, 0, size, size)

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.clip()

  const terrain = cachedTerrain(frame)
  if (terrain) {
    ctx.drawImage(terrain, cx - radius, cy - radius, radius * 2, radius * 2)
  } else {
    ctx.fillStyle = '#1a2418'
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)
  }

  ctx.fillStyle = 'rgba(8, 10, 8, 0.18)'
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

  const toX = (x: number) => cx - radius + (x / frame.worldW) * radius * 2
  const toY = (y: number) => cy - radius + (y / frame.worldH) * radius * 2

  if (frame.mapId === 'bamboo' && !frame.dungeon) {
    const sx = toX(frame.worldW * 0.455)
    const sy = toY(frame.worldH * 0.485)
    const srx = (frame.worldW * 0.205 / frame.worldW) * radius * 2
    const sry = (frame.worldH * 0.225 / frame.worldH) * radius * 2
    ctx.save()
    ctx.fillStyle = 'rgba(92, 186, 132, 0.28)'
    ctx.strokeStyle = 'rgba(168, 220, 176, 0.85)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.ellipse(sx, sy, srx, sry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  const paintDot = (d: MinimapDot) => {
    const x = toX(d.x)
    const y = toY(d.y)
    if (d.kind === 'mob') {
      ctx.fillStyle = '#e23b32'
      ctx.beginPath()
      ctx.arc(x, y, 2.1, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    if (d.kind === 'boss') {
      ctx.fillStyle = '#ffb347'
      ctx.strokeStyle = '#c4281c'
      ctx.lineWidth = 1.2
      drawStar(ctx, x, y, 5.4)
      ctx.fill()
      ctx.stroke()
      return
    }
    if (d.kind === 'npc') {
      ctx.fillStyle = '#3ddec0'
      ctx.beginPath()
      ctx.arc(x, y, 3.1, 0, Math.PI * 2)
      ctx.fill()
      if (d.mark === '!' || d.mark === '?') {
        ctx.fillStyle = '#ffd36a'
        ctx.beginPath()
        ctx.arc(x + 4.2, y - 4.2, 4.1, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#3a2208'
        ctx.font = 'bold 8px "Noto Serif TC", serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(d.mark, x + 4.2, y - 3.8)
      }
      return
    }
    if (d.kind === 'portal') {
      ctx.strokeStyle = '#5cf0ff'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(x, y, 4.4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.strokeStyle = 'rgba(92, 240, 255, 0.45)'
      ctx.beginPath()
      ctx.arc(x, y, 6.4, 0, Math.PI * 2)
      ctx.stroke()
      return
    }
    if (d.kind === 'player') {
      ctx.fillStyle = '#9ad0ff'
      ctx.beginPath()
      ctx.arc(x, y, 2.2, 0, Math.PI * 2)
      ctx.fill()
      return
    }
    if (d.kind === 'cart') {
      ctx.fillStyle = '#f0d9a0'
      ctx.fillRect(x - 3, y - 2, 6, 4)
    }
  }

  for (const d of frame.dots) {
    if (d.kind === 'camp' || d.kind === 'safe') continue
    paintDot(d)
  }

  if (frame.questTarget) {
    const qx = toX(frame.questTarget.x)
    const qy = toY(frame.questTarget.y)
    const ring = 6 + Math.sin(pulse * 5.2) * 2.2
    ctx.strokeStyle = '#ffe08a'
    ctx.lineWidth = 1.8
    ctx.beginPath()
    ctx.arc(qx, qy, ring, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#ffd36a'
    ctx.beginPath()
    ctx.arc(qx, qy, 2.6, 0, Math.PI * 2)
    ctx.fill()
  }

  const hx = toX(frame.px)
  const hy = toY(frame.py)
  ctx.save()
  ctx.translate(hx, hy)
  ctx.rotate(frame.facing)
  ctx.fillStyle = '#ffe27a'
  ctx.strokeStyle = '#6a3e12'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(8.5, 0)
  ctx.lineTo(-5.5, 5.2)
  ctx.lineTo(-2.6, 0)
  ctx.lineTo(-5.5, -5.2)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  ctx.restore()
  ctx.restore()

  ctx.strokeStyle = '#f0d9a0'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 1.2, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#6a4314'
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 4.2, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = '#d4b06a'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.arc(cx, cy, radius + 6.4, 0, Math.PI * 2)
  ctx.stroke()

  const ticks: [string, number, number][] = [
    ['北', 0, -1],
    ['南', 0, 1],
    ['西', -1, 0],
    ['東', 1, 0],
  ]
  ctx.font = 'bold 10px "Noto Serif TC", serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [label, dx, dy] of ticks) {
    const tx = cx + dx * (radius + 12)
    const ty = cy + dy * (radius + 12)
    ctx.fillStyle = '#2a1808'
    ctx.beginPath()
    ctx.arc(tx, ty, 7.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#d4b06a'
    ctx.lineWidth = 1
    ctx.stroke()
    ctx.fillStyle = '#ffe7a8'
    ctx.fillText(label, tx, ty + 0.4)
    ctx.strokeStyle = '#f0d9a0'
    ctx.beginPath()
    ctx.moveTo(cx + dx * (radius - 1), cy + dy * (radius - 1))
    ctx.lineTo(cx + dx * (radius + 5), cy + dy * (radius + 5))
    ctx.stroke()
  }
}

interface Props {
  engine: GameEngine
  hud: HudSnapshot
  onOpenMap: () => void
}

export function Minimap({ engine, hud, onOpenMap }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    const draw = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const css = canvas.clientWidth || 168
      if (canvas.width !== Math.floor(css * dpr) || canvas.height !== Math.floor(css * dpr)) {
        canvas.width = Math.floor(css * dpr)
        canvas.height = Math.floor(css * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawRadar(ctx, css, engine.minimapFrame(), now / 1000)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [engine])

  const onRadarClick = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const css = rect.width
    const radius = css * 0.455
    const cx = css / 2
    const cy = css / 2
    const localX = e.clientX - rect.left
    const localY = e.clientY - rect.top
    const u = (localX - (cx - radius)) / (radius * 2)
    const v = (localY - (cy - radius)) / (radius * 2)
    const frame = engine.minimapFrame()
    engine.clickMinimap(Math.max(0, Math.min(1, u)) * frame.worldW, Math.max(0, Math.min(1, v)) * frame.worldH)
  }

  return (
    <div className="aojian-minimap">
      <div className="aojian-minimap-plaque">
        <b>{compactMapName(hud.mapName)}</b>
        <span>
          ({Math.round(hud.px)}, {Math.round(hud.py)})
        </span>
        <em className={`aojian-zone-pill ${hud.inSafeZone ? 'safe' : 'wild'}`}>{hud.inSafeZone ? '安全區' : '戰鬥區'}</em>
      </div>
      <div className="aojian-minimap-stage">
        <button className="aojian-mini-btn west-n" onClick={onOpenMap} title="江湖地圖">
          圖
        </button>
        <button
          className={`aojian-mini-btn west-s ${hud.muted ? '' : 'on'}`}
          onClick={() => engine.toggleMute()}
          title={hud.muted ? '開啟音效' : '關閉音效'}
        >
          {hud.muted ? '靜' : '音'}
        </button>
        <canvas
          ref={canvasRef}
          className="aojian-minimap-radar"
          onPointerDown={onRadarClick}
          title="點擊小地圖前往該處"
        />
        <button
          className={`aojian-mini-btn east-n ${hud.autoQuest ? 'on' : ''}`}
          onClick={() => engine.toggleAutoQuest()}
          title="自動任務"
        >
          任
        </button>
        <button
          className={`aojian-mini-btn east-s ${hud.autoBattle ? 'on' : ''}`}
          onClick={() => engine.toggleAuto()}
          title="掛機"
        >
          戰
        </button>
        <div className="aojian-zoom-toggle" role="group" aria-label="鏡頭遠近">
          <button type="button" className="aojian-zoom-btn" onClick={() => engine.nudgeCamZoom(-1)} title="拉遠鏡頭">
            −
          </button>
          <button type="button" className="aojian-zoom-btn" onClick={() => engine.nudgeCamZoom(1)} title="拉近鏡頭">
            +
          </button>
        </div>
        <div className="aojian-minimap-foot">
          {hud.dungeon
            ? hud.dungeon.stageLabel
            : hud.bossAlive
              ? `${hud.bossName} 現世`
              : `世界王 ${Math.ceil(hud.bossTimer)}息`}
        </div>
      </div>
    </div>
  )
}
