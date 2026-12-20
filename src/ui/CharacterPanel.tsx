import { SLOT_NAMES } from '../game/data'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, SlotId } from '../game/types'
import { GearIcon } from './GearIcon'
import { GearPreview } from './GearPreview'

const LEFT: SlotId[] = ['weapon', 'armor', 'helm']
const RIGHT: SlotId[] = ['boots', 'jade', 'bracer']

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onEnhance: () => void
  onBag: () => void
}

export function CharacterPanel({ hud, engine, onEnhance, onBag }: Props) {
  return (
    <div className="char-panel">
      <div className="char-col">
        {LEFT.map((slot) => (
          <button key={slot} className="char-slot" onClick={() => engine.unequip(slot)}>
            <small>{SLOT_NAMES[slot]}</small>
            <GearIcon item={hud.equipment[slot]} size={64} emptyLabel="空" />
            <em>{hud.equipment[slot]?.name ?? '未裝備'}</em>
          </button>
        ))}
      </div>
      <div className="char-stage">
        <div className="char-pedestal">
          <GearPreview engine={engine} ornate />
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
          <p>
            <span>身法</span>
            <b>{Math.round(hud.spd)}</b>
          </p>
        </div>
        <div className="char-relics">
          <span>神器 · {hud.artifactName}</span>
          <span>暗器 · {hud.hiddenName}</span>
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
        </div>
      </div>
      <div className="char-col">
        {RIGHT.map((slot) => (
          <button key={slot} className="char-slot" onClick={() => engine.unequip(slot)}>
            <small>{slot === 'jade' ? '飾品' : SLOT_NAMES[slot]}</small>
            <GearIcon item={hud.equipment[slot]} size={64} emptyLabel="空" />
            <em>{hud.equipment[slot]?.name ?? '未裝備'}</em>
          </button>
        ))}
      </div>
    </div>
  )
}
