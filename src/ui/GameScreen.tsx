import { useEffect, useRef, useState, type PointerEvent } from 'react'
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
      if (e.code === 'KeyJ' || e.code === 'KeyK') engine.pressAttack()
      if (e.code === 'Digit1') engine.pressSkill(0)
      if (e.code === 'Digit2') engine.pressSkill(1)
      if (e.code === 'Digit3') engine.pressSkill(2)
      if (e.code === 'KeyQ') engine.pressPotion()
      if (e.code === 'KeyF') engine.toggleAuto()
      if (e.code === 'KeyE') engine.toggleMount()
      if (e.code === 'Escape') setPanel('none')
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

  const onCanvasPointer = (e: PointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current
    const canvas = canvasRef.current
    if (!eng || !canvas) return
    const rect = canvas.getBoundingClientRect()
    const world = eng.screenToWorld(e.clientX - rect.left, e.clientY - rect.top)
    eng.setPointerWorld(world.x, world.y)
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

  return (
    <div className="game-root">
      <canvas
        ref={canvasRef}
        className="game-canvas"
        onPointerDown={onCanvasPointer}
        onContextMenu={(e) => e.preventDefault()}
      />

      {hud && (
        <>
          <div className="hud-top">
            <div className="portrait" style={{ borderColor: hud.sectColor }}>
              <b>{hud.name}</b>
              <small>
                {hud.sectName} · {hud.realmName} · {hud.level}級
              </small>
            </div>
            <div className="bars">
              <div className="bar hp">
                <i style={{ width: `${hpPct}%` }} />
                <span>
                  氣血 {Math.ceil(hud.hp)}/{hud.maxHp}
                </span>
              </div>
              <div className="bar mp">
                <i style={{ width: `${mpPct}%` }} />
                <span>
                  內力 {Math.ceil(hud.mp)}/{hud.maxMp}
                </span>
              </div>
              <div className="bar exp">
                <i style={{ width: `${expPct}%` }} />
                <span>
                  經驗 {hud.exp}/{hud.expNeed}
                </span>
              </div>
            </div>
            <div className="power-box">
              <small>戰力</small>
              <strong>{hud.power}</strong>
              <em>
                {hud.mapName} · 第{hud.wave}波{hud.bossAlive ? ' · 魔頭現世' : ''}
              </em>
            </div>
          </div>

          <div className={`combo-box tier-${hud.comboTier} ${hud.combo > 0 ? 'show' : ''}`}>
            <div className="combo-num">
              {hud.combo}
              <small>連斬</small>
            </div>
            <div className="combo-meta">
              <b>{hud.comboLabel || '連斬蓄勢'}</b>
              <div className="bar combo">
                <i style={{ width: `${comboPct}%` }} />
              </div>
            </div>
          </div>

          <div className="hud-res">
            <span>銅幣 {hud.gold}</span>
            <span>真氣 {Math.floor(hud.qi)}</span>
            <span>修為 {Math.floor(hud.xiuwei)}</span>
            <span>強化石 {hud.stones}</span>
          </div>

          <div className="menu-col">
            {(
              [
                ['bag', '背包'],
                ['enhance', '強化'],
                ['meridian', '經脈'],
                ['mount', '坐騎'],
                ['qinggong', '輕功'],
                ['map', '地圖'],
                ['system', '系統'],
              ] as [PanelId, string][]
            ).map(([id, label]) => (
              <button key={id} className="menu-btn" onClick={() => setPanel(id)}>
                {label}
              </button>
            ))}
          </div>

          <div className="left-actions">
            <button className={`act ${hud.autoBattle ? 'on' : ''}`} onClick={() => engine?.toggleAuto()}>
              掛機
            </button>
            <button className={`act ${hud.meditating ? 'on' : ''}`} onClick={() => engine?.toggleMeditate()}>
              打坐
            </button>
            <button className="act" onClick={() => engineRef.current?.pressPotion()}>
              金創藥 {hud.potions}
            </button>
            <button className="act" onClick={() => engineRef.current?.toggleMount()}>
              {hud.mounted ? hud.mountName : '上馬'}
            </button>
          </div>

          <div
            className="joystick"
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

          <div className="skill-pad">
            <button className="skill qg" onClick={() => engineRef.current?.pressQinggong()}>
              輕功
              <i style={{ height: `${stamPct}%` }} />
            </button>
            {hud.skillNames.map((name, i) => (
              <button
                key={name}
                className={`skill ${hud.skillCds[i]! > 0 ? 'cd' : ''}`}
                onClick={() => engineRef.current?.pressSkill(i)}
              >
                <span>{name}</span>
                {hud.skillCds[i]! > 0 && <em>{hud.skillCds[i]!.toFixed(1)}</em>}
              </button>
            ))}
            <button className="skill atk" onClick={() => engineRef.current?.pressAttack()}>
              攻擊
            </button>
          </div>

          {hud.toast && <div className="toast">{hud.toast}</div>}
          {hud.dead && <div className="toast dead">正在調息回營……</div>}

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
