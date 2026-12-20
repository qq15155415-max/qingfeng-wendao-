import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  BAG_CAP,
  BAG_COLS,
  BOWS,
  CART_COLORS,
  CART_MUL,
  CART_NAMES,
  COMBO_TIERS,
  DUNGEON_ORDER,
  DUNGEONS,
  ESCORT_REFRESH_COST,
  GEM_COLORS,
  GEM_MAX_LV,
  GEM_NAMES,
  GEM_ORDER,
  GEM_STATS,
  MOUNTS,
  MOUNT_SPECIES,
  QINGGONG,
  RARITY_COLORS,
  RARITY_NAMES,
  SLOT_NAMES,
  SLOT_ORDER,
  SOCKET_CAP,
} from '../game/data'
import {
  bowChance,
  enhanceChance,
  enhanceCost,
  itemPower,
  mountChance,
} from '../game/formulas'
import { assetUrl, depthPathFromColor } from '../game/assets'
import {
  MARTIAL_SKILLS,
  isSkillBook,
  martialById,
  rankLabel,
  scaledSkill,
  shopCatalog,
  skillRank,
  upgradeCost,
} from '../game/skills'
import type { GameEngine } from '../game/engine'
import type { GemId, HudSnapshot, Item, PanelId, SlotId } from '../game/types'
import { GearPreview } from './GearPreview'
import { GearIcon, GearTooltip } from './GearIcon'
import { CharacterPanel } from './CharacterPanel'
import { MeridianPanel } from './MeridianPanel'
import { RankPanel } from './RankPanel'
import { WorldMap } from './WorldMap'
import {
  ARTIFACT_ART,
  ARTIFACT_ORDER,
  ARTIFACT_PALETTE,
  ARTIFACTS,
  HIDDEN_ART,
  HIDDEN_ORDER,
  HIDDEN_PALETTE,
  HIDDENS,
  artifactStarCost,
  hiddenRankCost,
  type RelicPalette,
} from '../game/relics'
import type { ArtifactId, HiddenId } from '../game/types'
import {
  ARTIFACT_VFX_STYLE,
  HIDDEN_VFX_STYLE,
  bowVfxPalette,
  bowVfxStyle,
  mountVfxPalette,
  mountVfxStyle,
  tierIntensity,
  type ShowcaseVfxStyle,
} from '../game/showcaseVfx'
import { ShowcaseVfxCanvas } from './ShowcaseVfxCanvas'
import { Depth25DCanvas } from './Depth25DCanvas'

interface Props {
  panel: PanelId
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
  onReset: () => void
  onOpen?: (panel: PanelId) => void
}

function relicTierClass(level: number, awakened: boolean): string {
  if (!awakened || level <= 0) return 'tier-dormant'
  if (level >= 5) return 'tier-supreme'
  if (level >= 3) return 'tier-spirit'
  return 'tier-awake'
}

function hiddenTierClass(rank: number, forged: boolean): string {
  if (!forged || rank <= 0) return 'tier-dormant'
  if (rank >= 7) return 'tier-supreme'
  if (rank >= 4) return 'tier-spirit'
  return 'tier-awake'
}

function relicTierLabel(star: number, awakened: boolean): string {
  if (!awakened || star <= 0) return '未覺醒'
  if (star >= 5) return '★5 至尊神兵'
  if (star >= 3) return `★${star} 仙品靈寶`
  return `★${star} 初醒靈器`
}

function hiddenTierLabel(rank: number, forged: boolean): string {
  if (!forged || rank <= 0) return '未鍛造'
  if (rank >= 7) return `${rank}階 至尊神兵`
  if (rank >= 4) return `${rank}階 仙品靈寶`
  return `${rank}階 初醒靈器`
}

function relicPaletteStyle(palette: RelicPalette): CSSProperties {
  return {
    ['--relic-glow' as string]: palette.glow,
    ['--relic-border' as string]: palette.border,
    ['--relic-accent' as string]: palette.accent,
  }
}

function panelMeta(
  panel: PanelId,
  hud: HudSnapshot,
  enhanceTab: 'forge' | 'gem',
  mountTab: 'mount' | 'bow' | 'qinggong',
): string {
  if (panel === 'artifact') {
    return `神器精華 ${hud.artifactEssence} · 銅幣 ${hud.gold} · 真氣 ${Math.floor(hud.qi)} · 當前 ${hud.artifactName}`
  }
  if (panel === 'hidden') {
    return `暗器礦砂 ${hud.hiddenOre} · 銅幣 ${hud.gold} · 當前 ${hud.hiddenName}`
  }
  if (panel === 'meridian') {
    const opened = Object.values(hud.meridians).reduce((sum, lv) => sum + lv, 0)
    return `境界 ${hud.realmName} · 真氣 ${Math.floor(hud.qi)} · 修為 ${Math.floor(hud.xiuwei)} · 經脈 ${opened}/48 · 銅人 ${hud.copperMen}`
  }
  if (panel === 'character') {
    return `戰力 ${hud.power} · ${hud.name} · Lv.${hud.level} · ${hud.realmName}`
  }
  if (panel === 'mount' || panel === 'qinggong') {
    if (panel === 'mount' && mountTab === 'bow') {
      return `神弓 ${hud.bowName} · 進階石 ${hud.bowStones} · 戰力 ${hud.power}`
    }
    if (panel === 'qinggong' || mountTab === 'qinggong') {
      return `輕功 ${hud.qinggongName} · 修為 ${Math.floor(hud.xiuwei)} · 銅幣 ${hud.gold}`
    }
    return `坐騎 ${hud.mountName} · 進階丹 ${hud.pills} · 戰力 ${hud.power}`
  }
  if (panel === 'rank') {
    return `戰力 ${hud.power} · 最佳名次 第 ${hud.bestRank} 名`
  }
  if (panel === 'bag') return `銅幣 ${hud.gold} · 戰力 ${hud.power}`
  if (panel === 'enhance') {
    return enhanceTab === 'gem'
      ? `戰力 ${hud.power} · 先點選寶石，再點孔位鑲嵌`
      : `強化石 ${hud.stones} · 精鐵 ${hud.iron} · 銅幣 ${hud.gold} · 戰力 ${hud.power}`
  }
  if (panel === 'martial') return `真氣 ${Math.floor(hud.qi)} · 銀兩 ${hud.gold}`
  if (panel === 'escort') return `銀兩 ${hud.gold} · 當前鏢旗 ${CART_NAMES[hud.escortQuality]}`
  if (panel === 'system') return `銅幣 ${hud.gold} · 真氣 ${Math.floor(hud.qi)} · 所在 ${hud.mapName}`
  if (panel === 'dungeon') return hud.dungeon ? `目前身在 ${hud.dungeon.name}` : `建議依等級挑戰副本`
  return ''
}

