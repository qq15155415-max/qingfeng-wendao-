import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { assetUrl, V3_ICONS } from '../game/assets'
import { skillIconPath } from '../game/skillIcons'
import { GameEngine } from '../game/engine'
import type { HudSnapshot, PanelId, PersistState } from '../game/types'
import { MenuIcon } from './MenuIcons'
import { Minimap } from './Minimap'
import { OrnateVitals } from './OrnateVitals'
import { Panels } from './Panels'

interface Props {
  save: PersistState
  onReset: () => void
}

function hudUnchanged(a: HudSnapshot, b: HudSnapshot): boolean {
  return (
    a.hp === b.hp &&
    a.mp === b.mp &&
    a.exp === b.exp &&
    a.combo === b.combo &&
    a.stamina === b.stamina &&
    Math.round(a.px) === Math.round(b.px) &&
    Math.round(a.py) === Math.round(b.py) &&
    a.toast === b.toast &&
    a.dead === b.dead &&
    a.autoQuestStatus === b.autoQuestStatus &&
    a.autoQuest === b.autoQuest &&
    a.autoBattle === b.autoBattle &&
    a.muted === b.muted &&
    a.audioVolume === b.audioVolume &&
    a.announceBanner === b.announceBanner &&
    a.mapId === b.mapId &&
    a.inSafeZone === b.inSafeZone &&
    a.appearanceTier === b.appearanceTier &&
    a.zoneName === b.zoneName &&
    a.facing === b.facing &&
    a.target?.hp === b.target?.hp &&
    a.target?.id === b.target?.id &&
    a.skillCds.join() === b.skillCds.join() &&
    a.logs.length === b.logs.length &&
    a.dialogue?.npcId === b.dialogue?.npcId &&
    a.gold === b.gold &&
    a.mounted === b.mounted &&
    a.titleId === b.titleId &&
    a.bestRank === b.bestRank &&
    a.power === b.power &&
    a.qi === b.qi &&
    a.comboBanner === b.comboBanner &&
    a.artifactId === b.artifactId &&
    a.mountTier === b.mountTier &&
    a.activePetId === b.activePetId &&
    a.luckyCrystals === b.luckyCrystals &&
    a.eventsDot === b.eventsDot &&
    a.signInClaimed === b.signInClaimed &&
    gearHudKey(a) === gearHudKey(b)
  )
}

