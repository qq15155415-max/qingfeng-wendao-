import { useMemo, useState } from 'react'
import { assetUrl } from '../game/assets'
import { MERIDIAN_BONUS, MERIDIAN_NAMES, MERIDIAN_NODES, MERIDIAN_ORDER } from '../game/data'
import { meridianChance, meridianCost, realmNeed, totalMeridian } from '../game/formulas'
import {
  ACUPOINTS,
  BODY_ACUPOINTS,
  MERIDIAN_COMPLETE_BONUS,
  MERIDIAN_LORE,
  MERIDIAN_TABS,
  type MeridianTab,
} from '../game/meridians'
import { REALM_NAMES, REALM_ORDER } from '../game/data'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, MeridianId } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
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
  const glowCount = Math.min(BODY_ACUPOINTS.length, Math.round((opened / (MERIDIAN_NODES * 8)) * BODY_ACUPOINTS.length))

  const overviewRows = useMemo(
    () =>
      MERIDIAN_ORDER.map((id) => ({
        id,
        lv: hud.meridians[id] ?? 0,
      })),
    [hud.meridians],
  )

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

        <section className="meridian-spine-wrap">
          {tab === 'overview' ? (
            <div className="meridian-overview">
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
            </div>
          ) : (
            <div className="meridian-spine">
              <div className="meridian-spine-line" />
              {nodes.map((node, i) => {
                const side = i % 2 === 0 ? 'left' : 'right'
                const state = i < lv ? 'on' : i === lv ? 'next' : 'off'
                return (
                  <button
                    key={node.name}
                    className={`acu-node ${side} ${state} ${picked === i ? 'picked' : ''}`}
                    onClick={() => setPicked(i)}
                    title={node.name}
                  >
                    <span className="acu-label">{node.name}</span>
                    <i className="acu-diamond" />
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className="meridian-body-frame">
          <img src={assetUrl('ui/meridian_body.webp')} alt="奇經八脈經絡人像" />
          {BODY_ACUPOINTS.map((pt, i) => (
            <i
              key={`${pt.x}-${pt.y}`}
              className={`body-acu ${i < glowCount ? 'lit' : ''} ${i === glowCount ? 'pulse' : ''}`}
              style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
            />
          ))}
        </section>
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
