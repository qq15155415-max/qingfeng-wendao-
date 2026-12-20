import { useMemo, useState } from 'react'
import { assetUrl } from '../game/assets'
import { MERIDIAN_BONUS, MERIDIAN_NAMES, MERIDIAN_NODES, MERIDIAN_ORDER } from '../game/data'
import { meridianChance, meridianCost, realmNeed, totalMeridian } from '../game/formulas'
import {
  ACUPOINT_POS,
  ACUPOINTS,
  BODY_LANDMARKS,
  MERIDIAN_COMPLETE_BONUS,
  MERIDIAN_LORE,
  MERIDIAN_TABS,
  type BodyPoint,
  type MeridianTab,
} from '../game/meridians'
import { REALM_NAMES, REALM_ORDER } from '../game/data'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, MeridianId } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
}

function spreadOnBody(points: BodyPoint[]): BodyPoint[] {
  const seen = new Map<string, number>()
  return points.map((pt) => {
    const key = `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
    const n = seen.get(key) ?? 0
    seen.set(key, n + 1)
    if (n === 0) return pt
    return { x: pt.x, y: Math.min(78, pt.y + n * 3.2) }
  })
}

function labelNudge(i: number, pt: BodyPoint): { dx: number; dy: number } {
  const side = i % 2 === 0 ? -1 : 1
  const stagger = (i % 2 === 0 ? -1 : 1) * 4.2
  const reach = pt.y > 60 ? 14 : 16
  return { dx: side * reach, dy: stagger }
}

function curvePath(points: BodyPoint[]): string {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0]!.x} ${points[0]!.y}`
  let d = `M ${points[0]!.x} ${points[0]!.y}`
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!
    const b = points[i + 1]!
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    const dx = b.x - a.x
    const dy = b.y - a.y
    const cx = mx - dy * 0.18
    const cy = my + dx * 0.18
    d += ` Q ${cx} ${cy} ${b.x} ${b.y}`
  }
  return d
}

export function MeridianPanel({ hud, engine }: Props) {
  const [tab, setTab] = useState<MeridianTab>('yinwei')
  const [picked, setPicked] = useState(0)
  const meridian: MeridianId = tab === 'overview' ? 'yinwei' : tab
  const lv = hud.meridians[meridian] ?? 0
  const nodes = ACUPOINTS[meridian]
  const selected = nodes[Math.min(picked, nodes.length - 1)]!
  const cost = meridianCost(lv)
  const chance = meridianChance(lv, hud.useCopperMan && hud.copperMen > 0)
  const opened = totalMeridian(engine.save)

  const overviewRows = useMemo(
    () =>
      MERIDIAN_ORDER.map((id) => ({
        id,
        lv: hud.meridians[id] ?? 0,
      })),
    [hud.meridians],
  )

  const plotted = spreadOnBody(ACUPOINT_POS[meridian])
  const pathD = curvePath(plotted)

  return (
    <div className="meridian-aojian">
      <div className="meridian-topmeta">
        <span>境界 {hud.realmName}</span>
        <span>真氣 {Math.floor(hud.qi)}</span>
        <span>修為 {Math.floor(hud.xiuwei)}</span>
        <span>經脈 {opened}/48</span>
        <span>銅人 {hud.copperMen}</span>
      </div>
      <div className="meridian-stage">
        <aside className="meridian-tabs">
          {MERIDIAN_TABS.map((item) => (
            <button
              key={item.id}
              className={`meridian-tab ${tab === item.id ? 'on' : ''}`}
              onClick={() => {
                setTab(item.id)
                setPicked(item.id === 'overview' ? 0 : Math.min(hud.meridians[item.id] ?? 0, MERIDIAN_NODES - 1))
              }}
            >
              {item.label}
            </button>
          ))}
        </aside>

        {tab === 'overview' ? (
          <section className="meridian-overview">
            {overviewRows.map((row) => (
              <button
                key={row.id}
                className="meridian-overview-row"
                onClick={() => {
                  setTab(row.id)
                  setPicked(Math.min(row.lv, MERIDIAN_NODES - 1))
                }}
              >
                <b>{MERIDIAN_NAMES[row.id]}</b>
                <i>
                  <em style={{ width: `${(row.lv / MERIDIAN_NODES) * 100}%` }} />
                </i>
                <span>
                  {row.lv}/{MERIDIAN_NODES}
                </span>
              </button>
            ))}
          </section>
        ) : (
          <section className="meridian-body-stage">
            <div className="meridian-body-lock">
              <img src={assetUrl('ui/meridian_body.webp')} alt="奇經八脈經絡人像" />
              <svg className="meridian-energy" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path className="meridian-energy-glow" d={pathD} />
                <path className="meridian-energy-core" d={pathD} />
                {plotted.map((pt, i) => {
                const nudge = labelNudge(i, pt)
                const lx = Math.max(4, Math.min(96, pt.x + nudge.dx))
                const ly = Math.max(4, Math.min(96, pt.y + nudge.dy))
                  return (
                    <g key={`${nodes[i]!.name}-lead`}>
                      <line className="acu-leader" x1={pt.x} y1={pt.y} x2={lx} y2={ly} />
                    </g>
                  )
                })}
              </svg>
              {plotted.map((pt, i) => {
                const state = i < lv ? 'on' : i === lv ? 'next' : 'off'
                const side = i % 2 === 0 ? 'left' : 'right'
                return (
                  <button
                    key={nodes[i]!.name}
                    className={`body-acu-btn ${state} ${picked === i ? 'picked' : ''} ${side}`}
                    style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    onClick={() => setPicked(i)}
                    title={nodes[i]!.name}
                  >
                    <i className="body-acu-orb" />
                    <span className="body-acu-name">{nodes[i]!.name}</span>
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {tab === 'overview' && (
          <section className="meridian-body-stage">
            <div className="meridian-body-lock">
              <img src={assetUrl('ui/meridian_body.webp')} alt="奇經八脈經絡人像" />
              {Object.values(BODY_LANDMARKS).map((pt) => (
                <i
                  key={`${pt.x}-${pt.y}`}
                  className="body-acu lit"
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="meridian-foot">
        <p className="meridian-lore">
          {tab === 'overview'
            ? '奇經八脈貫通後可突破境界。本面板依循經典沖穴之法：循經取穴，一穴既開，方可再沖下一穴。'
            : MERIDIAN_LORE[meridian]}
        </p>
        <div className="meridian-fields">
          <label>
            穴位名
            <b>{tab === 'overview' ? MERIDIAN_NAMES[meridian] : selected.name}</b>
          </label>
          <label>
            加成屬性
            <b>{tab === 'overview' ? MERIDIAN_BONUS[meridian] : selected.bonus}</b>
          </label>
          <label>
            所需真氣
            <b>{lv < MERIDIAN_NODES ? cost.qi : '已貫通'}</b>
          </label>
          <label>
            全脈加成
            <b>{MERIDIAN_COMPLETE_BONUS[meridian]}</b>
          </label>
        </div>
        <div className="meridian-actions">
          <label className="check">
            <input
              type="checkbox"
              checked={hud.useCopperMan}
              onChange={(e) => engine.setUseCopperMan(e.target.checked)}
            />
            使用經脈銅人
          </label>
          <button className="btn jade" onClick={() => engine.buyCopperMan()}>
            購買銅人
          </button>
          <button className="btn gold" onClick={() => engine.toggleMeditate()}>
            {hud.meditating ? '結束打坐' : '打坐凝氣'}
          </button>
          <button
            className="btn gold meridian-break"
            disabled={tab !== 'overview' && lv >= MERIDIAN_NODES}
            onClick={() => {
              const id = tab === 'overview' ? MERIDIAN_ORDER.find((m) => (hud.meridians[m] ?? 0) < MERIDIAN_NODES) : meridian
              if (id) engine.upgradeMeridian(id)
            }}
          >
            沖穴
            {lv < MERIDIAN_NODES && tab !== 'overview' ? ` · ${(chance * 100).toFixed(0)}%` : ''}
          </button>
        </div>
        {REALM_ORDER.indexOf(hud.realm) < REALM_ORDER.length - 1 && (
          <button className="btn jade wide" onClick={() => engine.breakthroughRealm()}>
            突破至 {REALM_NAMES[REALM_ORDER[REALM_ORDER.indexOf(hud.realm) + 1]!]}（需經脈
            {realmNeed(REALM_ORDER.indexOf(hud.realm)).meridian}、修為
            {realmNeed(REALM_ORDER.indexOf(hud.realm)).xiuwei}）
          </button>
        )}
      </footer>
    </div>
  )
}
