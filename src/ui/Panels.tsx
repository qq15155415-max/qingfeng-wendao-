import { useState } from 'react'
import {
  BAG_CAP,
  BAG_COLS,
  COMBO_TIERS,
  MAP_ORDER,
  MAPS,
  MERIDIAN_NAMES,
  MERIDIAN_NODES,
  MERIDIAN_ORDER,
  MOUNTS,
  QINGGONG,
  RARITY_COLORS,
  RARITY_NAMES,
  REALM_NAMES,
  REALM_ORDER,
  SLOT_NAMES,
  SLOT_ORDER,
} from '../game/data'
import { enhanceChance, enhanceCost, itemPower, meridianCost, mountChance, realmNeed, totalMeridian } from '../game/formulas'
import { assetUrl } from '../game/assets'
import { mountArt } from '../game/render'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, Item, PanelId, SlotId } from '../game/types'

interface Props {
  panel: PanelId
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
  onReset: () => void
}

function ItemLine({ item }: { item: Item }) {
  return (
    <span className="item-line" style={{ color: RARITY_COLORS[item.rarity] }}>
      {item.name} +{item.enhance} · {RARITY_NAMES[item.rarity]}
    </span>
  )
}

function ItemStats({ item, compare }: { item: Item; compare?: Item | null }) {
  const delta = (a: number, b: number) => {
    const d = a - b
    if (!compare || d === 0) return ''
    return d > 0 ? ` (+${d.toFixed(d < 1 ? 3 : 0)})` : ` (${d.toFixed(d > -1 ? 3 : 0)})`
  }
  return (
    <small>
      攻{item.atk}
      {delta(item.atk, compare?.atk ?? 0)} 防{item.def}
      {delta(item.def, compare?.def ?? 0)} 血{item.hp}
      {delta(item.hp, compare?.hp ?? 0)} 會{(item.crit * 100).toFixed(1)}% · 戰力{itemPower(item)}
    </small>
  )
}

