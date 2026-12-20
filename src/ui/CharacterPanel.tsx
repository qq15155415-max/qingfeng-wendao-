import { assetUrl } from '../game/assets'
import { SLOT_NAMES } from '../game/data'
import { ARTIFACT_ART, ARTIFACTS, HIDDEN_ART, HIDDENS } from '../game/relics'
import { TITLES } from '../game/titles'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, SlotId } from '../game/types'
import { GearIcon } from './GearIcon'

const LEFT: { slot: SlotId; label: string }[] = [
  { slot: 'weapon', label: '武器' },
  { slot: 'armor', label: '護甲' },
  { slot: 'boots', label: '戰靴' },
]
const RIGHT: { slot: SlotId; label: string }[] = [
  { slot: 'jade', label: '飾品' },
  { slot: 'helm', label: '頭盔' },
  { slot: 'bracer', label: '護腕' },
]

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onEnhance: () => void
  onBag: () => void
  onRank: () => void
  onArtifact: () => void
  onHidden: () => void
}

export function CharacterPanel({ hud, engine, onEnhance, onBag, onRank, onArtifact, onHidden }: Props) {
  const title = TITLES[hud.titleId]
  return (
    <div className="char-panel showcase">
      <div className="char-col">
        {LEFT.map((item) => (
          <button key={item.slot} className="char-slot sculpted" onClick={() => engine.unequip(item.slot)}>
            <small>{item.label}</small>
            <GearIcon item={hud.equipment[item.slot]} size={72} emptyLabel="空" />
            <em>{hud.equipment[item.slot]?.name ?? '未裝備'}</em>
          </button>
        ))}
      </div>
      <div className="char-stage">
        <button className={`title-plaque style-${title.style}`} onClick={onRank} title="更換稱號">
          <i />
          <b>{title.plaque}</b>
          <i />
        </button>
        <div className="char-showcase">
          <img src={assetUrl('ui/hero_showcase.webp')} alt="青鋒俠客全身像" />
          <span className="showcase-aura" />
          <span className="showcase-sheen" />
        </div>
        <div className="char-power">
          <b>戰力 {hud.power}</b>
          <span>
            {hud.name} · Lv.{hud.level} · {hud.realmName}
          </span>
        </div>
        <div className="char-stats">
          <p>
            <span>氣血</span>
            <b>
              {Math.ceil(hud.hp)}/{hud.maxHp}
            </b>
          </p>
          <p>
            <span>內力</span>
            <b>
              {Math.ceil(hud.mp)}/{hud.maxMp}
            </b>
          </p>
          <p>
            <span>攻擊</span>
            <b>{hud.atk}</b>
          </p>
          <p>
            <span>防禦</span>
            <b>{hud.def}</b>
          </p>
          <p>
            <span>暴擊</span>
            <b>{(hud.crit * 100).toFixed(1)}%</b>
          </p>
          <p>
            <span>閃避</span>
            <b>{(hud.dodge * 100).toFixed(1)}%</b>
          </p>
        </div>
        <div className="char-relics">
          <span>
            {hud.artifactId ? <img src={assetUrl(ARTIFACT_ART[hud.artifactId])} alt="" /> : null}
            神器 · {hud.artifactName}
          </span>
          <span>
            {hud.hiddenId ? <img src={assetUrl(HIDDEN_ART[hud.hiddenId])} alt="" /> : null}
            暗器 · {hud.hiddenName}
          </span>
        </div>
        <div className="char-relic-slots">
          <button className="char-slot sculpted relic" onClick={onArtifact}>
            <small>神器</small>
            {hud.artifactId ? (
              <img src={assetUrl(ARTIFACT_ART[hud.artifactId])} alt={ARTIFACTS[hud.artifactId].name} />
            ) : (
              <em>未覺醒</em>
            )}
          </button>
          <button className="char-slot sculpted relic" onClick={onHidden}>
            <small>暗器</small>
            {hud.hiddenId ? (
              <img src={assetUrl(HIDDEN_ART[hud.hiddenId])} alt={HIDDENS[hud.hiddenId].name} />
            ) : (
              <em>未鍛造</em>
            )}
          </button>
        </div>
        <div className="row-btns">
          <button className="btn jade" onClick={() => engine.autoEquip()}>
            一鍵裝備
          </button>
          <button className="btn gold" onClick={onEnhance}>
            前往強化
          </button>
          <button className="btn ghost" onClick={onBag}>
            打開背包
          </button>
          <button className="btn gold" onClick={onRank}>
            稱號 / 排行
          </button>
        </div>
      </div>
      <div className="char-col">
        {RIGHT.map((item) => (
          <button key={item.slot} className="char-slot sculpted" onClick={() => engine.unequip(item.slot)}>
            <small>{item.label === '飾品' ? '飾品' : SLOT_NAMES[item.slot]}</small>
            <GearIcon item={hud.equipment[item.slot]} size={72} emptyLabel="空" />
            <em>{hud.equipment[item.slot]?.name ?? '未裝備'}</em>
          </button>
        ))}
      </div>
    </div>
  )
}
