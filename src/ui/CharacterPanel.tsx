import { useState } from 'react'
import { assetUrl } from '../game/assets'
import { BOWS, GEM_COLORS, MOUNTS, SLOT_NAMES } from '../game/data'
import { ARTIFACT_ART, ARTIFACTS, HIDDEN_ART, HIDDENS } from '../game/relics'
import { MARTIAL_SKILLS, skillRank } from '../game/skills'
import { TITLES } from '../game/titles'
import type { GameEngine } from '../game/engine'
import type { GemId, HudSnapshot, Item, PanelId, SlotId } from '../game/types'
import { GearIcon } from './GearIcon'
import { LiveHeroPreviewCanvas } from './LiveHeroPreviewCanvas'
import { APPEARANCE_TIER_NAMES, computeHeroAppearanceTier } from '../game/heroAppearance'

type ExtraId = 'mount' | 'bow' | 'meridian' | 'qinggong' | 'title' | 'rank'

const LEFT_GEAR: SlotId[] = ['weapon', 'armor', 'helm']
const LEFT_EXTRA: ExtraId[] = ['mount', 'bow', 'meridian']
const RIGHT_GEAR: SlotId[] = ['bracer', 'boots', 'jade']
const RIGHT_EXTRA: ExtraId[] = ['qinggong', 'title', 'rank']

const EXTRA_LABEL: Record<ExtraId, string> = {
  mount: '坐騎',
  bow: '神弓',
  meridian: '經脈',
  qinggong: '輕功',
  title: '稱號',
  rank: '排行',
}

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
  onEnhance: () => void
  onBag: () => void
  onRank: () => void
  onArtifact: () => void
  onHidden: () => void
  onOpen: (panel: PanelId) => void
}

function gemTone(item: Item | null, sockets: HudSnapshot['sockets'][SlotId]): string {
  const sock = sockets.find((s) => s)
  if (sock) return GEM_COLORS[sock.gem as GemId]
  if (!item) return '#5a646c'
  if (item.enhance >= 12 || item.rarity === 'red' || item.rarity === 'orange') return '#c59b4e'
  if (item.enhance >= 8 || item.rarity === 'purple') return '#8d6aad'
  if (item.enhance >= 4 || item.rarity === 'blue') return '#4d7eae'
  if (item.rarity === 'green') return '#4d8a62'
  return '#8a9094'
}

function CloudFiligree() {
  return (
    <svg className="aojian-filigree" viewBox="0 0 280 360" aria-hidden="true">
      <g fill="none" stroke="#6d7d74" strokeWidth="1.15">
        <path d="M16 26c12-14 30-12 34 4 8-12 26-8 28 6" />
        <path d="M20 34c10 2 16 12 14 20" />
        <path d="M264 26c-12-14-30-12-34 4-8-12-26-8-28 6" />
        <path d="M260 34c-10 2-16 12-14 20" />
        <path d="M16 334c12 14 30 12 34-4 8 12 26 8 28-6" />
        <path d="M20 326c10-2 16-12 14-20" />
        <path d="M264 334c-12 14-30 12-34-4-8 12-26 8-28-6" />
        <path d="M260 326c-10-2-16-12-14-20" />
      </g>
      <g fill="none" stroke="#8b6d35" strokeWidth="0.9" opacity="0.7">
        <path d="M34 18h22M224 18h22M34 342h22M224 342h22" />
      </g>
    </svg>
  )
}

function EquipSlot({
  slot,
  hud,
  engine,
}: {
  slot: SlotId
  hud: HudSnapshot
  engine: GameEngine
}) {
  const item = hud.equipment[slot]
  const tone = gemTone(item, hud.sockets[slot] ?? [])
  return (
    <button
      type="button"
      className={`aojian-slot-eq ${item ? `rarity-${item.rarity}` : 'empty'}`}
      onClick={() => engine.unequip(slot)}
      title={item ? `${item.name} +${item.enhance}` : SLOT_NAMES[slot]}
    >
      <small>{SLOT_NAMES[slot]}</small>
      <GearIcon item={item} size={48} emptyLabel="" showEnhance={false} />
      {item && item.enhance > 0 ? <b className="aojian-plus">+{item.enhance}</b> : null}
      <i className="aojian-gem" style={{ ['--gem' as string]: tone }} />
    </button>
  )
}