export function Panels({ panel, hud, engine, onClose, onReset }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  if (panel === 'none') return null
  const selected = hud.inventory.find((i) => i.id === picked) ?? null
  const slots = Array.from({ length: BAG_CAP }, (_, i) => hud.inventory[i] ?? null)

  return (
    <div className="panel-mask" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>
            {panel === 'bag' && '行囊'}
            {panel === 'enhance' && '裝備強化'}
            {panel === 'meridian' && '經脈修行'}
            {panel === 'mount' && '坐騎進階'}
            {panel === 'qinggong' && '輕功心法'}
            {panel === 'map' && '江湖地圖'}
            {panel === 'system' && '系統'}
          </h2>
          <button className="btn ghost" onClick={onClose}>
            關閉
          </button>
        </header>

        {panel === 'bag' && (
          <div className="panel-body">
            <div className="equip-grid">
              {SLOT_ORDER.map((slot) => {
                const item = hud.equipment[slot]
                return (
                  <button key={slot} className="equip-slot" onClick={() => engine.unequip(slot)}>
                    <small>{SLOT_NAMES[slot]}</small>
                    {item ? <ItemLine item={item} /> : <span className="muted">未裝備</span>}
                  </button>
                )
              })}
            </div>
            <div className="row-btns">
              <button className="btn jade" onClick={() => engine.autoEquip()}>
                一鍵裝備
              </button>
              <button className="btn gold" onClick={() => engine.sellWeak()}>
                一鍵出售低階裝
              </button>
            </div>
            <div className="inv-grid" style={{ gridTemplateColumns: `repeat(${BAG_COLS}, 1fr)` }}>
              {slots.map((item, i) => (
                <button
                  key={item?.id ?? `empty-${i}`}
                  className={`inv-cell ${item && picked === item.id ? 'on' : ''}`}
                  style={{ borderColor: item ? RARITY_COLORS[item.rarity] : undefined }}
                  onClick={() => item && setPicked(item.id)}
                  title={item ? `${item.name} +${item.enhance}` : '空格'}
                >
                  {item ? (
                    <>
                      <b style={{ color: RARITY_COLORS[item.rarity] }}>{item.name.slice(0, 2)}</b>
                      <em>+{item.enhance}</em>
                    </>
                  ) : (
                    <span />
                  )}
                </button>
              ))}
            </div>
            {selected && (
              <div className="bag-item">
                <ItemLine item={selected} />
                <ItemStats item={selected} compare={hud.equipment[selected.slot]} />
                {hud.equipment[selected.slot] && (
                  <small className="muted">
                    已裝備：{hud.equipment[selected.slot]!.name} +{hud.equipment[selected.slot]!.enhance} · 戰力
                    {itemPower(hud.equipment[selected.slot]!)}
                  </small>
                )}
                <div className="row-btns">
                  <button className="btn jade" onClick={() => engine.equipItem(selected.id)}>
                    裝備
                  </button>
                  <button
                    className="btn gold"
                    onClick={() => {
                      engine.equipItem(selected.id)
                    }}
                  >
                    裝備後可強化
                  </button>
                  <button className="btn ghost" onClick={() => engine.salvageOne(selected.id)}>
                    出售
                  </button>
                </div>
              </div>
            )}
            {hud.inventory.length === 0 && <p className="muted">背包空空，且去斬妖取寶。</p>}
          </div>
        )}

        {panel === 'enhance' && (
          <div className="panel-body">
            <p>
              強化石 {hud.stones} · 銅幣 {hud.gold} · 戰力 {hud.power}
            </p>
            {SLOT_ORDER.map((slot: SlotId) => {
              const item = hud.equipment[slot]
              const cost = item ? enhanceCost(item.enhance) : null
              return (
                <div key={slot} className={`enhance-row glow-${item ? Math.min(5, Math.floor(item.enhance / 3)) : 0}`}>
                  <div>
                    <small>{SLOT_NAMES[slot]}</small>
                    {item ? <ItemLine item={item} /> : <span className="muted">未裝備</span>}
                    {item && cost && item.enhance < 15 && (
                      <small>
                        消耗強化石{cost.stones}、銅幣{cost.gold} · 成功率
                        {(enhanceChance(item.enhance) * 100).toFixed(0)}%
                      </small>
                    )}
                  </div>
                  <button className="btn gold" disabled={!item || item.enhance >= 15} onClick={() => engine.enhanceSlot(slot)}>
                    {item && item.enhance >= 15 ? '已滿' : '強化'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {panel === 'meridian' && (
          <div className="panel-body">
            <p>
              境界 {hud.realmName} · 真氣 {Math.floor(hud.qi)} · 修為 {Math.floor(hud.xiuwei)} · 經脈總重{' '}
              {totalMeridian(engine.save)}
            </p>
            <div className="meridian-chart">
              {MERIDIAN_ORDER.map((id) => {
                const lv = hud.meridians[id]
                const cost = meridianCost(lv)
                return (
                  <div key={id} className="meridian-col">
                    <strong>{MERIDIAN_NAMES[id]}</strong>
                    <div className="nodes">
                      {Array.from({ length: MERIDIAN_NODES }, (_, i) => (
                        <button
                          key={i}
                          className={`node ${i < lv ? 'on' : ''} ${i === lv ? 'next' : ''}`}
                          disabled={i !== lv}
                          onClick={() => engine.upgradeMeridian(id)}
                          title={i === lv ? `耗真氣${cost.qi}、修為${cost.xiuwei}` : MERIDIAN_NAMES[id]}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                    <small>
                      {lv}/{MERIDIAN_NODES}
                      {lv < MERIDIAN_NODES ? ` · 真氣${cost.qi} 修為${cost.xiuwei}` : ' · 已貫通'}
                    </small>
                  </div>
                )
              })}
            </div>
            <p className="muted">任脈增氣血，督脈增攻擊，衝脈增會心與內力，帶脈增防禦。</p>
            {REALM_ORDER.indexOf(hud.realm) < REALM_ORDER.length - 1 && (
              <button className="btn jade wide" onClick={() => engine.breakthroughRealm()}>
                突破至 {REALM_NAMES[REALM_ORDER[REALM_ORDER.indexOf(hud.realm) + 1]!]}（需經脈
                {realmNeed(REALM_ORDER.indexOf(hud.realm)).meridian}、修為
                {realmNeed(REALM_ORDER.indexOf(hud.realm)).xiuwei}）
              </button>
            )}
          </div>
        )}

        {panel === 'mount' && (
          <div className="panel-body">
            <div className="mount-hero" style={{ ['--mount' as string]: MOUNTS[hud.mountTier]!.color }}>
              <img className="mount-preview" src={assetUrl(mountArt(hud.mountTier))} alt={hud.mountName} />
              <div>
                <h3>{hud.mountName}</h3>
                <p>
                  {hud.mountUnlocked ? `進階 ${hud.mountTier + 1} / ${MOUNTS.length}` : '尚未獲得坐騎'} · 進階丹 {hud.pills}
                </p>
              </div>
            </div>
            <div className="bar blessing">
              <i style={{ width: `${(hud.mountBlessing / hud.mountBlessingMax) * 100}%` }} />
              <span>
                祝福值 {hud.mountBlessing}/{hud.mountBlessingMax}
              </span>
            </div>
            <p className="muted">
              成功率 {(mountChance(hud.mountBlessing, hud.mountTier) * 100).toFixed(0)}
              % 。失敗則祝福值上升，祝福值滿後必定進階。戰馬 → 霜狼 → 火鳳 → 飛龍。
            </p>
            <div className="row-btns">
              <button className="btn gold" onClick={() => engine.upgradeMount()}>
                服用進階丹
              </button>
              <button className="btn jade" onClick={() => engine.toggleMount()}>
                {hud.mounted ? '下馬' : '上馬'}
              </button>
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={hud.autoMount}
                onChange={(e) => engine.setAutoMount(e.target.checked)}
              />
              移動時自動上馬
            </label>
            <ol className="tier-list">
              {MOUNTS.map((m, i) => (
                <li key={m.name} className={i === hud.mountTier ? 'on' : i < hud.mountTier ? 'done' : ''}>
                  {m.name} · 身法與戰力提升
                </li>
              ))}
            </ol>
          </div>
        )}

        {panel === 'qinggong' && (
          <div className="panel-body">
            <p>
              當前輕功 <b>{hud.qinggongName}</b> · 修為 {Math.floor(hud.xiuwei)} · 銅幣 {hud.gold}
            </p>
            <ol className="tier-list">
              {QINGGONG.map((q, i) => (
                <li key={q.name} className={i === hud.qinggongTier ? 'on' : i < hud.qinggongTier ? 'done' : ''}>
                  {q.name} · 躍距 {q.dist} · 無敵 {q.iframe.toFixed(2)} 息
                  {i > 0 ? ` · 需修為${q.costXiuwei}、銅幣${q.costGold}` : ''}
                </li>
              ))}
            </ol>
            <button className="btn jade wide" onClick={() => engine.upgradeQinggong()}>
              參悟下一重心法
            </button>
            <p className="muted">空白鍵朝游標方向輕功跳躍，可閃避魔頭紅圈殺招。</p>
          </div>
        )}

        {panel === 'map' && (
          <div className="panel-body map-list">
            <p className="muted">大地圖需步行至傳送陣往來。此處僅標示已探之地與建議等級。</p>
            {MAP_ORDER.map((id) => {
              const m = MAPS[id]
              const open = hud.unlockedMaps.includes(id)
              return (
                <div key={id} className={`map-card ${hud.mapId === id ? 'on' : ''}`}>
                  <strong>{m.name}</strong>
                  <span>{open ? m.desc : `等級 ${m.unlockLevel} 或推進主線後開啟`}</span>
                  {hud.mapId === id && <em>目前所在 · {hud.zoneName}</em>}
                </div>
              )
            })}
          </div>
        )}

        {panel === 'system' && (
          <div className="panel-body">
            <p>
              斬敵 {hud.kills} · 伏魔 {hud.bosses} · 所在 {hud.mapName} · {hud.zoneName}
            </p>
            <p>
              銅幣 {hud.gold} · 真氣 {Math.floor(hud.qi)} · 修為 {Math.floor(hud.xiuwei)} · 強化石 {hud.stones}
            </p>
            <p className="muted">進度會自動寫入本機存檔，關閉分頁後仍可繼續。</p>
            <div className="row-btns">
              <button className="btn jade" onClick={() => engine.toggleMeditate()}>
                {hud.meditating ? '結束打坐' : '打坐凝氣'}
              </button>
              <button
                className="btn jade"
                onClick={() => {
                  engine.persist()
                }}
              >
                手動存檔
              </button>
              <button className="btn ghost" onClick={() => engine.toggleMute()}>
                {hud.muted ? '開啟音效' : '靜音'}
              </button>
              <button className="btn danger" onClick={onReset}>
                重置進度
              </button>
            </div>
            <div className="help">
              <p>電腦：左鍵點地移動、點 NPC 對話、點怪鎖定。WASD 亦可移動。1/2/3 武學，4 普攻，Tab 切換目標，Z 掛機，F 拾取，空白鍵輕功，M 上馬。</p>
              <p>手機：左下搖桿移動，點擊地面與目標。右下攻擊、武學與輕功。</p>
              <p>連斬達 {COMBO_TIERS[1]!.need}/{COMBO_TIERS[2]!.need}/{COMBO_TIERS[3]!.need}/{COMBO_TIERS[4]!.need} 時，攻擊、會心與經驗層層提升。</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
