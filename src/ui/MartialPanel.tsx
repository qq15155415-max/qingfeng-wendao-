import { useMemo, useState } from 'react'
import { assetUrl } from '../game/assets'
import { skillIconPath } from '../game/skillIcons'
import {
  MARTIAL_SKILLS,
  martialById,
  rankLabel,
  scaledSkill,
  shopCatalog,
  skillRank,
  upgradeCost,
  type MartialSkillDef,
} from '../game/skills'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot } from '../game/types'

type Tab = 'active' | 'passive' | 'shop'

const ACTIVE_TIERS: { id: string; label: string; ids: string[] }[] = [
  { id: 'starter', label: '入門', ids: ['basic-strike', 'sect-starter'] },
  { id: 'basic', label: '初級', ids: ['earth-slash', 'flame-palm', 'vajra-shield'] },
  { id: 'mid', label: '中級', ids: ['ice-art'] },
  { id: 'high', label: '上級', ids: ['sword-rain', 'thunder-array'] },
]

const PASSIVE_IDS = ['taiji-breath', 'dugu-intent', 'iron-shirt', 'gale-qi']

interface Props {
  hud: HudSnapshot
  engine: GameEngine
}

function skillName(def: MartialSkillDef, hud: HudSnapshot, rank: number): string {
  if (def.id === 'sect-starter') return scaledSkill(def, Math.max(1, rank), hud.sect).name
  return def.name
}

export function MartialPanel({ hud, engine }: Props) {
  const [tab, setTab] = useState<Tab>('active')
  const [picked, setPicked] = useState<string>('sect-starter')

  const selected = martialById(picked) ?? MARTIAL_SKILLS[0]!
  const rank = skillRank(engine.save, selected.id)
  const learned = rank > 0
  const scaled = learned || selected.starter ? scaledSkill(selected, Math.max(1, rank), hud.sect) : null
  const cost = learned ? upgradeCost(rank) : null
  const icon = skillIconPath(selected.id, hud.sect)
  const shop = useMemo(() => shopCatalog(), [])

  const renderNode = (id: string) => {
    const def = martialById(id)
    if (!def) return null
    const r = skillRank(engine.save, def.id)
    const open = r > 0
    return (
      <button
        key={id}
        type="button"
        className={`wuxue-node ${open ? 'learned' : 'locked'} ${picked === id ? 'on' : ''}`}
        onClick={() => setPicked(id)}
      >
        <img src={assetUrl(skillIconPath(def.id, hud.sect))} alt={skillName(def, hud, r)} />
        {!open ? <i className="wuxue-lock" aria-hidden="true" /> : null}
        <b>{skillName(def, hud, r)}</b>
        <small>{open ? rankLabel(r) : '未習'}</small>
      </button>
    )
  }

  return (
    <div className="wuxue-panel">
      <div className="row-btns">
        <button className={`btn ${tab === 'active' ? 'gold' : 'ghost'}`} onClick={() => setTab('active')}>
          主動絕學
        </button>
        <button className={`btn ${tab === 'passive' ? 'gold' : 'ghost'}`} onClick={() => setTab('passive')}>
          內功心法
        </button>
        <button className={`btn ${tab === 'shop' ? 'gold' : 'ghost'}`} onClick={() => setTab('shop')}>
          秘笈兌換
        </button>
      </div>
      <p className="muted">
        真氣 {Math.floor(hud.qi)} · 銀兩 {hud.gold} · 快捷欄 {hud.skillNames.map((n, i) => `${i + 1}.${n}`).join(' / ')}
      </p>

      {tab !== 'shop' ? (
        <div className="wuxue-layout">
          <div className="wuxue-canvas">
            {tab === 'active' ? (
              <div className="wuxue-tree">
                {ACTIVE_TIERS.map((tier, idx) => (
                  <div key={tier.id} className="wuxue-tier">
                    {idx > 0 ? <span className="wuxue-link" aria-hidden="true" /> : null}
                    <em>{tier.label}</em>
                    <div className="wuxue-nodes">{tier.ids.map(renderNode)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="wuxue-passive">
                <svg className="wuxue-meridian" viewBox="0 0 320 220" aria-hidden="true">
                  <path d="M160 28v164" />
                  <path d="M70 70h180" />
                  <path d="M70 150h180" />
                  <circle cx="160" cy="110" r="18" />
                </svg>
                <div className="wuxue-passive-nodes">{PASSIVE_IDS.map(renderNode)}</div>
              </div>
            )}
          </div>

          <aside className={`wuxue-detail ${learned ? 'learned' : 'locked'}`}>
            <img src={assetUrl(icon)} alt={skillName(selected, hud, rank)} />
            <h3>{skillName(selected, hud, rank)}</h3>
            <small>{learned ? rankLabel(rank) : '尚未研習'}</small>
            <p>{selected.desc}</p>
            {selected.kind === 'active' && scaled ? (
              <ul>
                <li>傷害倍率 {scaled.mul.toFixed(2)}</li>
                <li>冷卻 {scaled.cd.toFixed(1)} 息</li>
                <li>內力 {scaled.mp}</li>
                <li>範圍 {Math.round(scaled.radius)}</li>
              </ul>
            ) : (
              <ul>
                {selected.bonusHp ? <li>氣血 +{selected.bonusHp}</li> : null}
                {selected.bonusAtk ? <li>攻擊 +{selected.bonusAtk}</li> : null}
                {selected.bonusDef ? <li>防禦 +{selected.bonusDef}</li> : null}
                {selected.bonusCrit ? <li>暴擊 +{(selected.bonusCrit * 100).toFixed(1)}%</li> : null}
                {selected.bonusSpd ? <li>身法 +{selected.bonusSpd}</li> : null}
                {selected.bonusRegen ? <li>回血 +{selected.bonusRegen}</li> : null}
                {selected.bonusDr ? <li>減傷 {(selected.bonusDr * 100).toFixed(0)}%</li> : null}
                {selected.bonusCombo ? <li>連斬 +{selected.bonusCombo}</li> : null}
              </ul>
            )}
            <small className="muted">來源：{selected.source}</small>
            {learned && cost && rank < 10 ? (
              <small>
                修煉需真氣 {cost.qi}、銀兩 {cost.gold}
              </small>
            ) : null}
            <div className="row-btns">
              {learned && rank < 10 ? (
                <button className="btn gold" onClick={() => engine.upgradeSkill(selected.id)}>
                  修煉升級
                </button>
              ) : null}
              {learned && selected.kind === 'active'
                ? ([0, 1, 2, 3, 4] as const).map((slot) => (
                    <button key={slot} className="btn jade" onClick={() => engine.assignHotbar(slot, selected.id)}>
                      裝備至快捷欄 {slot + 1}
                    </button>
                  ))
                : null}
            </div>
          </aside>
        </div>
      ) : (
        <div className="wuxue-shop">
          {shop.map((def) => (
            <div key={def.id} className="wuxue-shop-card">
              <img src={assetUrl(skillIconPath(def.id, hud.sect))} alt={def.bookName} />
              <div>
                <strong>{def.bookName}</strong>
                <small>{def.desc}</small>
                <small className="muted">
                  {def.shopTier === 'basic' ? '初級' : def.shopTier === 'mid' ? '中級' : '上級'} · 銀兩 {def.shopPrice}
                </small>
              </div>
              <button className="btn gold" onClick={() => engine.buySkillBook(def.id)}>
                購買
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
