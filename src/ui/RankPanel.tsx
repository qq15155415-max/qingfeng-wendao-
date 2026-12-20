import { useState } from 'react'
import { LEADERBOARD_TABS, buildLeaderboard, formatBoardValue, type RankRow } from '../game/leaderboard'
import { TITLE_ORDER, TITLES, titleUnlocked } from '../game/titles'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot, LeaderboardTab, TitleId } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
  initialTab?: 'board' | 'title'
}

function crestClass(rank: number): string {
  if (rank === 1) return 'gold'
  if (rank === 2) return 'silver'
  if (rank === 3) return 'bronze'
  return ''
}

export function RankPanel({ hud, engine, onClose, initialTab = 'board' }: Props) {
  const [mode, setMode] = useState<'board' | 'title'>(initialTab)
  const [tab, setTab] = useState<LeaderboardTab>('power')
  const [inspect, setInspect] = useState<RankRow | null>(null)
  const board = buildLeaderboard(engine.save, tab, hud.power)
  const tabDef = LEADERBOARD_TABS.find((t) => t.id === tab) ?? LEADERBOARD_TABS[0]!

  return (
    <div className="aojian-rank">
      <header className="aojian-char-title">
        <h2>排行榜</h2>
        <button type="button" className="aojian-char-close" onClick={onClose} aria-label="關閉">
          ×
        </button>
      </header>

      <nav className="aojian-char-tabs" aria-label="排行分頁">
        <button type="button" className={mode === 'board' ? 'on' : ''} onClick={() => setMode('board')}>
          排行
        </button>
        <button type="button" className={mode === 'title' ? 'on' : ''} onClick={() => setMode('title')}>
          稱號
        </button>
      </nav>

      {mode === 'board' && (
        <>
          <div className="aojian-rank-tabs">
            {LEADERBOARD_TABS.map((item) => (
              <button key={item.id} type="button" className={tab === item.id ? 'on' : ''} onClick={() => setTab(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <p className="aojian-rank-award">
            榜首稱號 <b>【{tabDef.firstTitle}】</b> · 前三稱號 <b>【{tabDef.topTitle}】</b>
            {board.playerRank <= 3 ? ` · 本座現居第 ${board.playerRank} 名，已可佩此殊榮` : ''}
          </p>
          <div className="aojian-rank-table">
            <header>
              <span>名次</span>
              <span>角色名稱</span>
              <span>門派</span>
              <span>幫派</span>
              <span>{tabDef.metric}</span>
              <span>操作</span>
            </header>
            {board.rows.slice(0, 16).map((row) => (
              <div key={`${row.name}-${row.rank}`} className={`aojian-rank-row ${row.self ? 'self' : ''} ${row.rank <= 3 ? 'top' : ''}`}>
                <span className={`aojian-rank-crest ${crestClass(row.rank)}`}>{row.rank}</span>
                <span className="aojian-rank-name">
                  <i className="aojian-sect-badge">
                    <i />
                    {row.sect.slice(0, 1)}
                  </i>
                  <b>{row.name}</b>
                  {row.overhead ? <em>【{row.overhead}】</em> : <em>{row.title}</em>}
                </span>
                <span>{row.sect}</span>
                <span>{row.guild}</span>
                <span>{formatBoardValue(tab, row.value)}</span>
                <span>
                  <button type="button" className="aojian-rank-inspect" onClick={() => setInspect(row)}>
                    檢視
                  </button>
                </span>
              </div>
            ))}
          </div>
          <footer className="aojian-rank-self">
            <span>
              我的排名 <b>第 {board.playerRank} 名</b>
            </span>
            <span>
              {tabDef.metric} <b>{formatBoardValue(tab, board.playerValue)}</b>
            </span>
            <span>
              {board.playerRank <= 1 ? '已居榜首' : `距上一名差 ${formatBoardValue(tab, board.nextGap)}`}
            </span>
          </footer>
        </>
      )}

      {mode === 'title' && (
        <div className="title-grid aojian-title-grid">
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

      {inspect && (
        <div className="aojian-inspect-mask" onClick={() => setInspect(null)}>
          <div className="aojian-inspect" onClick={(e) => e.stopPropagation()}>
            <header>
              <h3>俠客檢視</h3>
              <button type="button" className="aojian-char-close" onClick={() => setInspect(null)} aria-label="關閉檢視">
                ×
              </button>
            </header>
            <p>
              <span>角色</span>
              <b>
                {inspect.name}
                {inspect.overhead ? ` 【${inspect.overhead}】` : ''}
              </b>
            </p>
            <p>
              <span>門派</span>
              <b>{inspect.sect}</b>
            </p>
            <p>
              <span>幫派</span>
              <b>{inspect.guild}</b>
            </p>
            <p>
              <span>稱號</span>
              <b>{inspect.title}</b>
            </p>
            <p>
              <span>境界</span>
              <b>
                {inspect.realm} · Lv.{inspect.level}
              </b>
            </p>
            <p>
              <span>坐騎</span>
              <b>
                {inspect.mount > 0 ? `${inspect.mount}階 · ${inspect.mountName}` : '步行'}
              </b>
            </p>
            <p>
              <span>經脈</span>
              <b>{inspect.meridian} 重</b>
            </p>
            <p>
              <span>裝備</span>
              <b>評分 {inspect.gear}</b>
            </p>
            <p>
              <span>戰力</span>
              <b className="aojian-power">{inspect.power}</b>
            </p>
            <p>
              <span>連斬</span>
              <b>{inspect.combo}</b>
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