function ExtraSlot({
  id,
  hud,
  onOpen,
}: {
  id: ExtraId
  hud: HudSnapshot
  onOpen: (panel: PanelId) => void
}) {
  const panel: PanelId =
    id === 'mount' || id === 'bow' || id === 'qinggong' ? 'mount' : id === 'meridian' ? 'meridian' : 'rank'
  const art =
    id === 'mount'
      ? MOUNTS[hud.mountTier]?.art
      : id === 'bow'
        ? BOWS[hud.bowTier]?.art
        : id === 'meridian'
          ? 'v3/icons/icon_16_dragon_meridian.webp'
          : id === 'qinggong'
            ? 'v3/icons/icon_05_qinggong_feather_boot.webp'
            : id === 'title'
              ? 'v3/icons/icon_10_martial_scroll_book.webp'
              : 'v3/icons/icon_13_crossed_swords_autobattle.webp'
  return (
    <button type="button" className="aojian-slot-eq extra" onClick={() => onOpen(panel)} title={EXTRA_LABEL[id]}>
      <small>{EXTRA_LABEL[id]}</small>
      {art ? <img src={assetUrl(art)} alt="" /> : null}
      <i className="aojian-gem" style={{ ['--gem' as string]: '#6d7a72' }} />
    </button>
  )
}