function gearHudKey(hud: HudSnapshot): string {
  return (['weapon', 'armor', 'helm', 'bracer', 'boots', 'jade'] as const)
    .map((slot) => {
      const item = hud.equipment[slot]
      return item ? `${item.id}:${item.enhance}:${item.rarity}` : '-'
    })
    .join('|')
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
  const [bootError, setBootError] = useState('')

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let engine: GameEngine
    try {
      engine = new GameEngine(canvas, save)
    } catch (err) {
      setBootError(err instanceof Error ? err.message : '江湖開啟失敗')
      return
    }
    engineRef.current = engine
    setEngine(engine)
    engine.onHud = (snap) => {
      setHud((prev) => (prev && hudUnchanged(prev, snap) ? prev : snap))
    }
    engine.resize()
    engine.start()
    void document.fonts?.load('36px "Qingfeng Brush"').catch(() => undefined)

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
      if (e.code === 'KeyC') setPanel('character')
      if (e.code === 'KeyB') setPanel('bag')
      if (e.code === 'KeyN') setPanel('meridian')
      if (e.code === 'KeyU') setPanel('enhance')
      if (e.code === 'KeyP') setPanel('pet')
      if (e.code === 'KeyL') setPanel('events')
      if (e.code === 'KeyG') setPanel('artifact')
      if (e.code === 'KeyH') setPanel('hidden')
      if (e.code === 'KeyT') setPanel('mount')
      if (e.code === 'Digit1') engine.pressSkill(0)
      if (e.code === 'Digit2') engine.pressSkill(1)
      if (e.code === 'Digit3') engine.pressSkill(2)
      if (e.code === 'Digit4') engine.pressSkill(3)
      if (e.code === 'Digit5') engine.pressSkill(4)
      if (e.code === 'KeyQ') engine.pressPotion()
      if (e.code === 'KeyE') engine.pressMpPotion()
      if (e.code === 'KeyR') setPanel('rank')
      if (e.code === 'KeyZ') engine.toggleAuto()
      if (e.code === 'KeyY') engine.toggleAutoQuest()
      if (e.code === 'KeyX') engine.toggleMeditate()
      if (e.code === 'KeyF') engine.pressLoot()
      if (e.code === 'Tab') {
        e.preventDefault()
        engine.cycleTarget()
      }
      if (e.code === 'KeyM') setPanel('map')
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

  const expPct = hud ? (hud.exp / hud.expNeed) * 100 : 0
  const comboPct = hud && hud.combo > 0 ? (hud.comboTimer / hud.comboMax) * 100 : 0
  const qiPct = hud ? Math.min(100, (hud.qi / 4000) * 100) : 0
  const targetPct = hud?.target ? (hud.target.hp / hud.target.maxHp) * 100 : 0
  const comboWord = hud && hud.combo >= 500 ? '無敵' : hud && hud.combo >= 200 ? '斬如麻' : hud && hud.combo >= 100 ? '百連斬' : '連斬'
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
      {bootError && (
        <div className="loading-screen">
          <div className="loading-card ornate">
            <p className="eyebrow">江湖未啟</p>
            <h1>青鋒問道</h1>
            <p className="lead">{bootError}</p>
            <button type="button" className="btn gold wide" onClick={() => window.location.reload()}>
              重新展開畫卷
            </button>
          </div>
        </div>
      )}

      {hud && (
        <>
          <div className="hud-portrait-v3">
            <OrnateVitals hud={hud} />
            <div className={`combo-calligraphy ${hud.combo > 0 ? 'show' : ''}`}>
              <b>
                {hud.combo} {comboWord}
              </b>
              <i style={{ width: `${comboPct}%` }} />
            </div>
          </div>

          <div className="auto-quest-dock">
            <button
              className={`auto-quest-btn ornate ${hud.autoQuest ? 'on' : ''}`}
              onClick={() => engineRef.current?.toggleAutoQuest()}
            >
              {hud.autoQuest ? '自動任務中' : '自動任務'}
              <small>Y</small>
            </button>
            {hud.autoQuest && hud.autoQuestStatus && <div className="auto-quest-banner ornate">{hud.autoQuestStatus}</div>}
            {!hud.autoQuest && hud.autoPathing && <div className="auto-quest-banner ornate">自動尋路中...</div>}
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
            {engine && <Minimap engine={engine} hud={hud} onOpenMap={() => setPanel('map')} />}
            <div className="sys-icons">
              {(
                [
                  ['events', '活動', V3_ICONS.dungeon, hud.eventsDot],
                  ['dungeon', '副本', V3_ICONS.dungeon, false],
                  ['escort', '運鏢', V3_ICONS.escort, false],
                  ['system', '系統', V3_ICONS.sit, false],
                  ['map', '地圖', V3_ICONS.auto, false],
                  ['rank', '排行', V3_ICONS.martial, false],
                ] as const
              ).map(([id, label, icon, dot]) => (
                <button
                  key={id}
                  className={`sys-icon ${id === 'dungeon' && hud.dungeon ? 'on' : ''}`}
                  onClick={() => {
                    engineRef.current?.audio.ui()
                    setPanel(id)
                  }}
                >
                  <img src={assetUrl(icon)} alt={label} />
                  <small>{label}</small>
                  {dot && <em className="red-dot" />}
                </button>
              ))}
            </div>
            <aside className={`quest-panel ornate quest-right ${questOpen ? 'open' : ''}`}>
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
                    <em>{hud.autoQuest ? hud.autoQuestStatus || '自動任務進行中' : q.accepted ? (q.done ? '可覆命 · 點擊自動任務' : '點擊自動任務') : '點擊自動接取'}</em>
                  </button>
                ))}
              {!activeQuest && <p className="muted">江湖已無未竟之事。</p>}
              {hud.autoQuest && <p className="pathing">{hud.autoQuestStatus || '自動任務中...'}</p>}
              {!hud.autoQuest && hud.autoPathing && <p className="pathing">自動尋路中...</p>}
            </aside>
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

          <button className="fold-btn quest-fold" onClick={() => setQuestOpen((v) => !v)}>
            任務
          </button>
          <button className="fold-btn log-fold" onClick={() => setLogOpen((v) => !v)}>
            戰報
          </button>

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

          <div className="aojian-dock">
            <svg className="aojian-dock-svg" viewBox="0 0 640 92" aria-hidden="true">
              <defs>
                <linearGradient id="qf-dock-gold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffe7a8" />
                  <stop offset="48%" stopColor="#c9963e" />
                  <stop offset="100%" stopColor="#6a3e12" />
                </linearGradient>
                <linearGradient id="qf-dock-lacquer" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b2614" />
                  <stop offset="100%" stopColor="#120b07" />
                </linearGradient>
              </defs>
              <path
                d="M28 18 C48 6, 78 8, 96 18 L250 18 C268 6, 292 4, 320 16 C348 4, 372 6, 390 18 L544 18 C562 8, 592 6, 612 18 L628 34 L628 70 L612 84 C592 92, 562 90, 544 82 L390 82 C372 92, 348 94, 320 84 C292 94, 268 92, 250 82 L96 82 C78 90, 48 92, 28 84 L12 70 L12 34 Z"
                fill="url(#qf-dock-lacquer)"
                stroke="url(#qf-dock-gold)"
                strokeWidth="3"
              />
              <path d="M40 28 H246 M394 28 H600 M40 74 H246 M394 74 H600" fill="none" stroke="rgba(255,220,150,0.22)" strokeWidth="1.2" />
              <circle cx="320" cy="50" r="34" fill="#1a0e08" stroke="url(#qf-dock-gold)" strokeWidth="3" />
            </svg>
            <div className="aojian-wing left">
              {(
                [
                  { key: '1', icon: hud.hotbarSkills[0] ? skillIconPath(hud.hotbarSkills[0], hud.sect) : V3_ICONS.martial, act: () => engine?.pressSkill(0), cd: hud.skillCds[0], max: hud.skillMax[0], tip: `${hud.skillNames[0]} · 冷卻 ${hud.skillMax[0].toFixed(1)}息` },
                  { key: '2', icon: hud.hotbarSkills[1] ? skillIconPath(hud.hotbarSkills[1], hud.sect) : V3_ICONS.martial, act: () => engine?.pressSkill(1), cd: hud.skillCds[1], max: hud.skillMax[1], tip: `${hud.skillNames[1]} · 冷卻 ${hud.skillMax[1].toFixed(1)}息` },
                  { key: '3', icon: hud.hotbarSkills[2] ? skillIconPath(hud.hotbarSkills[2], hud.sect) : V3_ICONS.martial, act: () => engine?.pressSkill(2), cd: hud.skillCds[2], max: hud.skillMax[2], tip: `${hud.skillNames[2]} · 冷卻 ${hud.skillMax[2].toFixed(1)}息` },
                  { key: '4', icon: hud.hotbarSkills[3] ? skillIconPath(hud.hotbarSkills[3], hud.sect) : V3_ICONS.martial, act: () => engine?.pressSkill(3), cd: hud.skillCds[3], max: hud.skillMax[3], tip: `${hud.skillNames[3]} · 冷卻 ${hud.skillMax[3].toFixed(1)}息` },
                  { key: '5', icon: hud.hotbarSkills[4] ? skillIconPath(hud.hotbarSkills[4], hud.sect) : V3_ICONS.martial, act: () => engine?.pressSkill(4), cd: hud.skillCds[4], max: hud.skillMax[4], tip: `${hud.skillNames[4]} · 冷卻 ${hud.skillMax[4].toFixed(1)}息` },
                  { key: '空白', icon: V3_ICONS.qinggong, act: () => engine?.pressQinggong(), cd: 0, max: 1, tip: `輕功 ${hud.qinggongName}` },
                ] as const
              ).map((slot) => (
                <button key={slot.key} className="aojian-slot" onClick={slot.act} title={slot.tip}>
                  <img src={assetUrl(slot.icon)} alt="" />
                  <i>{slot.key}</i>
                  {slot.cd > 0 && (
                    <b className="cd-sweep" style={{ ['--cd' as string]: `${(slot.cd / Math.max(0.01, slot.max)) * 100}%` }}>
                      {slot.cd.toFixed(1)}
                    </b>
                  )}
                </button>
              ))}
            </div>
            <div className="aojian-orb" title={`真氣 ${Math.floor(hud.qi)}`}>
              <i style={{ height: `${Math.max(18, qiPct)}%` }} />
              <strong>{Math.floor(hud.qi)}</strong>
            </div>
            <div className="aojian-wing right">
              <button className="aojian-slot" onClick={() => engine?.pressPotion()} title="金創藥">
                <img src={assetUrl(V3_ICONS.hp)} alt="" />
                <i>Q</i>
                <em>{hud.potions}</em>
              </button>
              <button className="aojian-slot" onClick={() => engine?.pressMpPotion()} title="凝神露">
                <img src={assetUrl(V3_ICONS.mp)} alt="" />
                <i>E</i>
                <em>{hud.mpPotions}</em>
              </button>
              <button className={`aojian-slot ${hud.mounted ? 'on' : ''}`} onClick={() => engine?.toggleMount()} title="上馬/下馬">
                <img src={assetUrl(V3_ICONS.mount)} alt="" />
                <i>R</i>
              </button>
              <button className={`aojian-slot ${hud.meditating ? 'on' : ''}`} onClick={() => engine?.toggleMeditate()} title="打坐">
                <img src={assetUrl(V3_ICONS.sit)} alt="" />
                <i>X</i>
              </button>
              <button className={`aojian-slot ${hud.autoBattle ? 'on' : ''}`} onClick={() => engine?.toggleAuto()} title="掛機">
                <img src={assetUrl(V3_ICONS.auto)} alt="" />
                <i>Z</i>
              </button>
              <button className={`aojian-slot ${hud.autoQuest ? 'on' : ''}`} onClick={() => engine?.toggleAutoQuest()} title="自動任務">
                <img src={assetUrl(V3_ICONS.dungeon)} alt="" />
                <i>Y</i>
              </button>
            </div>
          </div>

          <div className="aojian-sysdock">
            {(
              [
                ['character', '角色', 'C', 'character', hud.upgradeDots.character],
                ['bag', '背包', 'B', 'bag', hud.upgradeDots.bag],
                ['meridian', '沖穴', 'N', 'meridian', hud.upgradeDots.meridian],
                ['mount', '坐騎', 'T', 'mount', hud.upgradeDots.mount],
                ['artifact', '神器', 'G', 'artifact', hud.upgradeDots.artifact],
                ['hidden', '暗器', 'H', 'hidden', hud.upgradeDots.hidden],
                ['martial', '武學', 'K', 'martial', hud.upgradeDots.martial],
                ['enhance', '強化', 'U', 'enhance', hud.upgradeDots.enhance],
                ['pet', '靈寵', 'P', 'pet', hud.upgradeDots.pet],
                ['events', '活動', 'L', 'events', hud.upgradeDots.events],
                ['rank', '排行', 'R', 'rank', false],
              ] as const
            ).map(([id, label, key, icon, dot]) => (
              <button
                key={id}
                className={`aojian-sysbtn ${panel === id ? 'on' : ''}`}
                onClick={() => {
                  engineRef.current?.audio.ui()
                  setPanel(id)
                }}
              >
                <MenuIcon id={icon} />
                <b>{label}</b>
                <i>{key}</i>
                {dot && <em className="red-dot" />}
              </button>
            ))}
          </div>

          <div className="exp-rail ten" title={`EXP ${Math.round(expPct)}%`}>
            <i style={{ width: `${expPct}%` }} />
            {Array.from({ length: 9 }, (_, n) => (
              <b key={n} style={{ left: `${(n + 1) * 10}%` }} />
            ))}
            <span>EXP {Math.round(expPct)}%</span>
          </div>

          {hud.announceBanner && <div className="announce-banner">{hud.announceBanner}</div>}
          {hud.comboBanner && <div className={`combo-banner ornate ${hud.comboBanner.includes('無敵') ? 'wudi' : ''}`}>{hud.comboBanner}</div>}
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
              onOpen={setPanel}
            />
          )}
        </>
      )}
    </div>
  )
}
