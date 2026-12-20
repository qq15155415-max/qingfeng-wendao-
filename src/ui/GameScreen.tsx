import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { assetUrl } from '../game/assets'
import { GameEngine } from '../game/engine'
import type { HudSnapshot, PanelId, PersistState } from '../game/types'
import { Panels } from './Panels'

interface Props {
  save: PersistState
  onReset: () => void
}

export function GameScreen({ save, onReset }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<GameEngine | null>(null)
  const stickRef = useRef<HTMLDivElement>(null)
  const stickActive = useRef(false)
  const [hud, setHud] = useState<HudSnapshot | null>(null)
  const [engine, setEngine] = useState<GameEngine | null>(null)
  const [panel, setPanel] = useState<PanelId>('none')
  const [stick, setStick] = useState({ x: 0, y: 0 })
  const [questOpen, setQuestOpen] = useState(() => window.innerWidth > 820)
  const [logOpen, setLogOpen] = useState(() => window.innerWidth > 820)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const engine = new GameEngine(canvas, save)
    engineRef.current = engine
    setEngine(engine)
    engine.onHud = setHud
    engine.resize()
    engine.start()

    const onResize = () => engine.resize()
    const onKeyDown = (e: KeyboardEvent) => {
      engine.audio.unlock()
      engine.keys.add(e.code)
      if (e.repeat) return
      if (e.code === 'Space') {
        e.preventDefault()
        engine.pressQinggong()
      }
      if (e.code === 'KeyJ') engine.pressAttack()
      if (e.code === 'KeyK') setPanel('martial')
      if (e.code === 'Digit1') engine.pressSkill(0)
      if (e.code === 'Digit2') engine.pressSkill(1)
      if (e.code === 'Digit3') engine.pressSkill(2)
      if (e.code === 'Digit4') engine.pressSkill(3)
      if (e.code === 'KeyQ') engine.pressPotion()
      if (e.code === 'KeyR') engine.pressMpPotion()
      if (e.code === 'KeyZ') engine.toggleAuto()
      if (e.code === 'KeyT') engine.toggleAutoQuest()
      if (e.code === 'KeyX') engine.toggleMeditate()
      if (e.code === 'KeyF') engine.pressLoot()
      if (e.code === 'Tab') {
        e.preventDefault()
        engine.cycleTarget()
      }
      if (e.code === 'KeyE' || e.code === 'KeyM') engine.toggleMount()
      if (e.code === 'Escape') {
        engine.closeDialogue()
        setPanel('none')
      }
    }
    const onKeyUp = (e: KeyboardEvent) => engine.keys.delete(e.code)
    const unlock = () => engine.audio.unlock()

    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('pointerdown', unlock)
    return () => {
      engine.stop()
      engineRef.current = null
      setEngine(null)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('pointerdown', unlock)
    }
  }, [save])

  const canvasWorld = (e: PointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current
    const canvas = canvasRef.current
    if (!eng || !canvas) return null
    const rect = canvas.getBoundingClientRect()
    return eng.screenToWorld(e.clientX - rect.left, e.clientY - rect.top)
  }

  const onCanvasPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const world = canvasWorld(e)
    if (!world) return
    engineRef.current?.clickWorld(world.x, world.y)
  }

  const onCanvasMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const world = canvasWorld(e)
    if (!world) return
    engineRef.current?.hoverWorld(world.x, world.y)
  }

  const updateStick = (clientX: number, clientY: number) => {
    const el = stickRef.current
    const eng = engineRef.current
    if (!el || !eng) return
    const rect = el.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const max = rect.width * 0.38
    const len = Math.hypot(dx, dy) || 1
    if (len > max) {
      dx = (dx / len) * max
      dy = (dy / len) * max
    }
    setStick({ x: dx, y: dy })
    eng.setMove(dx / max, dy / max)
  }

  const endStick = () => {
    stickActive.current = false
    setStick({ x: 0, y: 0 })
    engineRef.current?.setMove(0, 0)
  }

  const hpPct = hud ? (hud.hp / hud.maxHp) * 100 : 0
  const mpPct = hud ? (hud.mp / hud.maxMp) * 100 : 0
  const expPct = hud ? (hud.exp / hud.expNeed) * 100 : 0
  const comboPct = hud && hud.combo > 0 ? (hud.comboTimer / hud.comboMax) * 100 : 0
  const stamPct = hud ? (hud.stamina / hud.maxStamina) * 100 : 0
  const targetPct = hud?.target ? (hud.target.hp / hud.target.maxHp) * 100 : 0
  const activeQuest = hud?.quests.find((q) => !q.claimed) ?? hud?.quests[0]
  const dialogue = hud?.dialogue

  return (
    <div className="game-root">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onPointerDown={onCanvasPointer}
        onPointerMove={onCanvasMove}
        onContextMenu={(e) => e.preventDefault()}
      />

      {hud && (
        <>
          <div className="hud-portrait ornate">
            <div className="portrait-frame">
              <img src={assetUrl(`portraits/portrait_${hud.sect}.webp`)} alt={hud.sectName} />
              <b className="lv-badge">{hud.level}</b>
            </div>
            <div className="portrait-meta">
              <strong>{hud.name}</strong>
              <small>
                {hud.sectName} · {hud.realmName} · {hud.zoneName}
              </small>
              <em className="title-badge">{hud.titleBadge}</em>
              <div className="bar hp glossy">
                <i style={{ width: `${hpPct}%` }} />
                <span>
                  氣血 {Math.ceil(hud.hp)}/{hud.maxHp}
                </span>
              </div>
              <div className="bar mp glossy">
                <i style={{ width: `${mpPct}%` }} />
                <span>
                  內力 {Math.ceil(hud.mp)}/{hud.maxMp}
                </span>
              </div>
              <div className="status-row">
                <span className="power-badge">戰力 {hud.power}</span>
                <span>{hud.mounted ? hud.mountName : '步行'}</span>
                <span>真氣 {Math.floor(hud.qi)}</span>
              </div>
            </div>
          </div>

          <div className="auto-quest-dock">
            <button
              className={`auto-quest-btn ornate ${hud.autoQuest ? 'on' : ''}`}
              onClick={() => engineRef.current?.toggleAutoQuest()}
            >
              {hud.autoQuest ? '自動任務中' : '自動任務'}
              <small>T</small>
            </button>
            {hud.autoQuest && hud.autoQuestStatus && <div className="auto-quest-banner ornate">{hud.autoQuestStatus}</div>}
            {hud.escort && (
              <button className="quest-chip ornate escort-chip" onClick={() => engineRef.current?.startAutoEscort()}>
                <strong>{hud.escort.qualityName}</strong>
                <span>
                  護鏢 {hud.escort.wave}/{hud.escort.maxWave} · {hud.escort.destName}
                </span>
              </button>
            )}
            {activeQuest && !hud.dungeon && (
              <button
                className={`quest-chip ornate ${activeQuest.done ? 'done' : ''}`}
                onClick={() => engineRef.current?.startAutoQuest()}
              >
                <strong>{activeQuest.title}</strong>
                <span>
                  {Math.min(activeQuest.progress, activeQuest.need)}/{activeQuest.need}
                </span>
              </button>
            )}
          </div>

          {hud.target && (
            <div className="target-frame ornate">
              <b>
                {hud.target.boss ? '【魔頭】' : hud.target.elite ? '【精英】' : ''}
                {hud.target.name}
              </b>
              <small>Lv.{hud.target.level}</small>
              <div className="bar hp glossy">
                <i style={{ width: `${targetPct}%` }} />
                <span>
                  {Math.ceil(hud.target.hp)} / {hud.target.maxHp}
                </span>
              </div>
            </div>
          )}

          <div className="hud-tr">
            <div className="sys-grid ornate">
              {(
                [
                  ['bag', '背包'],
                  ['enhance', '鍛造'],
                  ['meridian', '經脈'],
                  ['martial', '武學'],
                  ['mount', '養成'],
                  ['map', '地圖'],
                  ['dungeon', '副本'],
                  ['escort', '運鏢'],
                  ['auto', '掛機'],
                  ['system', '系統'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  className={`sys-btn ${id === 'auto' && hud.autoBattle ? 'on' : ''} ${id === 'dungeon' && hud.dungeon ? 'on' : ''}`}
                  onClick={() => {
                    if (id === 'auto') engine?.toggleAuto()
                    else setPanel(id)
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="minimap ornate">
              <header>
                <b>{hud.mapName}</b>
                <span>
                  ({Math.round(hud.px)}, {Math.round(hud.py)})
                </span>
              </header>
              <div className="minimap-view">
                {hud.minimap.map((d, i) => (
                  <i
                    key={`${d.kind}-${d.x}-${d.y}-${i}`}
                    className={d.kind}
                    title={d.label}
                    style={{
                      left: `${(d.x / hud.worldW) * 100}%`,
                      top: `${(d.y / hud.worldH) * 100}%`,
                    }}
                  />
                ))}
                <i
                  className="hero"
                  style={{
                    left: `${(hud.px / hud.worldW) * 100}%`,
                    top: `${(hud.py / hud.worldH) * 100}%`,
                  }}
                />
              </div>
              <footer className="boss-timer">
                {hud.dungeon
                  ? `${hud.dungeon.stageLabel}`
                  : hud.bossAlive
                    ? `${hud.bossName} 現世`
                    : `世界王重臨 ${Math.ceil(hud.bossTimer)}息`}
              </footer>
            </div>
          </div>

          {hud.dungeon && (
            <div className="dungeon-hud ornate">
              <b>{hud.dungeon.name}</b>
              <span>
                {hud.dungeon.id === 'combo' ? `波次 ${hud.dungeon.wave}/${hud.dungeon.maxWave}` : hud.dungeon.stageLabel}
              </span>
              {hud.dungeon.timeLeft > 0 && <em>剩餘 {Math.ceil(hud.dungeon.timeLeft)}息</em>}
              <button className="btn ghost" onClick={() => engineRef.current?.exitDungeon(false)}>
                退出副本
              </button>
            </div>
          )}

          <div className={`combo-box ornate tier-${hud.comboTier} ${hud.combo > 0 ? 'show' : ''}`}>
            <div className="combo-num">
              {hud.combo}
              <small>連斬</small>
            </div>
            <div className="combo-meta">
              <b>{hud.comboLabel || '連斬蓄勢'}</b>
              {hud.comboBonus && <small className="combo-bonus">{hud.comboBonus}</small>}
              <div className="bar combo">
                <i style={{ width: `${comboPct}%` }} />
              </div>
            </div>
          </div>

          <button className="fold-btn quest-fold" onClick={() => setQuestOpen((v) => !v)}>
            任務
          </button>
          <button className="fold-btn log-fold" onClick={() => setLogOpen((v) => !v)}>
            戰報
          </button>

          <aside className={`quest-panel ornate ${questOpen ? 'open' : ''}`}>
            <header>
              <b>任務追蹤</b>
              <button className="tiny" onClick={() => setQuestOpen(false)}>
                收
              </button>
            </header>
            {hud.quests
              .filter((q) => !q.claimed)
              .slice(0, 1)
              .map((q) => (
                <button
                  key={q.id}
                  className={`quest-line ${q.done ? 'done' : ''}`}
                  onClick={() => engineRef.current?.startAutoQuest()}
                >
                  <strong>{q.title}</strong>
                  <small>
                    {q.desc} ({Math.min(q.progress, q.need)}/{q.need})
                  </small>
                  <em>{hud.autoQuest ? '自動任務進行中' : q.accepted ? (q.done ? '可覆命 · 點擊自動任務' : '點擊自動任務') : '點擊自動接取'}</em>
                </button>
              ))}
            {!activeQuest && <p className="muted">江湖已無未竟之事。</p>}
            {hud.autoQuest && <p className="pathing">{hud.autoQuestStatus || '自動任務中...'}</p>}
            {!hud.autoQuest && hud.autoPathing && <p className="pathing">自動尋路中...</p>}
          </aside>

          <aside className={`chat-panel ornate ${logOpen ? 'open' : ''}`}>
            <header>
              <b>江湖日誌</b>
              <button className="tiny" onClick={() => setLogOpen(false)}>
                收
              </button>
            </header>
            <div className="chat-lines">
              {hud.logs.map((line) => (
                <p key={line.id} className={`tone-${line.tone}`}>
                  {line.text}
                </p>
              ))}
            </div>
          </aside>

          <div
            className="joystick ornate"
            ref={stickRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              stickActive.current = true
              updateStick(e.clientX, e.clientY)
            }}
            onPointerMove={(e) => {
              if (stickActive.current) updateStick(e.clientX, e.clientY)
            }}
            onPointerUp={endStick}
            onPointerCancel={endStick}
          >
            <div className="knob" style={{ transform: `translate(${stick.x}px, ${stick.y}px)` }} />
          </div>

          <div className="hotbar ornate">
            <button className="potion hp-pot" onClick={() => engineRef.current?.pressPotion()}>
              金創
              <em>{hud.potions}</em>
            </button>
            <button className="skill-slot" onClick={() => engineRef.current?.pressSkill(0)}>
              <span>{hud.skillNames[0]}</span>
              <i>1</i>
              {hud.skillCds[0]! > 0 && (
                <b className="cd-sweep" style={{ ['--cd' as string]: `${(hud.skillCds[0]! / hud.skillMax[0]!) * 100}%` }}>
                  {hud.skillCds[0]!.toFixed(1)}
                </b>
              )}
            </button>
            <button className="skill-slot" onClick={() => engineRef.current?.pressSkill(1)}>
              <span>{hud.skillNames[1]}</span>
              <i>2</i>
              {hud.skillCds[1]! > 0 && (
                <b className="cd-sweep" style={{ ['--cd' as string]: `${(hud.skillCds[1]! / hud.skillMax[1]!) * 100}%` }}>
                  {hud.skillCds[1]!.toFixed(1)}
                </b>
              )}
            </button>
            <div className="qi-orb" title={`輕功 ${hud.qinggongName}`}>
              <strong>氣</strong>
              <small>{Math.floor(hud.stamina)}</small>
              <i style={{ height: `${stamPct}%` }} />
            </div>
            <button className="skill-slot" onClick={() => engineRef.current?.pressSkill(2)}>
              <span>{hud.skillNames[2]}</span>
              <i>3</i>
              {hud.skillCds[2]! > 0 && (
                <b className="cd-sweep" style={{ ['--cd' as string]: `${(hud.skillCds[2]! / hud.skillMax[2]!) * 100}%` }}>
                  {hud.skillCds[2]!.toFixed(1)}
                </b>
              )}
            </button>
            <button className="skill-slot" onClick={() => engineRef.current?.pressSkill(3)}>
              <span>{hud.skillNames[3]}</span>
              <i>4</i>
              {hud.skillCds[3]! > 0 && hud.skillMax[3]! > 0.3 && (
                <b className="cd-sweep" style={{ ['--cd' as string]: `${(hud.skillCds[3]! / hud.skillMax[3]!) * 100}%` }}>
                  {hud.skillCds[3]!.toFixed(1)}
                </b>
              )}
            </button>
            <button className="skill-slot qg" onClick={() => engineRef.current?.pressQinggong()}>
              <span>輕功</span>
              <i>Space</i>
            </button>
            <button className="skill-slot mount" onClick={() => engineRef.current?.toggleMount()}>
              <span>{hud.mounted ? '下馬' : '上馬'}</span>
              <i>M</i>
            </button>
            <button className={`skill-slot sit ${hud.meditating ? 'on' : ''}`} onClick={() => engineRef.current?.toggleMeditate()}>
              <span>{hud.meditating ? '起身' : '打坐'}</span>
              <i>X</i>
            </button>
            <button className="potion mp-pot" onClick={() => engineRef.current?.pressMpPotion()}>
              凝神
              <em>{hud.mpPotions}</em>
            </button>
          </div>

          <div className="exp-rail">
            <i style={{ width: `${expPct}%` }} />
            <span>
              經驗 {hud.exp}/{hud.expNeed}
            </span>
          </div>

          {hud.toast && <div className="toast ornate">{hud.toast}</div>}
          {hud.dead && <div className="toast dead ornate">正在調息回營……</div>}

          {dialogue && (
            <div className="dialog-mask">
              <div className="dialog ornate">
                <img src={assetUrl(dialogue.portrait)} alt={dialogue.name} />
                <div className="dialog-body">
                  <header>
                    <b>{dialogue.name}</b>
                    <small>{dialogue.title}</small>
                  </header>
                  {dialogue.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                  {dialogue.questTitle && (
                    <div className="dialog-quest">
                      <strong>{dialogue.questTitle}</strong>
                      <small>{dialogue.questDesc}</small>
                      <span>
                        進度 {dialogue.progress} · {dialogue.reward}
                      </span>
                    </div>
                  )}
                  <div className="row-btns">
                    {dialogue.canAccept && (
                      <button className="btn gold" onClick={() => engineRef.current?.acceptQuest()}>
                        接受任務
                      </button>
                    )}
                    {dialogue.canTurnIn && (
                      <button className="btn jade" onClick={() => engineRef.current?.turnInQuest()}>
                        領取獎勵
                      </button>
                    )}
                    {dialogue.canEnhanceHint && (
                      <button
                        className="btn gold"
                        onClick={() => {
                          engineRef.current?.closeDialogue()
                          setPanel('enhance')
                        }}
                      >
                        開爐強化
                      </button>
                    )}
                    {dialogue.canShopSkills && (
                      <button
                        className="btn gold"
                        onClick={() => {
                          engineRef.current?.closeDialogue()
                          setPanel('martial')
                        }}
                      >
                        秘笈兌換
                      </button>
                    )}
                    {dialogue.canEscort && (
                      <button
                        className="btn gold"
                        onClick={() => {
                          engineRef.current?.closeDialogue()
                          setPanel('escort')
                        }}
                      >
                        押鏢議事
                      </button>
                    )}
                    <button className="btn ghost" onClick={() => engineRef.current?.closeDialogue()}>
                      告辭
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {engine && (
            <Panels
              panel={panel}
              hud={hud}
              engine={engine}
              onClose={() => setPanel('none')}
              onReset={onReset}
            />
          )}
        </>
      )}
    </div>
  )
}
