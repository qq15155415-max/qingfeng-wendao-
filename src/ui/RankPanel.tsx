import { useState } from 'react'
import { LEADERBOARD_TABS, buildLeaderboard, formatBoardValue } from '../game/leaderboard'
import { TITLE_ORDER, TITLES, titleUnlocked } from '../game/titles'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, LeaderboardTab, TitleId } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  initialTab?: 'board' | 'title'
}

export function RankPanel({ hud, engine, initialTab = 'board' }: Props) {
  const [mode, setMode] = useState<'board' | 'title'>(initialTab)
  const [tab, setTab] = useState<LeaderboardTab>('power')
  const board = buildLeaderboard(engine.save, tab, hud.power)

  return (
    <div className="rank-panel">
      <div className="row-btns">
        <button className={`btn ${mode === 'board' ? 'gold' : 'ghost'}`} onClick={() => setMode('board')}>
          江湖排行榜
        </button>
        <button className={`btn ${mode === 'title' ? 'gold' : 'ghost'}`} onClick={() => setMode('title')}>
          稱號
        </button>
      </div>

      {mode === 'board' && (
        <>
          <div className="rank-tabs">
            {LEADERBOARD_TABS.map((item) => (
              <button key={item.id} className={`rank-tab ${tab === item.id ? 'on' : ''}`} onClick={() => setTab(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <p className="rank-self">
            本座目前 <b>第 {board.playerRank} 名</b> · {formatBoardValue(tab, board.playerValue)} · 最佳名次 第 {hud.bestRank}{' '}
            名
          </p>
          <div className="rank-table">
            <header>
              <span>名次</span>
              <span>俠名</span>
              <span>稱號</span>
              <span>成績</span>
            </header>
            {board.rows.slice(0, 16).map((row) => (
              <div key={`${row.name}-${row.rank}`} className={`rank-row ${row.self ? 'self' : ''} ${row.rank <= 3 ? 'top' : ''}`}>
                <span>{row.rank}</span>
                <span>{row.name}</span>
                <span>{row.title}</span>
                <span>{formatBoardValue(tab, row.value)}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {mode === 'title' && (
        <div className="title-grid">
          {TITLE_ORDER.map((id: TitleId) => {
            const def = TITLES[id]
            const open = titleUnlocked(engine.save, id) || hud.unlockedTitles.includes(id)
            const equipped = hud.titleId === id
            return (
              <button
                key={id}
                className={`title-card style-${def.style} ${open ? 'open' : 'locked'} ${equipped ? 'on' : ''}`}
                disabled={!open}
                onClick={() => engine.equipTitle(id)}
              >
                <i className="title-wings" />
                <b>{def.name}</b>
                <small>{open ? def.desc : '尚未解鎖'}</small>
                <em>
                  攻{def.atk} 防{def.def} 血{def.hp}
                  {def.crit ? ` 會+${(def.crit * 100).toFixed(1)}%` : ''}
                </em>
                <span>{equipped ? '已佩戴' : open ? '點擊佩戴' : '未得'}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