function QinghuaClouds() {
  return (
    <svg className="qinghua-clouds" viewBox="0 0 320 320" aria-hidden="true">
      <defs>
        <linearGradient id="qinghua-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff1c2" />
          <stop offset="45%" stopColor="#d4a24a" />
          <stop offset="100%" stopColor="#f6e0a0" />
        </linearGradient>
      </defs>
      <circle cx="160" cy="160" r="148" fill="none" stroke="url(#qinghua-gold)" strokeWidth="5" />
      <circle cx="160" cy="160" r="138" fill="none" stroke="#f6e0a0" strokeWidth="1.6" opacity="0.85" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2
        const x = 160 + Math.cos(a) * 143
        const y = 160 + Math.sin(a) * 143
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`}>
            <path
              d="M-18 3 C-16 -4, -10 -7, -6 -3 C-4 -9, 3 -10, 6 -4 C10 -9, 17 -6, 18 2 C12 1, 9 6, 3 4 C-2 7, -8 6, -12 3 C-15 5, -17 5, -18 3 Z"
              fill="rgba(219, 234, 254, 0.18)"
              stroke="#dbeafe"
              strokeWidth="1.3"
              opacity="0.86"
            />
          </g>
        )
      })}
    </svg>
  )
}

function RelicMedallionStage({
  src,
  artPath,
  alt,
  palette,
  intensity,
  vfxStyle,
  variant,
  children,
}: {
  src: string
  artPath: string
  alt: string
  palette: RelicPalette
  intensity: number
  vfxStyle: ShowcaseVfxStyle
  variant: 'artifact' | 'hidden'
  children?: ReactNode
}) {
  return (
    <div
      className={`qinghua-stage stage-${variant}`}
      data-showcase-stage={variant}
      style={
        {
          ...relicPaletteStyle(palette),
          ['--relic-bloom' as string]: palette.glow,
        } as CSSProperties
      }
    >
      <div className="qinghua-medallion">
        <QinghuaClouds />
        <div className="qinghua-core">
          <Depth25DCanvas
            className="relic-float"
            colorUrl={src}
            depthUrl={assetUrl(depthPathFromColor(artPath))}
            alt={alt}
            alphaMode
            metallic
            strength={1.15}
          />
        </div>
      </div>
      <ShowcaseVfxCanvas
        kind="relic"
        intensity={intensity}
        palette={{ primary: palette.glow, secondary: palette.border, accent: palette.accent }}
        vfxStyle={vfxStyle}
      />
      {children}
    </div>
  )
}

function artifactStats(id: ArtifactId, star: number, awakened: boolean) {
  const def = ARTIFACTS[id]
  const mul = awakened ? 1 + star * 0.18 : 0
  return {
    atk: def.atk * mul,
    def: def.def * mul,
    hp: def.hp * mul,
    crit: def.crit * mul,
  }
}

function hiddenStats(id: HiddenId, rank: number, forged: boolean) {
  const def = HIDDENS[id]
  const mul = forged ? 1 + rank * 0.14 : 0
  return {
    atk: def.atk * mul,
    crit: def.crit * mul,
    pierce: def.pierce * mul,
  }
}

function ItemLine({ item }: { item: Item }) {
  if (isSkillBook(item)) {
    return (
      <span className="item-line" style={{ color: '#9be7c4' }}>
        【秘笈】{item.name}
      </span>
    )
  }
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

export function Panels({ panel, hud, engine, onClose, onReset, onOpen }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const [martialTab, setMartialTab] = useState<'active' | 'passive' | 'shop'>('active')
  const [enhanceTab, setEnhanceTab] = useState<'forge' | 'gem'>('forge')
  const [mountTab, setMountTab] = useState<'mount' | 'bow' | 'qinggong'>('mount')
  const [mountPreview, setMountPreview] = useState<number | null>(null)
  const [bowPreview, setBowPreview] = useState<number | null>(null)
  const [artifactPreview, setArtifactPreview] = useState<ArtifactId | null>(null)
  const [hiddenPreview, setHiddenPreview] = useState<HiddenId | null>(null)
  const [gemPick, setGemPick] = useState<{ gem: GemId; lv: number } | null>(null)
  const [socketSlot, setSocketSlot] = useState<SlotId>('weapon')
  if (panel === 'none') return null
  if (panel === 'map') return <WorldMap hud={hud} engine={engine} onClose={onClose} />
  const selected = hud.inventory.find((i) => i.id === picked) ?? null
  const slots = Array.from({ length: BAG_CAP }, (_, i) => hud.inventory[i] ?? null)
  const selectedBook = selected && isSkillBook(selected) ? martialById(selected.skillId ?? '') : null

  return (
    <div className="panel-mask" onClick={onClose}>
      <div
        className={`panel ${
          panel === 'artifact' || panel === 'hidden' || panel === 'mount' ? 'showcase-modal' : ''
        } ${panel === 'artifact' ? 'modal-artifact' : ''} ${panel === 'hidden' ? 'modal-hidden' : ''} ${
          panel === 'mount' ? (mountTab === 'bow' ? 'modal-bow' : 'modal-mount') : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="panel-head">
          <div className="panel-head-row">
            <h2>
              {panel === 'bag' && '行囊'}
              {panel === 'enhance' && (enhanceTab === 'gem' ? '寶石鑲嵌' : '鍛造強化')}
              {panel === 'meridian' && '奇經八脈'}
              {panel === 'mount' && (mountTab === 'bow' ? '神弓進階' : mountTab === 'qinggong' ? '輕功心法' : '坐騎進階')}
              {panel === 'qinggong' && '輕功心法'}
              {panel === 'martial' && '武學秘笈'}
              {panel === 'dungeon' && '江湖副本'}
              {panel === 'escort' && '鏢局運鏢'}
              {panel === 'system' && '系統'}
              {panel === 'character' && '角色裝備'}
              {panel === 'artifact' && '神器祭煉'}
              {panel === 'hidden' && '暗器鍛造'}
              {panel === 'rank' && '江湖排行榜'}
            </h2>
            <button className="btn ghost" onClick={onClose}>
              關閉
            </button>
          </div>
          <p className="panel-head-meta">{panelMeta(panel, hud, enhanceTab, mountTab)}</p>
        </header>

        {panel === 'character' && (
          <div className="panel-body">
            <CharacterPanel
              hud={hud}
              engine={engine}
              onEnhance={() => onOpen?.('enhance')}
              onBag={() => onOpen?.('bag')}
              onRank={() => onOpen?.('rank')}
              onArtifact={() => onOpen?.('artifact')}
              onHidden={() => onOpen?.('hidden')}
            />
          </div>
        )}

        {panel === 'bag' && (
          <div className="panel-body">
            <div className="gear-preview-row">
              <GearPreview engine={engine} />
              <div className="gear-preview-copy">
                <b>目前外觀</b>
                <small>戰甲會改衣色與飄帶，兵刃會亮出劍氣，飾品會繞出內息光環。</small>
              </div>
            </div>
            <div className="equip-grid">
              {SLOT_ORDER.map((slot) => {
                const item = hud.equipment[slot]
                return (
                  <button key={slot} className="equip-slot gear-slot-rich" onClick={() => engine.unequip(slot)}>
                    <GearIcon item={item} size={48} emptyLabel="空" />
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
                  title={item ? (isSkillBook(item) ? item.name : `${item.name} +${item.enhance}`) : '空格'}
                >
                  {item ? <GearIcon item={item} size={46} /> : <span />}
                </button>
              ))}
            </div>
            {selected && selectedBook && (
              <div className="bag-item skill-book-detail">
                <ItemLine item={selected} />
                <small>{selectedBook.desc}</small>
                <small>
                  {selectedBook.kind === 'active'
                    ? `傷害倍率 ${selectedBook.mul.toFixed(2)} · 範圍 ${selectedBook.radius} · 冷卻 ${selectedBook.cd.toFixed(1)}息 · 內力 ${selectedBook.mp}`
                    : selectedBook.desc}
                </small>
                <small className="muted">來源：{selectedBook.source}</small>
                <small>
                  {skillRank(engine.save, selectedBook.id) > 0
                    ? `已習 ${rankLabel(skillRank(engine.save, selectedBook.id))}，再研習可提升重數`
                    : '尚未學會，研習後可裝配快捷欄'}
                </small>
                <div className="vfx-preview" style={{ ['--vfx' as string]: selectedBook.color }}>
                  {selectedBook.kind === 'active' ? `${selectedBook.name} · ${selectedBook.vfx.toUpperCase()} 特效` : '內功心法 · 永久加成'}
                </div>
                <div className="row-btns">
                  <button className="btn gold wide" onClick={() => engine.learnSkillBook(selected.id)}>
                    研習秘笈
                  </button>
                </div>
              </div>
            )}
            {selected && !selectedBook && (
              <div className="bag-item">
                <GearTooltip item={selected} compare={hud.equipment[selected.slot]} />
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
            <div className="row-btns">
              <button className={`btn ${enhanceTab === 'forge' ? 'gold' : 'ghost'}`} onClick={() => setEnhanceTab('forge')}>
                鍛造強化
              </button>
              <button className={`btn ${enhanceTab === 'gem' ? 'gold' : 'ghost'}`} onClick={() => setEnhanceTab('gem')}>
                寶石鑲嵌
              </button>
            </div>
            {enhanceTab === 'forge' && (
              <>
                <p>
                  強化石 {hud.stones} · 精鐵 {hud.iron} · 銅幣 {hud.gold} · 戰力 {hud.power}
                </p>
                {SLOT_ORDER.map((slot: SlotId) => {
                  const item = hud.equipment[slot]
                  const cost = item ? enhanceCost(item.enhance) : null
                  return (
                    <div key={slot} className={`enhance-row glow-${item ? Math.min(5, Math.floor(item.enhance / 3)) : 0}`}>
                      <div className="enhance-gear">
                        <GearIcon item={item} size={48} emptyLabel="空" />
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
                      </div>
                      <button className="btn gold" disabled={!item || item.enhance >= 15} onClick={() => engine.enhanceSlot(slot)}>
                        {item && item.enhance >= 15 ? '已滿' : '強化'}
                      </button>
                    </div>
                  )
                })}
              </>
            )}
            {enhanceTab === 'gem' && (
              <>
                <p>
                  戰力 {hud.power} · 先點選寶石，再點孔位鑲嵌。三顆同級可一鍵合成。
                </p>
                <div className="gem-bag">
                  {GEM_ORDER.map((gem) => (
                    <div key={gem} className="gem-row">
                      <strong style={{ color: GEM_COLORS[gem] }}>
                        {GEM_NAMES[gem]} · {GEM_STATS[gem]}
                      </strong>
                      <div className="row-btns">
                        {Array.from({ length: GEM_MAX_LV }, (_, i) => {
                          const lv = i + 1
                          const n = hud.gems[gem][i] ?? 0
                          return (
                            <button
                              key={lv}
                              className={`btn ${gemPick?.gem === gem && gemPick.lv === lv ? 'gold' : 'ghost'}`}
                              onClick={() => setGemPick({ gem, lv })}
                            >
                              Lv.{lv} ×{n}
                            </button>
                          )
                        })}
                        <button className="btn jade" onClick={() => engine.buyGem(gem)}>
                          購買
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="row-btns">
                  {SLOT_ORDER.map((slot) => (
                    <button
                      key={slot}
                      className={`btn ${socketSlot === slot ? 'gold' : 'ghost'}`}
                      onClick={() => setSocketSlot(slot)}
                    >
                      {SLOT_NAMES[slot]}
                    </button>
                  ))}
                </div>
                <div className="socket-row">
                  {(hud.sockets[socketSlot] ?? Array.from({ length: SOCKET_CAP[socketSlot] }, () => null)).map((sock, i) => (
                    <button
                      key={i}
                      className="socket-cell"
                      onClick={() => {
                        if (sock) engine.unsocketGem(socketSlot, i)
                        else if (gemPick) engine.socketGem(socketSlot, gemPick.gem, gemPick.lv)
                      }}
                    >
                      {sock ? (
                        <span style={{ color: GEM_COLORS[sock.gem] }}>
                          {GEM_NAMES[sock.gem]}
                          <small>Lv.{sock.lv}</small>
                        </span>
                      ) : (
                        <span className="muted">空孔</span>
                      )}
                    </button>
                  ))}
                </div>
                <button className="btn gold wide" onClick={() => engine.synthGems()}>
                  一鍵合成
                </button>
              </>
            )}
          </div>
        )}

        {panel === 'meridian' && (
          <div className="panel-body meridian-body-panel">
            <MeridianPanel hud={hud} engine={engine} />
          </div>
        )}

        {panel === 'rank' && (
          <div className="panel-body">
            <RankPanel hud={hud} engine={engine} />
          </div>
        )}

        {(panel === 'mount' || panel === 'qinggong') && (
          <div className="panel-body">
            {panel === 'mount' && (
              <div className="row-btns">
                <button
                  className={`btn ${mountTab === 'mount' ? 'gold' : 'ghost'}`}
                  onClick={() => {
                    setMountTab('mount')
                    setMountPreview(null)
                  }}
                >
                  坐騎進階
                </button>
                <button
                  className={`btn ${mountTab === 'bow' ? 'gold' : 'ghost'}`}
                  onClick={() => {
                    setMountTab('bow')
                    setBowPreview(null)
                  }}
                >
                  神弓進階
                </button>
                <button className={`btn ${mountTab === 'qinggong' ? 'gold' : 'ghost'}`} onClick={() => setMountTab('qinggong')}>
                  輕功心法
                </button>
              </div>
            )}
            {(panel === 'qinggong' || mountTab === 'qinggong') && panel !== 'mount' ? (
              <>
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
              </>
            ) : null}
            {panel === 'mount' && mountTab === 'qinggong' && (
              <>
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
              </>
            )}
            {panel === 'mount' && mountTab === 'mount' && (
              <div className="mount-ladder">
                {(() => {
                  const shownMount = mountPreview ?? hud.mountTier
                  const preview = MOUNTS[shownMount] ?? MOUNTS[0]!
                  const locked = shownMount > hud.mountTier
                  const current = shownMount === hud.mountTier
                  return (
                    <>
                      <div
                        className={`ladder-hero stage-mount ${locked ? 'locked' : ''}`}
                        data-showcase-stage="mount"
                        style={{
                          ['--sig' as string]: preview.color,
                          ['--sig2' as string]: preview.secondary,
                          ['--sig3' as string]: preview.accent,
                        }}
                      >
                        <Depth25DCanvas
                          colorUrl={assetUrl(preview.art)}
                          depthUrl={assetUrl(depthPathFromColor(preview.art))}
                          alt={preview.name}
                          strength={1}
                        />
                        <span className="ladder-glow" />
                        <span className="showcase-sheen" />
                        <span className="ladder-rim" />
                        <span className="ladder-corner tl" />
                        <span className="ladder-corner tr" />
                        <span className="ladder-corner bl" />
                        <span className="ladder-corner br" />
                        <ShowcaseVfxCanvas
                          kind="mount"
                          intensity={tierIntensity(shownMount, MOUNTS.length - 1)}
                          palette={mountVfxPalette(shownMount)}
                          vfxStyle={mountVfxStyle(shownMount)}
                        />
                        <div className="ladder-hero-copy">
                          <em>{preview.species}</em>
                          <h3>{preview.name}</h3>
                          <small>
                            {locked ? '尚未解鎖 · 預覽中' : current ? '當前坐騎' : '已馴服'}
                            {' · '}
                            進階 {hud.mountTier + 1} / {MOUNTS.length} · 進階丹 {hud.pills}
                          </small>
                        </div>
                        <b className={`ladder-badge ${locked ? 'lock' : current ? 'now' : 'own'}`}>
                          {locked ? '未解鎖' : current ? '騎乘中' : '已擁有'}
                        </b>
                      </div>
                      {(() => {
                        const nextTier = Math.min(MOUNTS.length - 1, hud.mountTier + 1)
                        const nowMount = MOUNTS[hud.mountTier] ?? MOUNTS[0]!
                        const nextMount = MOUNTS[nextTier] ?? nowMount
                        const peaked = hud.mountTier >= MOUNTS.length - 1
                        return (
                          <div className="mount-evo-bar" data-mount-compare="1">
                            <button
                              type="button"
                              className={`mount-evo-col ${shownMount === hud.mountTier ? 'on' : ''}`}
                              onClick={() => setMountPreview(hud.mountTier)}
                            >
                              <small>當前坐騎</small>
                              <img src={assetUrl(nowMount.art)} alt={nowMount.name} />
                              <b>{nowMount.name}</b>
                              <span>
                                {MOUNT_SPECIES[hud.mountTier]} · 攻+{nowMount.atk} 防+{nowMount.def}
                              </span>
                            </button>
                            <div className="mount-evo-arrow">→</div>
                            <button
                              type="button"
                              className={`mount-evo-col next ${shownMount === nextTier ? 'on' : ''}`}
                              onClick={() => setMountPreview(nextTier)}
                            >
                              <small>{peaked ? '已至巔峰' : '下一階坐騎'}</small>
                              <img src={assetUrl(nextMount.art)} alt={nextMount.name} />
                              <b>{nextMount.name}</b>
                              <span>
                                {MOUNT_SPECIES[nextTier]} · 攻+{nextMount.atk} 防+{nextMount.def}
                              </span>
                            </button>
                          </div>
                        )
                      })()}
                      <div className="ladder-stats">
                        <p>
                          <span>氣血</span>
                          <b>+{preview.hp}</b>
                        </p>
                        <p>
                          <span>攻擊</span>
                          <b>+{preview.atk}</b>
                        </p>
                        <p>
                          <span>防禦</span>
                          <b>+{preview.def}</b>
                        </p>
                        <p>
                          <span>身法</span>
                          <b>+{preview.speed}</b>
                        </p>
                      </div>
                      <div className="ladder-skill">
                        <strong>{preview.skill.name}</strong>
                        <span>{preview.skill.desc}</span>
                      </div>
                    </>
                  )
                })()}
                <div className="bar blessing">
                  <i style={{ width: `${(hud.mountBlessing / hud.mountBlessingMax) * 100}%` }} />
                  <span>
                    祝福值 {hud.mountBlessing}/{hud.mountBlessingMax}
                  </span>
                </div>
                <p className="muted">
                  成功率 {(mountChance(hud.mountBlessing, hud.mountTier) * 100).toFixed(0)}
                  % 。失敗則祝福值上升，祝福值滿後必定進階。駿馬 → 蠻牛 → 戰狼 → 狂獅 → 麒麟 → 神龍 → 靈獸 → 聖獸。
                </p>
                <div className="row-btns">
                  <button
                    className="btn gold"
                    onClick={() => {
                      engine.upgradeMount()
                      setMountPreview(null)
                    }}
                  >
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
                <div className="tier-rail" role="list">
                  {MOUNTS.map((m, i) => (
                    <button
                      key={m.name}
                      type="button"
                      className={`tier-chip ${i === (mountPreview ?? hud.mountTier) ? 'preview' : ''} ${i === hud.mountTier ? 'on' : ''} ${
                        i < hud.mountTier ? 'done' : ''
                      } ${i > hud.mountTier ? 'locked' : ''}`}
                      style={{ ['--sig' as string]: m.accent }}
                      onClick={() => setMountPreview(i)}
                    >
                      <i>{MOUNT_SPECIES[i]}</i>
                      <small>{i > hud.mountTier ? '鎖' : i === hud.mountTier ? '今' : '有'}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {panel === 'mount' && mountTab === 'bow' && (
              <div className="bow-ladder">
                {(() => {
                  const shownBow = bowPreview ?? hud.bowTier
                  const preview = BOWS[shownBow] ?? BOWS[0]!
                  const locked = shownBow > hud.bowTier
                  const current = shownBow === hud.bowTier
                  return (
                    <>
                      <div
                        className={`ladder-hero bow stage-bow ${locked ? 'locked' : ''}`}
                        data-showcase-stage="bow"
                        style={{
                          ['--sig' as string]: preview.color,
                          ['--sig2' as string]: preview.secondary,
                          ['--sig3' as string]: preview.accent,
                        }}
                      >
                        <Depth25DCanvas
                          colorUrl={assetUrl(preview.art)}
                          depthUrl={assetUrl(depthPathFromColor(preview.art))}
                          alt={preview.name}
                          metallic
                          strength={1.05}
                        />
                        <span className="ladder-glow" />
                        <span className="showcase-sheen" />
                        <span className="ladder-rim" />
                        <span className="ladder-corner tl" />
                        <span className="ladder-corner tr" />
                        <span className="ladder-corner bl" />
                        <span className="ladder-corner br" />
                        <ShowcaseVfxCanvas
                          kind="bow"
                          intensity={tierIntensity(shownBow, BOWS.length - 1)}
                          palette={bowVfxPalette(shownBow)}
                          vfxStyle={bowVfxStyle(shownBow)}
                        />
                        <div className="ladder-hero-copy">
                          <em>神弓</em>
                          <h3>{preview.name}</h3>
                          <small>
                            {locked ? '尚未解鎖 · 預覽中' : current ? '當前神弓' : '已鑄成'}
                            {' · '}
                            神弓 {hud.bowTier + 1} / {BOWS.length} · 進階石 {hud.bowStones} · 戰力 {hud.power}
                          </small>
                        </div>
                        <b className={`ladder-badge ${locked ? 'lock' : current ? 'now' : 'own'}`}>
                          {locked ? '未解鎖' : current ? '裝備中' : '已擁有'}
                        </b>
                      </div>
                      <div className="ladder-stats">
                        <p>
                          <span>攻擊</span>
                          <b>+{preview.atk}</b>
                        </p>
                        <p>
                          <span>防禦</span>
                          <b>+{preview.def}</b>
                        </p>
                        <p>
                          <span>氣血</span>
                          <b>+{preview.hp}</b>
                        </p>
                        <p>
                          <span>會心</span>
                          <b>{preview.crit ? `+${Math.round(preview.crit * 100)}%` : '—'}</b>
                        </p>
                      </div>
                      <div className="arrow-skills">
                        {(['連珠箭', '烈火箭', '追蹤箭', '破天箭'] as const).map((name) => {
                          const unlocked = preview.skills.some((s) => s.name === name)
                          const desc =
                            preview.skills.find((s) => s.name === name)?.desc ??
                            (name === '連珠箭'
                              ? '連續射出 3 箭'
                              : name === '烈火箭'
                                ? '命中附加灼燒'
                                : name === '追蹤箭'
                                  ? '必中，無視閃避'
                                  : '隨機造成 1~5 倍傷害')
                          return (
                            <div key={name} className={`arrow-skill ${unlocked ? 'on' : 'lock'}`}>
                              <strong>{name}</strong>
                              <span>{unlocked ? desc : '尚未領悟'}</span>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )
                })()}
                <div className="bar blessing">
                  <i style={{ width: `${(hud.bowBlessing / hud.bowBlessingMax) * 100}%` }} />
                  <span>
                    祝福值 {hud.bowBlessing}/{hud.bowBlessingMax}
                  </span>
                </div>
                <p className="muted">
                  成功率 {(bowChance(hud.bowBlessing, hud.bowTier) * 100).toFixed(0)}
                  % 。戰鬥中每隔數招，神弓自動射出箭雨，並隨機觸發已領悟箭術。
                </p>
                <div className="row-btns">
                  <button
                    className="btn gold"
                    onClick={() => {
                      engine.upgradeBow()
                      setBowPreview(null)
                    }}
                  >
                    神弓進階
                  </button>
                  <button className="btn jade" onClick={() => engine.buyBowStone()}>
                    購買進階石
                  </button>
                </div>
                <div className="tier-rail bow-rail" role="list">
                  {BOWS.map((b, i) => (
                    <button
                      key={b.name}
                      type="button"
                      className={`tier-chip ${i === (bowPreview ?? hud.bowTier) ? 'preview' : ''} ${i === hud.bowTier ? 'on' : ''} ${
                        i < hud.bowTier ? 'done' : ''
                      } ${i > hud.bowTier ? 'locked' : ''}`}
                      style={{ ['--sig' as string]: b.accent }}
                      onClick={() => setBowPreview(i)}
                    >
                      <i>{b.name}</i>
                      <small>{i > hud.bowTier ? '鎖' : i === hud.bowTier ? '今' : '有'}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {panel === 'artifact' && (
          <div className="panel-body relic-showcase">
            {(() => {
              const id = artifactPreview ?? hud.artifactId ?? ARTIFACT_ORDER[0]!
              const def = ARTIFACTS[id]
              const pal = ARTIFACT_PALETTE[id]
              const st = hud.artifacts[id]
              const awakened = !!st?.awakened
              const star = st?.star ?? 0
              const nextStar = awakened ? Math.min(5, star + 1) : 1
              const cost = artifactStarCost(Math.max(1, star))
              const now = artifactStats(id, star, awakened)
              const next = artifactStats(id, nextStar, true)
              const intensity = awakened ? 0.52 + (star / 5) * 0.48 : 0.58
              return (
                <>
                  <RelicMedallionStage
                    src={assetUrl(ARTIFACT_ART[id])}
                    artPath={ARTIFACT_ART[id]}
                    alt={def.name}
                    palette={pal}
                    intensity={intensity}
                    vfxStyle={ARTIFACT_VFX_STYLE[id]}
                    variant="artifact"
                  >
                    <em className="qinghua-tag">{pal.tag}</em>
                    <b className={`ladder-badge ${hud.artifactId === id ? 'now' : awakened ? 'own' : 'lock'}`}>
                      {hud.artifactId === id ? '裝備中' : awakened ? '已覺醒' : '未覺醒'}
                    </b>
                  </RelicMedallionStage>
                  <div className="relic-hero-copy">
                    <strong>{def.name}</strong>
                    <small>{def.desc}</small>
                    <em className={`relic-tier-badge ${relicTierClass(star, awakened)}`}>{relicTierLabel(star, awakened)}</em>
                    <div className="star-row">{Array.from({ length: 5 }, (_, i) => (
                      <i key={i} className={i < star ? 'on' : ''} />
                    ))}</div>
                  </div>
                  <div className="breakthrough-strip">
                    <div className={`break-col ${awakened ? '' : 'muted'}`}>
                      <small>當前</small>
                      <img src={assetUrl(ARTIFACT_ART[id])} alt="" />
                      <b>{awakened ? `★${star}` : '未覺醒'}</b>
                      <span>攻{now.atk.toFixed(0)} 防{now.def.toFixed(0)} 血{now.hp.toFixed(0)}</span>
                    </div>
                    <div className="break-arrow">→</div>
                    <div className="break-col next">
                      <small>{awakened ? (star >= 5 ? '已至巔峰' : '下一階 / 升星預覽') : '覺醒預覽'}</small>
                      <img src={assetUrl(ARTIFACT_ART[id])} alt="" />
                      <b>{star >= 5 && awakened ? `★${star}` : `★${nextStar}`}</b>
                      <span>
                        攻{next.atk.toFixed(0)} 防{next.def.toFixed(0)} 血{next.hp.toFixed(0)}
                        {awakened && star < 5 ? `  (+${(next.atk - now.atk).toFixed(0)})` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="relic-slot-strip" role="list">
                    {ARTIFACT_ORDER.map((slotId) => {
                      const slot = ARTIFACTS[slotId]
                      const slotPal = ARTIFACT_PALETTE[slotId]
                      return (
                        <button
                          key={slotId}
                          type="button"
                          className={`relic-slot ${slotId === id ? 'on' : ''} ${hud.artifactId === slotId ? 'equipped' : ''}`}
                          style={relicPaletteStyle(slotPal)}
                          onClick={() => setArtifactPreview(slotId)}
                        >
                          <img src={assetUrl(ARTIFACT_ART[slotId])} alt={slot.name} />
                          <small>{slot.name}</small>
                        </button>
                      )
                    })}
                  </div>
                  <div className="row-btns">
                    <button className="btn gold" onClick={() => engine.awakenArtifact(id)}>
                      {awakened ? '裝備' : `覺醒 · 需 Lv.${def.unlockLevel}`}
                    </button>
                    <button className="btn jade" disabled={!awakened || star >= 5} onClick={() => engine.refineArtifact(id)}>
                      升星 {cost.essence}精華
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        )}

        {panel === 'hidden' && (
          <div className="panel-body relic-showcase">
            {(() => {
              const id = hiddenPreview ?? hud.hiddenId ?? HIDDEN_ORDER[0]!
              const def = HIDDENS[id]
              const pal = HIDDEN_PALETTE[id]
              const st = hud.hiddenWeapons[id]
              const forged = !!st?.forged
              const rank = st?.rank ?? 0
              const nextRank = forged ? Math.min(8, rank + 1) : 1
              const cost = hiddenRankCost(Math.max(1, rank))
              const now = hiddenStats(id, rank, forged)
              const next = hiddenStats(id, nextRank, true)
              const intensity = forged ? 0.52 + (rank / 8) * 0.48 : 0.58
              return (
                <>
                  <RelicMedallionStage
                    src={assetUrl(HIDDEN_ART[id])}
                    artPath={HIDDEN_ART[id]}
                    alt={def.name}
                    palette={pal}
                    intensity={intensity}
                    vfxStyle={HIDDEN_VFX_STYLE[id]}
                    variant="hidden"
                  >
                    <em className="qinghua-tag">{pal.tag}</em>
                    <b className={`ladder-badge ${hud.hiddenId === id ? 'now' : forged ? 'own' : 'lock'}`}>
                      {hud.hiddenId === id ? '裝備中' : forged ? '已鍛造' : '未鍛造'}
                    </b>
                  </RelicMedallionStage>
                  <div className="relic-hero-copy">
                    <strong>{def.name}</strong>
                    <small>{def.desc}</small>
                    <em className={`relic-tier-badge ${hiddenTierClass(rank, forged)}`}>{hiddenTierLabel(rank, forged)}</em>
                    <small>
                      會心+{(def.crit * 100).toFixed(1)}% · 破甲+{(def.pierce * 100).toFixed(0)}% · {def.statusLabel}
                    </small>
                  </div>
                  <div className="breakthrough-strip">
                    <div className={`break-col ${forged ? '' : 'muted'}`}>
                      <small>當前</small>
                      <img src={assetUrl(HIDDEN_ART[id])} alt="" />
                      <b>{forged ? `${rank} 階` : '未鍛造'}</b>
                      <span>攻{now.atk.toFixed(0)} 會{(now.crit * 100).toFixed(1)}%</span>
                    </div>
                    <div className="break-arrow">→</div>
                    <div className="break-col next">
                      <small>{forged ? (rank >= 8 ? '已至極致' : '下一階 / 升星預覽') : '鍛造預覽'}</small>
                      <img src={assetUrl(HIDDEN_ART[id])} alt="" />
                      <b>{forged && rank >= 8 ? `${rank} 階` : `${nextRank} 階`}</b>
                      <span>
                        攻{next.atk.toFixed(0)} 會{(next.crit * 100).toFixed(1)}%
                        {forged && rank < 8 ? `  (+${(next.atk - now.atk).toFixed(0)})` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="relic-slot-strip" role="list">
                    {HIDDEN_ORDER.map((slotId) => {
                      const slot = HIDDENS[slotId]
                      const slotPal = HIDDEN_PALETTE[slotId]
                      return (
                        <button
                          key={slotId}
                          type="button"
                          className={`relic-slot ${slotId === id ? 'on' : ''} ${hud.hiddenId === slotId ? 'equipped' : ''}`}
                          style={relicPaletteStyle(slotPal)}
                          onClick={() => setHiddenPreview(slotId)}
                        >
                          <img src={assetUrl(HIDDEN_ART[slotId])} alt={slot.name} />
                          <small>{slot.name}</small>
                        </button>
                      )
                    })}
                  </div>
                  <div className="row-btns">
                    <button className="btn gold" onClick={() => engine.forgeHidden(id)}>
                      {forged ? '裝備' : `鍛造 · 需 Lv.${def.unlockLevel}`}
                    </button>
                    <button className="btn jade" disabled={!forged || rank >= 8} onClick={() => engine.refineHidden(id)}>
                      精煉 {cost.ore}礦砂
                    </button>
                  </div>
                </>
              )
            })()}
          </div>
        )}

        {panel === 'martial' && (
          <div className="panel-body">
            <div className="row-btns">
              <button className={`btn ${martialTab === 'active' ? 'gold' : 'ghost'}`} onClick={() => setMartialTab('active')}>
                主動絕學
              </button>
              <button className={`btn ${martialTab === 'passive' ? 'gold' : 'ghost'}`} onClick={() => setMartialTab('passive')}>
                內功心法
              </button>
              <button className={`btn ${martialTab === 'shop' ? 'gold' : 'ghost'}`} onClick={() => setMartialTab('shop')}>
                秘笈兌換
              </button>
            </div>
            <p className="muted">
              真氣 {Math.floor(hud.qi)} · 銀兩 {hud.gold} · 快捷欄{' '}
              {hud.skillNames.map((n, i) => `${i + 1}.${n}`).join(' / ')}
            </p>
            {martialTab !== 'shop' &&
              MARTIAL_SKILLS.filter((s) => s.kind === martialTab).map((def) => {
                const rank = skillRank(engine.save, def.id)
                const learned = rank > 0
                const scaled = learned ? scaledSkill(def, rank, hud.sect) : null
                const cost = learned ? upgradeCost(rank) : null
                return (
                  <div key={def.id} className={`martial-row ${learned ? 'learned' : 'locked'}`}>
                    <div>
                      <strong>
                        {def.id === 'sect-starter' ? scaledSkill(def, Math.max(1, rank), hud.sect).name : def.name}
                      </strong>
                      <small>{learned ? rankLabel(rank) : '未習'}</small>
                      <small>{def.desc}</small>
                      {scaled && def.kind === 'active' && (
                        <small>
                          倍率 {scaled.mul.toFixed(2)} · 範圍 {Math.round(scaled.radius)} · 冷卻 {scaled.cd.toFixed(1)}息
                        </small>
                      )}
                      {!learned && <small className="muted">來源：{def.source}</small>}
                      {learned && cost && rank < 10 && (
                        <small className="muted">
                          突破需真氣{cost.qi}、銀兩{cost.gold}，或消耗一本重複秘笈
                        </small>
                      )}
                    </div>
                    <div className="row-btns">
                      {learned && rank < 10 && (
                        <button className="btn gold" onClick={() => engine.upgradeSkill(def.id)}>
                          突破
                        </button>
                      )}
                      {learned &&
                        def.kind === 'active' &&
                        ([0, 1, 2, 3, 4] as const).map((slot) => (
                          <button key={slot} className="btn jade" onClick={() => engine.assignHotbar(slot, def.id)}>
                            裝配{slot + 1}
                          </button>
                        ))}
                    </div>
                  </div>
                )
              })}
            {martialTab === 'shop' &&
              shopCatalog().map((def) => (
                <div key={def.id} className="martial-row">
                  <div>
                    <strong>{def.bookName}</strong>
                    <small>{def.desc}</small>
                    <small className="muted">
                      {def.shopTier === 'basic' ? '初級' : def.shopTier === 'mid' ? '中級' : '上級'} · 銀兩{def.shopPrice}
                    </small>
                  </div>
                  <button className="btn gold" onClick={() => engine.buySkillBook(def.id)}>
                    購買
                  </button>
                </div>
              ))}
          </div>
        )}

        {panel === 'dungeon' && (
          <div className="panel-body dungeon-list">
            <p className="muted">副本乃獨立殺陣。通關或退出後，俠士會回到原來的大地圖與座標。掛機亦可在陣中自動斬敵。</p>
            {hud.dungeon && (
              <div className="map-card on">
                <strong>目前身在 {hud.dungeon.name}</strong>
                <span>
                  {hud.dungeon.stageLabel}
                  {hud.dungeon.timeLeft > 0 ? ` · 剩餘 ${Math.ceil(hud.dungeon.timeLeft)}息` : ''}
                </span>
                <button className="btn ghost" onClick={() => engine.exitDungeon(false)}>
                  退出副本
                </button>
              </div>
            )}
            {DUNGEON_ORDER.map((id) => {
              const d = DUNGEONS[id]
              return (
                <div key={id} className="dungeon-card">
                  <strong>{d.name}</strong>
                  <span>{d.desc}</span>
                  <small>
                    建議 Lv.{d.recLevel} · {d.reward} · 已通關 {hud.dungeonClears[id] ?? 0} 次
                  </small>
                  <button
                    className="btn gold"
                    disabled={!!hud.dungeon}
                    onClick={() => {
                      engine.enterDungeon(id)
                      onClose()
                    }}
                  >
                    進入副本
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {panel === 'escort' && (
          <div className="panel-body">
            <p>
              當前鏢旗 <b style={{ color: CART_COLORS[hud.escortQuality] }}>{CART_NAMES[hud.escortQuality]}</b> · 賞銀倍率 ×
              {CART_MUL[hud.escortQuality].toFixed(2)} · 銀兩 {hud.gold}
            </p>
            <p className="muted">
              刷新鏢車需銀兩 {ESCORT_REFRESH_COST}。成色由白至金，護送至大漠孤煙黃沙鏢局。途中會有兩波劫鏢山賊。點任務追蹤或此地「自動護鏢」可自動押運。
            </p>
            {hud.escort ? (
              <div className="map-card on">
                <strong>運鏢進行中 · {hud.escort.qualityName}</strong>
                <span>
                  劫鏢 {hud.escort.wave}/{hud.escort.maxWave} · 鏢車氣血 {Math.ceil(hud.escort.cartHp)}/{hud.escort.cartMaxHp}
                </span>
                <div className="row-btns">
                  <button className="btn gold" onClick={() => engine.startAutoEscort()}>
                    自動護鏢
                  </button>
                  <button className="btn ghost" onClick={() => engine.abandonEscort()}>
                    棄鏢
                  </button>
                </div>
              </div>
            ) : (
              <div className="row-btns">
                <button className="btn jade" onClick={() => engine.refreshEscortCart()}>
                  刷新鏢車
                </button>
                <button
                  className="btn gold"
                  onClick={() => {
                    engine.startEscort()
                    onClose()
                  }}
                >
                  起鏢出發
                </button>
              </div>
            )}
          </div>
        )}

        {panel === 'system' && (
          <div className="panel-body">
            <p>
              斬敵 {hud.kills} · 伏魔 {hud.bosses} · 所在 {hud.mapName} · {hud.zoneName}
            </p>
            <p>
              銅幣 {hud.gold} · 真氣 {Math.floor(hud.qi)} · 修為 {Math.floor(hud.xiuwei)} · 強化石 {hud.stones} · 銅人{' '}
              {hud.copperMen}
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
              <p>電腦：左鍵點地移動、點 NPC 對話、點怪鎖定。WASD 亦可移動。1/2/3/4 施展已裝配武學，J 普攻，C 角色，B 背包，N 沖穴，T 坐騎，G 神器，H 暗器，R 排行，K 武學，U 強化，M 世界地圖，Tab 切換目標，Z 掛機，X 打坐，F 拾取，空白鍵輕功。</p>
              <p>手機：左下搖桿移動，點擊地面與目標。右下快捷欄可施展已裝配武學、打坐。頂部「自動任務」可一鍵跑主線與懸賞。</p>
              <p>
                連斬達 {COMBO_TIERS[3]!.need}/{COMBO_TIERS[4]!.need}/{COMBO_TIERS[5]!.need} 時，觸發破竹、百連、如麻等連斬絕技。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
