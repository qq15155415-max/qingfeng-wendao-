import { useEffect, useState } from 'react'
import { assetUrl } from '../game/assets'
import type { HudSnapshot } from '../game/types'

interface Props {
  hud: HudSnapshot
}

export function OrnateVitals({ hud }: Props) {
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100))
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100))
  const expPct = Math.max(0, Math.min(100, (hud.exp / Math.max(1, hud.expNeed)) * 100))
  const [trailPct, setTrailPct] = useState(hpPct)

  useEffect(() => {
    const delay = hpPct >= trailPct ? 0 : 220
    const id = window.setTimeout(() => setTrailPct(hpPct), delay)
    return () => window.clearTimeout(id)
  }, [hpPct, trailPct])

  const shownTrail = Math.max(trailPct, hpPct)

  return (
    <div className={`ornate-vitals gear-${hud.equipment.armor?.rarity ?? 'white'}`}>
      <svg className="ornate-vitals-svg" viewBox="0 0 360 132" aria-hidden="true">
        <defs>
          <linearGradient id="qf-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe7a8" />
            <stop offset="42%" stopColor="#d4a24a" />
            <stop offset="100%" stopColor="#7a4e16" />
          </linearGradient>
          <linearGradient id="qf-lacquer" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3a2414" />
            <stop offset="100%" stopColor="#140c08" />
          </linearGradient>
          <radialGradient id="qf-medal" cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#f3d48a" />
            <stop offset="55%" stopColor="#b07a2a" />
            <stop offset="100%" stopColor="#5a3410" />
          </radialGradient>
        </defs>
        <path
          d="M78 18 C92 8, 118 6, 132 16 L338 16 C350 16, 356 24, 356 34 L356 108 C356 120, 348 126, 336 126 L132 126 C116 134, 90 132, 78 120 Z"
          fill="url(#qf-lacquer)"
          stroke="url(#qf-gold)"
          strokeWidth="3.2"
        />
        <path
          d="M136 22 H332 M136 120 H332"
          fill="none"
          stroke="rgba(255, 220, 150, 0.28)"
          strokeWidth="1.2"
        />
        <path
          d="M18 28 C8 18, 10 8, 24 8 C18 20, 28 26, 40 22 C28 34, 22 48, 28 62 C14 54, 8 40, 18 28 Z"
          fill="url(#qf-gold)"
        />
        <path
          d="M18 104 C8 114, 10 124, 24 124 C18 112, 28 106, 40 110 C28 98, 22 84, 28 70 C14 78, 8 92, 18 104 Z"
          fill="url(#qf-gold)"
        />
        <circle cx="66" cy="66" r="52" fill="url(#qf-medal)" stroke="#f0d48a" strokeWidth="2.4" />
        <circle cx="66" cy="66" r="44" fill="#120c08" stroke="#6a4314" strokeWidth="3" />
        <circle cx="66" cy="66" r="40.5" fill="none" stroke="rgba(255, 230, 170, 0.35)" strokeWidth="1.2" />
        <path d="M118 30 C128 24, 142 26, 148 34" fill="none" stroke="url(#qf-gold)" strokeWidth="2.4" />
        <path d="M118 102 C128 108, 142 106, 148 98" fill="none" stroke="url(#qf-gold)" strokeWidth="2.4" />
        <rect x="328" y="34" width="16" height="16" rx="3" fill="url(#qf-gold)" />
        <rect x="328" y="62" width="16" height="16" rx="3" fill="url(#qf-gold)" />
        <rect x="328" y="90" width="16" height="12" rx="3" fill="url(#qf-gold)" />
      </svg>

      <div className="ornate-portrait">
        <img src={assetUrl(`portraits/portrait_${hud.sect}.webp`)} alt={hud.sectName} />
        <b className="ornate-lv">{hud.level}</b>
      </div>

      <div className="ornate-meta">
        <div className="ornate-name-row">
          <strong>{hud.name}</strong>
          <span>戰力 {hud.power}</span>
        </div>

        <div className="vital-bar hp" title={`氣血 ${Math.ceil(hud.hp)} / ${hud.maxHp}`}>
          <i className="vital-trail" style={{ width: `${shownTrail}%` }} />
          <i className="vital-fill" style={{ width: `${hpPct}%` }} />
          <em>
            {Math.ceil(hud.hp)} / {hud.maxHp}
          </em>
          <b className="vital-cap" />
        </div>

        <div className="vital-bar mp" title={`內力 ${Math.ceil(hud.mp)} / ${hud.maxMp}`}>
          <i className="vital-fill" style={{ width: `${mpPct}%` }} />
          <em>
            {Math.ceil(hud.mp)} / {hud.maxMp}
          </em>
          <b className="vital-cap" />
        </div>

        <div className="vital-bar exp" title={`經驗 ${Math.round(expPct)}%`}>
          <i className="vital-fill" style={{ width: `${expPct}%` }} />
          <em>EXP {Math.round(expPct)}%</em>
        </div>
      </div>
    </div>
  )
}
