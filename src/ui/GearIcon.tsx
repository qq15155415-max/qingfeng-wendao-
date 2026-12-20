import { assetUrl } from '../game/assets'
import { RARITY_NAMES } from '../game/data'
import { itemPower } from '../game/formulas'
import { gearIconPath, rarityFrameClass } from '../game/gearIcons'
import { isSkillBook } from '../game/skills'
import { skillIconPath } from '../game/skillIcons'
import type { Item } from '../game/types'

interface Props {
  item?: Item | null
  size?: number
  showEnhance?: boolean
  emptyLabel?: string
}

export function GearIcon({ item, size = 52, showEnhance = true, emptyLabel = '' }: Props) {
  if (!item) {
    return (
      <span className="gear-icon empty" style={{ width: size, height: size }}>
        {emptyLabel}
      </span>
    )
  }
  if (isSkillBook(item)) {
    return (
      <span className="gear-icon rarity-frame rarity-blue" style={{ width: size, height: size }}>
        <img src={assetUrl(item.skillId ? (item.skillId === 'sect-starter' ? 'skills/skill_sect-starter.webp' : skillIconPath(item.skillId, 'qinglian')) : 'v3/icons/icon_10_martial_scroll_book.webp')} alt={item.name} />
        <i className="gear-sheen" />
      </span>
    )
  }
  return (
    <span className={`gear-icon ${rarityFrameClass(item.rarity)}`} style={{ width: size, height: size }} title={`${item.name} +${item.enhance}`}>
      <img src={assetUrl(gearIconPath(item))} alt={item.name} />
      <i className="gear-sheen" />
      {showEnhance && item.enhance > 0 && <b className="gear-plus">+{item.enhance}</b>}
    </span>
  )
}

export function GearTooltip({ item, compare }: { item: Item; compare?: Item | null }) {
  if (isSkillBook(item)) {
    return (
      <div className="gear-tip ornate">
        <strong>【秘笈】{item.name}</strong>
      </div>
    )
  }
  const rows: { label: string; value: number; other: number; pct?: boolean }[] = [
    { label: '攻擊', value: item.atk, other: compare?.atk ?? 0 },
    { label: '防禦', value: item.def, other: compare?.def ?? 0 },
    { label: '氣血', value: item.hp, other: compare?.hp ?? 0 },
    { label: '暴擊', value: item.crit, other: compare?.crit ?? 0, pct: true },
    { label: '戰力', value: itemPower(item), other: compare ? itemPower(compare) : 0 },
  ]
  return (
    <div className="gear-tip ornate">
      <header>
        <GearIcon item={item} size={48} />
        <div>
          <strong style={{ color: undefined }}>{item.name}</strong>
          <small>
            {RARITY_NAMES[item.rarity]} · Lv.{item.level} · +{item.enhance}
          </small>
        </div>
      </header>
      {rows.map((row) => {
        const d = row.value - row.other
        return (
          <p key={row.label}>
            <span>{row.label}</span>
            <b>{row.pct ? `${(row.value * 100).toFixed(1)}%` : Math.round(row.value)}</b>
            {compare && d !== 0 && (
              <em className={d > 0 ? 'up' : 'down'}>
                {d > 0 ? '▲' : '▼'}
                {row.pct ? `${(Math.abs(d) * 100).toFixed(1)}%` : Math.abs(Math.round(d))}
              </em>
            )}
          </p>
        )
      })}
    </div>
  )
}
