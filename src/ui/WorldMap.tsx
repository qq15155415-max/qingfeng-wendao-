import { MAPS, WORLD_MAP_ORDER } from '../game/data'
import { layoutOf } from '../game/world'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, MapId } from '../game/types'

const PIN: Record<MapId, { x: number; y: number }> = {
  bamboo: { x: 28, y: 58 },
  grove: { x: 22, y: 38 },
  peach: { x: 48, y: 70 },
  desert: { x: 46, y: 42 },
  frost: { x: 62, y: 28 },
  altar: { x: 74, y: 18 },
  valley: { x: 58, y: 56 },
  kunlun: { x: 78, y: 40 },
}

const ROUTES: [MapId, MapId][] = [
  ['bamboo', 'grove'],
  ['bamboo', 'desert'],
  ['bamboo', 'peach'],
  ['grove', 'valley'],
  ['peach', 'valley'],
  ['desert', 'frost'],
  ['frost', 'altar'],
  ['frost', 'kunlun'],
  ['valley', 'kunlun'],
]

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
}

export function WorldMap({ hud, engine, onClose }: Props) {
  return (
    <div className="panel-mask" onClick={onClose}>
      <div className="world-scroll ornate" onClick={(e) => e.stopPropagation()}>
        <header className="panel-head">
          <div className="panel-head-row">
            <h2>江湖世界地圖</h2>
            <button className="btn ghost" onClick={onClose}>
              關閉
            </button>
          </div>
          <p className="panel-head-meta">所在 {hud.mapName} · 點選已開啟之地即可傳送</p>
        </header>
        <p className="muted">水墨長卷標盡八方山河。點選已開啟之地，即可一鍵傳送。</p>
        <div className="world-scroll-stage">
          <svg className="world-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="ink-paper" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f3e2b8" />
                <stop offset="100%" stopColor="#d8c08a" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width="100" height="100" fill="url(#ink-paper)" />
            <path d="M4 78 C18 70, 22 52, 30 48 C40 42, 38 30, 52 26 C66 22, 70 34, 82 30 C90 28, 94 18, 98 16" fill="none" stroke="#6a7a58" strokeWidth="1.4" opacity="0.55" />
            <path d="M8 86 C24 80, 40 84, 52 76 C64 68, 78 74, 94 66" fill="none" stroke="#4a6a78" strokeWidth="1.6" opacity="0.45" />
            <path d="M12 22 L20 34 L14 40 Z M70 12 L78 24 L66 26 Z M86 48 L94 60 L80 58 Z" fill="#7a8a62" opacity="0.35" />
            {ROUTES.map(([a, b]) => (
              <line
                key={`${a}-${b}`}
                x1={PIN[a].x}
                y1={PIN[a].y}
                x2={PIN[b].x}
                y2={PIN[b].y}
                stroke="#8a6232"
                strokeWidth="0.7"
                strokeDasharray="1.6 1.2"
              />
            ))}
          </svg>
          {WORLD_MAP_ORDER.map((id) => {
            const m = MAPS[id]
            const open = hud.unlockedMaps.includes(id)
            const here = hud.mapId === id && !hud.dungeon
            const pin = PIN[id]
            return (
              <button
                key={id}
                className={`world-pin ${open ? 'open' : 'locked'} ${here ? 'here' : ''}`}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                disabled={!open}
                onClick={() => {
                  engine.travelTo(id)
                  onClose()
                }}
              >
                <b>{m.region}</b>
                <small>
                  Lv.{m.unlockLevel}–{m.levelMax}
                </small>
                <em>魔頭 · {layoutOf(id).boss.name}</em>
                {here && <i>俠蹤</i>}
                {!open && <i>未開</i>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
