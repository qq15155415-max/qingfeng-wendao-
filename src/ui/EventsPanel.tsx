import { useMemo, useState } from 'react'
import {
  DUNGEON_EVENTS,
  ONLINE_MILESTONES,
  SIGNIN_REWARDS,
  TODAY_EVENTS,
  dailyCount,
  eventUnlocked,
  type EventRow,
  type EventTab,
} from '../game/events'
import type { GameEngine } from '../game/engine'
import type { HudSnapshot } from '../game/types'

interface Props {
  hud: HudSnapshot
  engine: GameEngine
  onClose: () => void
}

export function EventsPanel({ hud, engine, onClose }: Props) {
  const [tab, setTab] = useState<EventTab>('today')
  const [onlyMine, setOnlyMine] = useState(true)
  const rows = tab === 'dungeon' ? DUNGEON_EVENTS : TODAY_EVENTS
  const visible = useMemo(() => {
    return rows.filter((row) => {
      if (!onlyMine) return true
      return eventUnlocked(engine.save, row).ok || row.level === '不限' || hud.level >= (row.level as number)
    })
  }, [rows, onlyMine, hud.level, engine.save])
  const [sel, setSel] = useState(visible[0]?.id ?? TODAY_EVENTS[0]!.id)
  const current = [...TODAY_EVENTS, ...DUNGEON_EVENTS].find((r) => r.id === sel) ?? visible[0] ?? TODAY_EVENTS[0]!
  const gate = eventUnlocked(engine.save, current)

  const timesText = (row: EventRow) => {
    if (row.times === '不限') return '不限'
    const n = dailyCount(engine.save, row.id)
    return `${n}/${row.times}${row.tab === 'today' && row.id === 'daily-hunt' ? '' : '次'}`
  }

  return (
    <div className="aojian-events">
      <header className="aojian-char-title">
        <h2>日常活動與副本</h2>
        <button className="aojian-char-close" onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="events-tabs">
        <button
          className={tab === 'today' ? 'on' : ''}
          onClick={() => {
            setTab('today')
            setSel(TODAY_EVENTS[0]!.id)
          }}
        >
          今日活動
        </button>
        <button
          className={tab === 'dungeon' ? 'on' : ''}
          onClick={() => {
            setTab('dungeon')
            setSel(DUNGEON_EVENTS[0]!.id)
          }}
        >
          副本快捷
        </button>
        <button className={tab === 'welfare' ? 'on' : ''} onClick={() => setTab('welfare')}>
          簽到福利
        </button>
      </div>
      {tab !== 'welfare' ? (
        <div className="events-table-wrap">
          <table className="events-table">
            <thead>
              <tr>
                {tab === 'today' ? (
                  <>
                    <th>活動時間</th>
                    <th>活動名字</th>
                    <th>等級</th>
                    <th>發布人</th>
                    <th>次數</th>
                    <th>獎勵信息</th>
                  </>
                ) : (
                  <>
                    <th>副本名稱</th>
                    <th>等級</th>
                    <th>組隊</th>
                    <th>發布人</th>
                    <th>次數</th>
                    <th>獎勵信息</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => {
                const open = eventUnlocked(engine.save, row)
                const done = row.times !== '不限' && dailyCount(engine.save, row.id) >= row.times
                return (
                  <tr key={row.id} className={`${sel === row.id ? 'on' : ''} ${open.ok ? '' : 'dim'}`} onClick={() => setSel(row.id)}>
                    {tab === 'today' ? <td className="gold">{row.time}</td> : <td className="gold">{row.name}</td>}
                    {tab === 'today' ? <td className="gold">{row.name}</td> : <td>{row.level}</td>}
                    {tab === 'today' ? <td>{row.level === '不限' ? '不限' : `${row.level}級`}</td> : <td className="party">{row.party}</td>}
                    <td>
                      <button
                        className="npc-link"
                        onClick={(e) => {
                          e.stopPropagation()
                          engine.travelToNpc(row.npcRole)
                          onClose()
                        }}
                      >
                        {row.npc}
                      </button>
                    </td>
                    <td className={done ? 'done' : 'todo'}>{timesText(row)}</td>
                    <td className="gold">{row.reward}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="events-welfare">
          <table className="events-table">
            <thead>
              <tr>
                <th>項目</th>
                <th>進度</th>
                <th>獎勵</th>
                <th>領取</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="gold">每日簽到</td>
                <td>第 {Math.min(7, (hud.signInDay % 7) + (hud.signInClaimed ? 0 : 1))} 天</td>
                <td className="gold">{SIGNIN_REWARDS[(hud.signInClaimed ? Math.max(0, hud.signInDay - 1) : hud.signInDay % 7)]?.text}</td>
                <td>
                  <button className="events-claim" disabled={hud.signInClaimed} onClick={() => engine.claimSignIn()}>
                    {hud.signInClaimed ? '已領' : '領取'}
                  </button>
                </td>
              </tr>
              {ONLINE_MILESTONES.map((m) => {
                const ready = hud.onlineSecondsToday >= m.sec
                const claimed = hud.onlineClaimed.includes(m.sec)
                return (
                  <tr key={m.sec}>
                    <td className="gold">在線獎勵</td>
                    <td>
                      {Math.floor(hud.onlineSecondsToday / 60)} / {m.label}
                    </td>
                    <td className="gold">銅幣與材料</td>
                    <td>
                      <button className="events-claim" disabled={!ready || claimed} onClick={() => engine.claimOnline(m.sec)}>
                        {claimed ? '已領' : '領取'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="events-desc">
        <p>{current.desc}</p>
        <button
          className="events-go"
          disabled={!gate.ok}
          onClick={() => {
            engine.runEvent(current.action)
            onClose()
          }}
        >
          {gate.ok ? '立即前往' : gate.reason}
        </button>
      </div>
      <label className="events-filter">
        <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} />
        只顯示我可以參加的活動
      </label>
    </div>
  )
}