export function CharacterPanel({
  hud,
  engine,
  onClose,
  onEnhance,
  onBag,
  onRank,
  onArtifact,
  onHidden,
  onOpen,
}: Props) {
  const [attrTab, setAttrTab] = useState<'combat' | 'other'>('combat')
  const title = TITLES[hud.titleId]
  const expPct = hud.expNeed > 0 ? Math.min(100, (hud.exp / hud.expNeed) * 100) : 0
  const qiNeed = Math.max(80, Math.ceil((hud.qi + 1) / 20) * 20)
  const qiPct = Math.min(100, (hud.qi / qiNeed) * 100)
  const ranks = MARTIAL_SKILLS.map((s) => skillRank(engine.save, s.id))
  const martialNow = ranks.reduce((a, b) => a + b, 0)
  const martialMax = MARTIAL_SKILLS.length * 10
  const martialPct = martialMax > 0 ? (martialNow / martialMax) * 100 : 0
  const appearanceTier = computeHeroAppearanceTier(engine.save)

  const combatRows: { label: string; value: string; speed?: boolean }[] = [
    { label: '生命上限', value: String(Math.round(hud.maxHp)) },
    { label: '內力上限', value: String(Math.round(hud.maxMp)) },
    { label: '體力上限', value: String(Math.round(hud.maxStamina)) },
    { label: '攻　擊', value: String(Math.round(hud.atk)) },
    { label: '防　禦', value: String(Math.round(hud.def)) },
    { label: '暴　擊', value: `${(hud.crit * 100).toFixed(1)}%` },
    { label: '閃　避', value: `${(hud.dodge * 100).toFixed(1)}%` },
    { label: '攻擊速度', value: hud.spd.toFixed(2), speed: true },
  ]

  const otherRows: { label: string; value: string }[] = [
    { label: '當前氣血', value: `${Math.ceil(hud.hp)} / ${Math.round(hud.maxHp)}` },
    { label: '當前內力', value: `${Math.ceil(hud.mp)} / ${Math.round(hud.maxMp)}` },
    { label: '當前體力', value: `${Math.ceil(hud.stamina)} / ${Math.round(hud.maxStamina)}` },
    { label: '真　　氣', value: String(Math.floor(hud.qi)) },
    { label: '修　　為', value: String(Math.floor(hud.xiuwei)) },
    { label: '連　　斬', value: String(hud.combo) },
    { label: '輕　　功', value: hud.qinggongName },
    { label: '神　　弓', value: hud.bowName },
  ]

  return (
    <div className="aojian-char" data-appearance-tier={appearanceTier}>
      <header className="aojian-char-title">
        <h2>人物屬性</h2>
        <button type="button" className="aojian-char-close" onClick={onClose} aria-label="關閉">
          ×
        </button>
      </header>

      <nav className="aojian-char-tabs" aria-label="人物分頁">
        <button type="button" className="on">
          裝備
        </button>
        <button type="button" onClick={onRank}>
          稱號
        </button>
        <button type="button" onClick={onRank}>
          排行
        </button>
      </nav>

      <section className="aojian-char-meta">
        <div>
          <p>
            <span>姓名</span>
            <b className="aojian-name">
              <em>{title.name}</em>
              {hud.name}
            </b>
          </p>
          <p>
            <span>幫派</span>
            <b>{hud.sectName}</b>
          </p>
          <p className="aojian-meter-row">
            <span>當前經驗</span>
            <i className="aojian-meter violet">
              <u style={{ width: `${expPct}%` }} />
              <strong>{expPct.toFixed(0)}%</strong>
            </i>
          </p>
        </div>
        <div>
          <p>
            <span>門派</span>
            <b className="aojian-sect-badge">
              <i />
              {hud.sectName}
            </b>
          </p>
          <p>
            <span>境界</span>
            <b>{hud.realmName}</b>
          </p>
          <p className="aojian-meter-row">
            <span>真氣修煉</span>
            <i className="aojian-meter emerald">
              <u style={{ width: `${qiPct}%` }} />
              <strong>{Math.floor(hud.qi)}</strong>
            </i>
          </p>
        </div>
        <div>
          <p>
            <span>等級</span>
            <b>Lv.{hud.level}</b>
          </p>
          <p>
            <span>戰力</span>
            <b className="aojian-power">{hud.power}</b>
          </p>
          <p>
            <span>坐騎</span>
            <b>{hud.mountName}</b>
          </p>
        </div>
      </section>

      <div className="aojian-char-body">
        <div className="aojian-char-stage">
          <div className="aojian-eq-col">
            {LEFT_GEAR.map((slot) => (
              <EquipSlot key={slot} slot={slot} hud={hud} engine={engine} />
            ))}
            {LEFT_EXTRA.map((id) => (
              <ExtraSlot key={id} id={id} hud={hud} onOpen={onOpen} />
            ))}
          </div>

          <div className="aojian-hero-frame">
            <CloudFiligree />
            <div className="aojian-hero-well">
              <LiveHeroPreviewCanvas engine={engine} />
            </div>
            <p className="hero-appearance-caption">{APPEARANCE_TIER_NAMES[appearanceTier]}</p>
            <div className="aojian-relic-row">
              <span className="aojian-cloud-orn left" />
              <button type="button" className="aojian-relic-slot" onClick={onArtifact} title="神器">
                {hud.artifactId ? (
                  <img src={assetUrl(ARTIFACT_ART[hud.artifactId])} alt={ARTIFACTS[hud.artifactId].name} />
                ) : (
                  <em>神器</em>
                )}
                <small>神器</small>
              </button>
              <button type="button" className="aojian-relic-slot" onClick={onHidden} title="暗器">
                {hud.hiddenId && HIDDENS[hud.hiddenId] ? (
                  <img src={assetUrl(HIDDEN_ART[hud.hiddenId])} alt={HIDDENS[hud.hiddenId].name} />
                ) : (
                  <em>暗器</em>
                )}
                <small>暗器</small>
              </button>
              <span className="aojian-cloud-orn right" />
            </div>
          </div>

          <div className="aojian-eq-col">
            {RIGHT_GEAR.map((slot) => (
              <EquipSlot key={slot} slot={slot} hud={hud} engine={engine} />
            ))}
            {RIGHT_EXTRA.map((id) => (
              <ExtraSlot key={id} id={id} hud={hud} onOpen={onOpen} />
            ))}
          </div>
        </div>

        <aside className="aojian-attr-panel">
          <div className="aojian-attr-tabs">
            <button type="button" className={attrTab === 'combat' ? 'on' : ''} onClick={() => setAttrTab('combat')}>
              戰鬥屬性
            </button>
            <button type="button" className={attrTab === 'other' ? 'on' : ''} onClick={() => setAttrTab('other')}>
              其他屬性
            </button>
          </div>
          <div className="aojian-attr-list">
            {(attrTab === 'combat' ? combatRows : otherRows).map((row) => (
              <p key={row.label}>
                <span>{row.label}</span>
                <b className={'speed' in row && row.speed ? 'speed' : ''}>{row.value}</b>
              </p>
            ))}
          </div>
          <div className="aojian-martial-bar">
            <span>武功境界</span>
            <i>
              <u style={{ width: `${martialPct}%` }} />
              <strong>
                {martialNow}/{martialMax}
              </strong>
            </i>
          </div>
          <div className="aojian-attr-actions">
            <button type="button" className="btn jade" onClick={() => engine.autoEquip()}>
              一鍵裝備
            </button>
            <button type="button" className="btn gold" onClick={onEnhance}>
              前往強化
            </button>
            <button type="button" className="btn jade" onClick={() => onOpen('pet')}>
              靈寵
            </button>
            <button type="button" className="btn ghost" onClick={onBag}>
              打開背包
            </button>
            <button type="button" className="btn gold" onClick={onRank}>
              稱號
            </button>
            <button type="button" className="btn ghost" onClick={onRank}>
              排行
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
