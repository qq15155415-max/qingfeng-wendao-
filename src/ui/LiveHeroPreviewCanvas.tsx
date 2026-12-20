import { useEffect, useRef, useState } from 'react'
import { gearFingerprint } from '../game/gearVisual'
import { drawPaperDoll } from '../game/paperDoll'
import type { GameEngine } from '../game/engine'

interface Props {
  engine: GameEngine
  compact?: boolean
}

export function LiveHeroPreviewCanvas({ engine, compact = false }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const angleRef = useRef(0)
  const dragRef = useRef<{ x: number; angle: number } | null>(null)
  const flashRef = useRef(0)
  const lastGear = useRef('')
  const mountedRef = useRef(false)
  const [mountedPreview, setMountedPreview] = useState(false)
  const canMount = !!engine.save.mountUnlocked

  useEffect(() => {
    mountedRef.current = mountedPreview
  }, [mountedPreview])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(140, Math.floor(rect.width))
      const h = Math.max(180, Math.floor(rect.height))
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const finger = gearFingerprint(engine.save)
      if (lastGear.current && lastGear.current !== finger) flashRef.current = 1
      lastGear.current = finger
      flashRef.current = Math.max(0, flashRef.current - dt * 1.6)
      if (!dragRef.current) angleRef.current *= 0.96
      const rect = wrap.getBoundingClientRect()
      drawPaperDoll(ctx, rect.width, rect.height, engine.save, {
        time: engine.time || now / 1000,
        angle: angleRef.current,
        mountedPreview: mountedRef.current,
        flash: flashRef.current,
      })
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [engine])

  return (
    <div className={`live-hero-preview ${compact ? 'compact' : ''}`} ref={wrapRef}>
      <canvas
        ref={canvasRef}
        aria-label="俠客全身像"
        onPointerDown={(e) => {
          dragRef.current = { x: e.clientX, angle: angleRef.current }
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!dragRef.current) return
          angleRef.current = dragRef.current.angle + (e.clientX - dragRef.current.x) * 0.008
        }}
        onPointerUp={() => {
          dragRef.current = null
        }}
        onPointerCancel={() => {
          dragRef.current = null
        }}
      />
      {canMount && !compact ? (
        <div className="live-hero-stance">
          <button type="button" className={!mountedPreview ? 'on' : ''} onClick={() => setMountedPreview(false)}>
            站立
          </button>
          <button type="button" className={mountedPreview ? 'on' : ''} onClick={() => setMountedPreview(true)}>
            騎乘預覽
          </button>
        </div>
      ) : null}
    </div>
  )
}
