import { useMemo, useState } from 'react'
import { assetUrl } from '../game/assets'
import {
  COPPER_MAN_MAX,
  MERIDIAN_BONUS,
  MERIDIAN_NAMES,
  MERIDIAN_NODES,
  MERIDIAN_ORDER,
  MERIDIAN_TOTAL,
} from '../game/data'
import { meridianChance, meridianCost, realmNeed } from '../game/formulas'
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
  const nodes = MERIDIAN_NODES[meridian]
  const lv = hud.meridians[meridian] ?? 0
  const acu = ACUPOINTS[meridian]
  const selected = acu[Math.min(picked, acu.length - 1)]!
  const cost = meridianCost(lv)
  const copperUse = hud.copperMenUse ?? 0
  const chance = meridianChance(lv, copperUse, nodes)

  const overviewRows = useMemo(
    () =>
      MERIDIAN_ORDER.map((id) => ({
        id,
        lv: hud.meridians[id] ?? 0,
        nodes: MERIDIAN_NODES[id],
      })),
    [hud.meridians],
  )

  const plotted = ACUPOINT_POS[meridian]
  const pathD = curvePath(plotted)
  const opened = Object.values(hud.meridians).reduce((sum, n) => sum + n, 0)

  return (
    <div className="meridian-aojian">
      <div className="meridian-stage">
        <aside className="meridian-tabs">
          {MERIDIAN_TABS.map((item) => (
            <button
              key={item.id}
              className={`meridian-tab ${tab === item.id ? 'on' : ''}`}
              onClick={() => {
                setTab(item.id)
                setPicked(item.id === 'overview' ? 0 : Math.min(hud.meridians[item.id] ?? 0, MERIDIAN_NODES[item.id] - 1))
              }}
            >
              {item.label}
            </button>
          ))}
        </aside>

        {tab === 'overview' ? (
          <section className="meridian-overview">
            <p className="meridian-total">
              奇經八脈 {opened} / {MERIDIAN_TOTAL}
            </p>
            {overviewRows.map((row) => (
              <button
                key={row.id}
                className="meridian-overview-row"
                onClick={() => {
                  setTab(row.id)
                  setPicked(Math.min(row.lv, row.nodes - 1))
                }}
              >
                <b>{MERIDIAN_NAMES[row.id]}</b>
                <i>
                  <em style={{ width: `${(row.lv / row.nodes) * 100}%` }} />
                </i>
                <span>
                  {row.lv}/{row.nodes}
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
              </svg>
              {plotted.map((pt, i) => {
                const state = i < lv ? 'on' : i === lv ? 'next' : 'off'
                const side = i % 2 === 0 ? 'left' : 'right'
                const showName = picked === i || i === lv
                return (
                  <button
                    key={`${acu[i]!.name}-${i}`}
                    className={`body-acu-btn dense ${state} ${picked === i ? 'picked' : ''} ${side}`}
                    style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    onClick={() => setPicked(i)}
                    title={`${acu[i]!.name} · ${acu[i]!.bonus}`}
                  >
                    <i className="body-acu-orb" />
                    {showName && <span className="body-acu-name">{acu[i]!.name}</span>}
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
            ? `奇經八脈共 ${MERIDIAN_TOTAL} 穴。循經取穴，一穴既開，方可再沖下一穴。每次沖穴消耗 500 真氣。`
            : `${MERIDIAN_LORE[meridian]} 進度 ${lv} / ${nodes}。`}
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
            <b>{lv < nodes ? cost.qi : '已貫通'}</b>
          </label>
          <label>
            全脈加成
            <b>{MERIDIAN_COMPLETE_BONUS[meridian]}</b>
          </label>
        </div>
        <div className="meridian-actions">
          <label className="copper-pick">
            經脈銅人
            <select
              value={copperUse}
              onChange={(e) => engine.setCopperMenUse(Number(e.target.value))}
            >
              {Array.from({ length: COPPER_MAN_MAX + 1 }, (_, i) => (
                <option key={i} value={i}>
                  {i} 個（+{i * 5}%）
                </option>
              ))}
            </select>
            <small>持有 {hud.copperMen}</small>
          </label>
          <button className="btn jade" onClick={() => engine.buyCopperMan()}>
            購買銅人
          </button>
          <button className="btn gold" onClick={() => engine.toggleMeditate()}>
            {hud.meditating ? '結束打坐' : '打坐凝氣'}
          </button>
          <button
            className="btn gold meridian-break"
            disabled={tab !== 'overview' && lv >= nodes}
            onClick={() => {
              const id = tab === 'overview' ? MERIDIAN_ORDER.find((m) => (hud.meridians[m] ?? 0) < MERIDIAN_NODES[m]) : meridian
              if (id) engine.upgradeMeridian(id)
            }}
          >
            沖穴
            {lv < nodes && tab !== 'overview' ? ` · ${(chance * 100).toFixed(0)}%` : ''}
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
