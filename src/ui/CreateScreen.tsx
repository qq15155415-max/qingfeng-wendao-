import { useState } from 'react'
import { assetUrl } from '../game/assets'
import { SECT_ORDER, SECTS } from '../game/data'
import type { SectId } from '../game/types'

interface Props {
  hasSave: boolean
  onContinue: () => void
  onStart: (name: string, sect: SectId) => void
}

export function CreateScreen({ hasSave, onContinue, onStart }: Props) {
  const [name, setName] = useState('青衫客')
  const [sect, setSect] = useState<SectId>('qinglian')
  const def = SECTS[sect]

  return (
    <div
      className="create-screen"
      style={{ backgroundImage: `url(${assetUrl('ui/title_bg.webp')})` }}
    >
      <div className="title-veil" />
      <div className="create-card ornate">
        <div className="create-scroll">
          <p className="eyebrow">原創武俠 · 2.5D 江湖</p>
          <h1 className="gold-title">青鋒問道</h1>
          <p className="lead">點地而行，拜師問道。選擇門派，踏入青雲村與四方山河。</p>
          {hasSave && (
            <button className="btn gold wide" onClick={onContinue}>
              繼續江湖
            </button>
          )}
          <label className="field">
            俠客名號
            <input
              value={name}
              maxLength={8}
              onChange={(e) => setName(e.target.value)}
              placeholder="請輸入名號"
            />
          </label>
          <div className="sect-grid">
            {SECT_ORDER.map((id) => {
              const s = SECTS[id]
              return (
                <button
                  key={id}
                  className={`sect-card ${sect === id ? 'on' : ''}`}
                  style={{ ['--sect' as string]: s.color }}
                  onClick={() => setSect(id)}
                >
                  <img className="sect-portrait" src={assetUrl(`portraits/portrait_${id}.webp`)} alt={s.name} />
                  <img className="sect-hero" src={assetUrl(`heroes/hero_${id}.webp`)} alt="" />
                  <strong>{s.name}</strong>
                  <em>{s.title}</em>
                  <small>{s.weapon}</small>
                </button>
              )
            })}
          </div>
          <p className="sect-desc">{def.desc}</p>
          <ul className="skill-preview">
            <li>
              <b>基礎拳腳</b>
              <span>入門近身連擊，開局即可施展。</span>
            </li>
            <li>
              <b>{def.skills[0].name}</b>
              <span>{def.skills[0].desc} 其餘絕學需研習武學秘笈。</span>
            </li>
          </ul>
        </div>
        <button className="btn enter wide" onClick={() => onStart(name, sect)}>
          {hasSave ? '重入輪迴 · 開創新局' : '踏入江湖'}
        </button>
      </div>
    </div>
  )
}
