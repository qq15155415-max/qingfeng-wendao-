import { useMemo, useState } from 'react'
import {
  BAG_CAP,
  GEM_COLORS,
  GEM_MAX_LV,
  GEM_NAMES,
  GEM_ORDER,
  RARITY_COLORS,
  SLOT_NAMES,
  SLOT_ORDER,
  SOCKET_CAP,
} from '../game/data'
import {
  ENHANCE_TRY_CAP,
  LUCKY_MAX,
  enhanceTries,
  forgeEnhanceChance,
  forgeEnhanceCost,
  gemSynthChance,
  resetAffixChance,
  resetEnhanceChance,
  starText,
} from '../game/forge'
import type { GameEngine } from '../game/engine'
import type { GemId, HudSnapshot, Item, SlotId } from '../game/types'
import { GearIcon } from './GearIcon'

type ForgeTab = 'enhance' | 'resetLv' | 'resetAffix' | 'socket' | 'synth'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
}

const TAB_LABEL: Record<ForgeTab, string> = {
  enhance: '裝備強化',
  resetLv: '重置強化等級',
  resetAffix: '重置附加屬性',
  socket: '寶石鑲嵌',
  synth: '寶石合成',
}

export function ForgePanel({ hud, engine, onClose }: Props) {
  const [tab, setTab] = useState<ForgeTab>('enhance')
  const [pickedId, setPickedId] = useState<string | null>(null)
  const [useLucky, setUseLucky] = useState(false)
  const [luckyN, setLuckyN] = useState(1)
  const [gemPick, setGemPick] = useState<{ gem: GemId; lv: number } | null>(null)
  const [hole, setHole] = useState(0)
  const [unsocketMode, setUnsocketMode] = useState(false)

  const equipped = SLOT_ORDER.map((slot) => hud.equipment[slot]).filter(Boolean) as Item[]
  const bagItems = hud.inventory.filter((i) => i.kind !== 'skillbook')
  const selected =
    equipped.find((i) => i.id === pickedId) ?? bagItems.find((i) => i.id === pickedId) ?? hud.equipment.weapon ?? bagItems[0] ?? null
  const lucky = useLucky ? Math.min(LUCKY_MAX, luckyN, hud.luckyCrystals) : 0
  const slotOf = (item: Item | null): SlotId | null => {
    if (!item) return null
    return SLOT_ORDER.find((s) => hud.equipment[s]?.id === item.id) ?? item.slot
  }
  const sockSlot = slotOf(selected) ?? 'weapon'

  const readout = useMemo(() => {
    if (tab === 'enhance' && selected) {
      const cost = forgeEnhanceCost(selected)
      return { qi: cost.qi, chance: forgeEnhanceChance(selected, lucky), mat: `金剛石 ${cost.stones}` }
    }
    if (tab === 'resetLv') return { qi: 9, chance: resetEnhanceChance(lucky), mat: '洗煉石 1' }
    if (tab === 'resetAffix') return { qi: 9, chance: resetAffixChance(lucky), mat: '精煉石 1' }
    if (tab === 'socket') return { qi: 0, chance: 1, mat: '寶石' }
    if (tab === 'synth' && gemPick) return { qi: 0, chance: gemSynthChance(gemPick.lv, lucky), mat: `${GEM_NAMES[gemPick.gem]} Lv.${gemPick.lv}` }
    return { qi: 0, chance: 0, mat: '—' }
  }, [tab, selected, lucky, gemPick])

  const act = () => {
    if (tab === 'synth') {
      if (!gemPick) return
      engine.synthGemOnce(gemPick.gem, gemPick.lv, lucky)
      return
    }
    if (!selected) return
    if (tab === 'enhance') engine.forgeEnhance(selected.id, lucky)
    if (tab === 'resetLv') engine.forgeResetEnhance(selected.id, lucky)
    if (tab === 'resetAffix') engine.forgeResetAffix(selected.id, lucky)
    if (tab === 'socket' && gemPick) engine.socketGemAt(sockSlot, hole, gemPick.gem, gemPick.lv)
  }

  const help =
    tab === 'enhance'
      ? {
          title: '基礎屬性強化步驟說明：',
          steps: ['請在左側裝備框放入要操作的裝備', '裝備好金剛石（放在包裹中即可）', '點「開始強化」按鈕即可開始強化操作'],
          notes: ['若強化失敗，則裝備屬性保持不變', '但裝備的強化等級仍然會上升一級', '強化等級達到10級以後裝備將無法再次強化', '若在包裹中擁有幸運晶將可提高強化成功率'],
          star: '＊ 強化成功后，裝備基礎屬性將大幅度提升',
        }
      : tab === 'resetLv'
        ? {
            title: '強化等級重置步驟說明：',
            steps: ['請在左側裝備框放入要操作的裝備', '裝備好洗煉石（放在包裹中即可）', '點「開始重置」按鈕即可開始操作'],
            notes: ['本功能既有將裝備洗成天生極品的可能', '也有令裝備直接破碎消失的可能', '若在包裹中擁有幸運晶將可提高成功率', '並且降低裝備的破碎機率'],
            star: '＊ 強化等級清零后，原強化效果消失，其他不變',
          }
        : tab === 'resetAffix'
          ? {
              title: '附加屬性重置步驟說明：',
              steps: ['請在左側裝備框放入要操作的裝備', '裝備好精煉石（放在包裹中即可）', '點「開始重置」按鈕即可重置附加屬性'],
              notes: ['附加屬性重置成功后，您裝備的附加屬性將隨機重新生成', '並且有幾率提升顏色品質', '若在包裹中擁有幸運晶將可提高成功率'],
              star: '＊ 重新生成的附加屬性的條數、類型和數值大小',
            }
          : tab === 'socket'
            ? {
                title: unsocketMode ? '寶石摘除步驟說明：' : '鑲嵌步驟說明：',
                steps: unsocketMode
                  ? ['請在左側裝備框放入要操作的裝備', '點選已鑲嵌的孔位', '即可摘除寶石並返還包裹']
                  : ['請在左側裝備框放入要操作的裝備', '請在底部的寶石框中放入要鑲嵌的寶石', '點「開始鑲嵌」按鈕即可進行鑲嵌'],
                notes: ['六種寶石可鑲於各部位', '每件裝備最多可鑲嵌五顆寶石', '鑲嵌寶石100%成功，且不收取任何費用'],
                star: '＊ 將寶石融入裝備，令裝備額外獲得寶石特有的屬性',
              }
            : {
                title: '寶石合成步驟說明：',
                steps: ['請將您需要合成的寶石放入寶石框', '每三顆同級低級寶石可以合成一顆高級寶石', '點「開始合成」即可'],
                notes: ['合成成功則三顆低級寶石消失，獲得一顆高級寶石', '合成失敗則回收兩顆寶石，退還一顆寶石', '六品寶石為目前最高品級'],
                star: '＊ 寶石可鑲嵌到裝備中提高屬性',
              }

  return (
    <div className="aojian-forge-dual">
      <section className="aojian-forge-window">
        <header className="aojian-char-title">
          <h2>裝備煉製</h2>
          <button className="aojian-char-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <div className="forge-tabs">
          {(Object.keys(TAB_LABEL) as ForgeTab[]).map((id) => (
            <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>
              {TAB_LABEL[id]}
            </button>
          ))}
          {tab === 'socket' && (
            <button className={unsocketMode ? 'on' : ''} onClick={() => setUnsocketMode((v) => !v)}>
              摘除
            </button>
          )}
        </div>
        <div className="forge-body">
          <div className="forge-slots">
            <button className="forge-take" onClick={() => setPickedId(null)}>
              {tab === 'synth' ? '取出寶石' : '取出裝備'}
            </button>
            <div className={`forge-well ${selected ? 'filled' : ''}`}>
              {tab === 'synth' && gemPick ? (
                <span style={{ color: GEM_COLORS[gemPick.gem] }}>
                  {GEM_NAMES[gemPick.gem]}
                  <small>Lv.{gemPick.lv}</small>
                </span>
              ) : selected ? (
                <>
                  <GearIcon item={selected} size={52} />
                  <em>{starText(selected)}</em>
                </>
              ) : (
                <span className="muted">空</span>
              )}
            </div>
            <i className="forge-link" />
            <div className="forge-well small">
              {tab === 'socket' || tab === 'synth' ? (
                gemPick ? (
                  <span style={{ color: GEM_COLORS[gemPick.gem] }}>
                    {GEM_NAMES[gemPick.gem]} Lv.{gemPick.lv}
                  </span>
                ) : (
                  <span className="muted">寶石</span>
                )
              ) : (
                <span>
                  {tab === 'enhance' ? `金剛石 ${hud.stones}` : tab === 'resetLv' ? `洗煉石 ${hud.washStones}` : `精煉石 ${hud.refineStones}`}
                </span>
              )}
            </div>
            {tab === 'socket' && selected && (
              <div className="forge-holes">
                {(hud.sockets[sockSlot] ?? Array.from({ length: SOCKET_CAP[sockSlot] }, () => null)).map((sock, i) => (
                  <button
                    key={i}
                    className={`forge-hole ${hole === i ? 'on' : ''}`}
                    style={{ background: sock ? GEM_COLORS[sock.gem] : undefined }}
                    onClick={() => {
                      setHole(i)
                      if (unsocketMode && sock) engine.unsocketGem(sockSlot, i)
                    }}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="forge-help">
            <h3>{help.title}</h3>
            {help.steps.map((s, i) => (
              <p key={s}>
                {i + 1}：{s}
              </p>
            ))}
            <h4>注意：</h4>
            {help.notes.map((s) => (
              <p key={s}>{s}</p>
            ))}
            <p className="forge-star">{help.star}</p>
            {tab === 'synth' && gemPick && (
              <table className="forge-preview">
                <thead>
                  <tr>
                    <th>寶石</th>
                    <th>成功</th>
                    <th>退還</th>
                    <th>剩餘</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      {GEM_NAMES[gemPick.gem]} Lv.{gemPick.lv}
                    </td>
                    <td>1</td>
                    <td>1</td>
                    <td>{Math.max(0, (hud.gems[gemPick.gem][gemPick.lv - 1] ?? 0) - 3)}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className="forge-mats">
          <div>
            <span>強化材料</span>
            <b>{readout.mat}</b>
          </div>
          <div>
            <span>幸運材料</span>
            <b>幸運晶 {hud.luckyCrystals}</b>
          </div>
          <div className="forge-readout">
            <p>本次操作消耗真氣：{readout.qi}</p>
            <p>本次操作成功率：{(readout.chance * 100).toFixed(0)}%</p>
            {tab !== 'socket' && (
              <label>
                <input type="checkbox" checked={useLucky} onChange={(e) => setUseLucky(e.target.checked)} />
                本次操作使用
                <select value={luckyN} onChange={(e) => setLuckyN(Number(e.target.value))}>
                  {Array.from({ length: LUCKY_MAX }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
                個幸運晶
              </label>
            )}
          </div>
        </div>
        <button className="forge-go" onClick={act} disabled={tab !== 'synth' && !selected}>
          {tab === 'enhance' ? '開始強化' : tab === 'socket' ? (unsocketMode ? '開始摘除' : '開始鑲嵌') : tab === 'synth' ? '開始合成' : '開始重置'}
        </button>
        {selected && tab === 'enhance' && (
          <p className="forge-tries">
            {selected.name} {starText(selected)} · 嘗試 {enhanceTries(selected)}/{ENHANCE_TRY_CAP} · 滿十亮星屬性 ×3.0
          </p>
        )}
      </section>

      <section className="aojian-bag-window">
        <header className="aojian-char-title">
          <h2>行囊</h2>
          <button className="aojian-char-close" onClick={onClose}>
            ✕
          </button>
        </header>
        <p className="bag-cap">
          銀兩 {hud.inventory.length}/{BAG_CAP}
        </p>
        <div className="forge-eqbar">
          {SLOT_ORDER.map((slot) => {
            const item = hud.equipment[slot]
            return (
              <button
                key={slot}
                className={item && selected?.id === item.id ? 'on' : ''}
                title={SLOT_NAMES[slot]}
                onClick={() => item && setPickedId(item.id)}
              >
                <GearIcon item={item} size={36} emptyLabel="空" />
              </button>
            )
          })}
        </div>
        <div className="forge-bag-grid">
          {Array.from({ length: 36 }, (_, i) => {
            const item = hud.inventory[i] ?? null
            return (
              <button
                key={item?.id ?? `e-${i}`}
                className={item && selected?.id === item.id ? 'on' : ''}
                style={{ borderColor: item ? RARITY_COLORS[item.rarity] : undefined }}
                onClick={() => {
                  if (!item) return
                  if (item.kind === 'skillbook') return
                  setPickedId(item.id)
                }}
              >
                {item ? <GearIcon item={item} size={36} /> : null}
              </button>
            )
          })}
        </div>
        <div className="forge-gems">
          {GEM_ORDER.map((gem) => (
            <div key={gem}>
              {Array.from({ length: GEM_MAX_LV }, (_, i) => {
                const lv = i + 1
                const n = hud.gems[gem][i] ?? 0
                if (!n && tab !== 'synth' && tab !== 'socket') return null
                return (
                  <button
                    key={lv}
                    className={gemPick?.gem === gem && gemPick.lv === lv ? 'on' : ''}
                    onClick={() => setGemPick({ gem, lv })}
                    style={{ color: GEM_COLORS[gem] }}
                  >
                    {GEM_NAMES[gem].slice(0, 1)}
                    {lv}×{n}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
        <div className="forge-bag-btns">
          <button onClick={() => engine.organizeBag()}>整理包裹</button>
        </div>
        <div className="forge-currency">
          <p>
            <span>遊戲銅錢</span>
            <b>{hud.gold}</b>
          </p>
          <p>
            <span>強化石／金剛石</span>
            <b>{hud.stones}</b>
          </p>
          <p>
            <span>幸運晶</span>
            <b>{hud.luckyCrystals}</b>
          </p>
        </div>
      </section>
    </div>
  )
}
