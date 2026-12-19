import {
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
import { enhanceChance, enhanceCost, meridianCost, mountChance, realmNeed, totalMeridian } from '../game/formulas'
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

export function Panels({ panel, hud, engine, onClose, onReset }: Props) {
  if (panel === 'none') return null
  return (
    <div className="panel-mask" onClick={onClose}>
      <div className="panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <h2>
            {panel === 'bag' && '背包'}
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
              <button className="btn gold" onClick={() => engine.salvageWeak()}>
                一鍵分解
              </button>
            </div>
            <div className="bag-grid">
              {hud.inventory.length === 0 && <p className="muted">背包空空，且去斬妖取寶。</p>}
              {hud.inventory.map((item) => (
                <div key={item.id} className="bag-item">
                  <ItemLine item={item} />
                  <small>
                    攻{item.atk} 防{item.def} 血{item.hp} 會{(item.crit * 100).toFixed(1)}%
                  </small>
                  <div className="row-btns">
                    <button className="btn jade" onClick={() => engine.equipItem(item.id)}>
                      裝備
                    </button>
                    <button className="btn ghost" onClick={() => engine.salvageOne(item.id)}>
                      分解
                    </button>
                  </div>
                </div>
              ))}
            </div>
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
                  進階 {hud.mountTier + 1} / {MOUNTS.length} · 進階丹 {hud.pills}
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
              % 。失敗則祝福值上升，祝福值滿後必定進階。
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
            <p className="muted">空白鍵或右下輕功鈕可施展跳躍，短暫無敵並留下殘影。</p>
          </div>
        )}

        {panel === 'map' && (
          <div className="panel-body map-list">
            {MAP_ORDER.map((id) => {
              const m = MAPS[id]
              const open = hud.unlockedMaps.includes(id)
              return (
                <button
                  key={id}
                  className={`map-card ${hud.mapId === id ? 'on' : ''}`}
                  disabled={!open}
                  onClick={() => {
                    engine.switchMap(id)
                    onClose()
                  }}
                >
                  <strong>{m.name}</strong>
                  <span>{open ? m.desc : `等級 ${m.unlockLevel} 解鎖`}</span>
                </button>
              )
            })}
          </div>
        )}

        {panel === 'system' && (
          <div className="panel-body">
            <p>
              斬敵 {hud.kills} · 伏魔 {hud.bosses} · 波次 {hud.wave}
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
              <p>電腦：WASD／方向鍵移動，滑鼠點地行走，J／4 攻擊，1/2/3 施展武學，空白鍵輕功，M 上馬，Q 金創藥，R 凝神散。</p>
              <p>手機：左下搖桿移動，右下攻擊、武學與輕功。所有介面皆可觸控。</p>
              <p>連斬達 {COMBO_TIERS[1]!.need}/{COMBO_TIERS[2]!.need}/{COMBO_TIERS[3]!.need}/{COMBO_TIERS[4]!.need} 時，攻擊、會心與經驗層層提升。</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
