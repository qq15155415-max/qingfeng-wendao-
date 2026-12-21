import { useEffect, useRef, useState } from 'react'
import { assetUrl } from '../game/assets'
import { SECT_ORDER, SECTS } from '../game/data'
import type { SectId } from '../game/types'

interface Props {
  hasSave: boolean
  onContinue: () => void
  onStart: (name: string, sect: SectId, portraitId: number) => void
}

const LORE: Record<SectId, [string, string, string]> = {
  qinglian: ['青蓮劍宗弟子以蓮心悟劍，', '劍招綿密如蓮開並蒂，', '攻守兼備，連斬與會心皆有所長。'],
  cangming: ['蒼冥影閣行走於夜色之間，', '雙刃出鞘無聲，一擊穿心。', '身法迅捷，適合游鬥與連斬。'],
  xuanyang: ['玄陽霸刀弟子身披重甲，', '一柄重刀開山裂石，', '氣血雄厚，適合正面硬撼群敵。'],
  hanshuang: ['寒霜靈谷傳承霜華心法，', '靈杖所指，寒霜凝針，', '技能範圍廣，能遲滯來敵。'],
}

const PORTRAITS: { src: string; pos: string }[] = [
  { src: 'portraits/portrait_qinglian.webp', pos: '50% 18%' },
  { src: 'portraits/portrait_cangming.webp', pos: '50% 18%' },
  { src: 'portraits/portrait_xuanyang.webp', pos: '50% 18%' },
  { src: 'portraits/portrait_hanshuang.webp', pos: '50% 18%' },
  { src: 'sects_pets/sect_qinglian.webp', pos: '50% 8%' },
  { src: 'sects_pets/sect_cangming.webp', pos: '50% 10%' },
  { src: 'sects_pets/sect_xuanyang.webp', pos: '50% 8%' },
  { src: 'sects_pets/sect_hanshuang.webp', pos: '50% 8%' },
  { src: 'portraits/portrait_xuanyang.webp', pos: '42% 12%' },
  { src: 'portraits/portrait_hanshuang.webp', pos: '58% 12%' },
]

function punchedUrl(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const c = document.createElement('canvas')
      c.width = image.width
      c.height = image.height
      const ctx = c.getContext('2d')
      if (!ctx) {
        resolve(src)
        return
      }
      ctx.drawImage(image, 0, 0)
      const data = ctx.getImageData(0, 0, c.width, c.height)
      const px = data.data
      const w = c.width
      const h = c.height
      const seen = new Uint8Array(w * h)
      const stack: number[] = []
      const push = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= w || y >= h) return
        const idx = y * w + x
        if (seen[idx]) return
        seen[idx] = 1
        stack.push(idx)
      }
      for (let x = 0; x < w; x++) {
        push(x, 0)
        push(x, h - 1)
      }
      for (let y = 0; y < h; y++) {
        push(0, y)
        push(w - 1, y)
      }
      while (stack.length) {
        const idx = stack.pop()!
        const i = idx * 4
        const r = px[i]!
        const g = px[i + 1]!
        const b = px[i + 2]!
        const lum = (r + g + b) / 3
        if (lum > 48 || Math.abs(r - g) > 22 || Math.abs(g - b) > 24) continue
        px[i + 3] = 0
        const x = idx % w
        const y = (idx / w) | 0
        push(x + 1, y)
        push(x - 1, y)
        push(x, y + 1)
        push(x, y - 1)
      }
      ctx.putImageData(data, 0, 0)
      resolve(c.toDataURL('image/png'))
    }
    image.onerror = () => reject(new Error(src))
    image.src = src
  })
}

function PunchedArt({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [url, setUrl] = useState(src)
  useEffect(() => {
    let alive = true
    punchedUrl(src).then((next) => {
      if (alive) setUrl(next)
    }).catch(() => undefined)
    return () => {
      alive = false
    }
  }, [src])
  return <img className={className} src={url} alt={alt} />
}

const NAMES = ['青衫客', '白衣卿', '聽雨生', '踏雪客', '孤鴻影', '問劍人', '霜華子', '墨羽郎', '清風客', '長歌行', '無名劍', '秋水伊']

function SectEmblem({ id, on }: { id: SectId; on: boolean }) {
  const color = SECTS[id].color
  return (
    <svg viewBox="0 0 64 64" className={`create-emblem ${on ? 'on' : ''}`} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#122024" stroke={on ? color : '#6d7d74'} strokeWidth="2" />
      <circle cx="32" cy="32" r="22" fill="none" stroke="#8b6d35" strokeWidth="1" />
      {id === 'qinglian' && <path d="M32 14c8 8 10 16 0 28-10-12-8-20 0-28Zm-12 18c8 2 14 8 12 18-10-4-16-10-12-18Zm24 0c-4 8-2 14-12 18-2-10 4-16 12-18Z" fill={color} />}
      {id === 'cangming' && <path d="M20 40c8-18 16-22 24-24-6 10-4 18 4 26-12-2-20 2-28-2Z" fill={color} />}
      {id === 'xuanyang' && <path d="M32 12 40 28h-6l8 24-22-20h8L32 12Z" fill={color} />}
      {id === 'hanshuang' && <path d="M32 12v40M16 24l32 16M16 40l32-16M22 18l20 28M42 18 22 46" stroke={color} strokeWidth="2.4" fill="none" />}
    </svg>
  )
}

export function CreateScreen({ hasSave, onContinue, onStart }: Props) {
  const [name, setName] = useState('青衫客')
  const [sect, setSect] = useState<SectId>('qinglian')
  const [portraitId, setPortraitId] = useState(0)
  const mistRef = useRef<HTMLCanvasElement>(null)
  const def = SECTS[sect]

  useEffect(() => {
    const canvas = mistRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      s: 8 + (i % 7) * 3,
      v: 0.012 + (i % 5) * 0.004,
    }))
    const draw = (t: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        m.x += m.v * 0.016
        if (m.x > 1.1) m.x = -0.1
        const x = m.x * w
        const y = m.y * h + Math.sin(t / 700 + m.s) * 8
        const g = ctx.createRadialGradient(x, y, 2, x, y, m.s * 3)
        g.addColorStop(0, 'rgba(210, 220, 214, 0.16)')
        g.addColorStop(1, 'rgba(210, 220, 214, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.ellipse(x, y, m.s * 3.2, m.s * 1.4, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [sect])

  return (
    <div className="create-screen create-aojian" style={{ backgroundImage: `url(${assetUrl('ui/title_bg.webp')})` }}>
      <div className="title-veil" />
      <div className="create-stage">
        <div className="create-showcase">
          <PunchedArt
            key={sect}
            className="create-hero-art"
            src={assetUrl(`sects_pets/sect_${sect}.webp`)}
            alt={def.name}
          />
          <canvas ref={mistRef} className="create-mist" />
          <div className="create-wind" />
        </div>
        <aside className="create-panel">
          <header className="create-panel-title">創建角色</header>
          {hasSave && (
            <button type="button" className="create-continue" onClick={onContinue}>
              繼續江湖
            </button>
          )}
          <p className="create-label">請選擇你的門派</p>
          <div className="create-sects">
            {SECT_ORDER.map((id) => (
              <button type="button" key={id} className={`create-sect ${sect === id ? 'on' : ''}`} onClick={() => setSect(id)}>
                <SectEmblem id={id} on={sect === id} />
                <span style={{ color: sect === id ? SECTS[id].color : '#c8c0b0' }}>{SECTS[id].name}</span>
              </button>
            ))}
          </div>
          <div className="create-lore">
            {LORE[sect].map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="create-divider" />
          <p className="create-skills">
            <b>門派武功：</b>
            {def.skills.map((s) => s.name).join('、')}
          </p>
          <p className="create-label">請選擇你的角色頭像</p>
          <div className="create-portraits">
            {PORTRAITS.map((p, i) => (
              <button
                type="button"
                key={p.src + i}
                className={`create-face ${portraitId === i ? 'on' : ''} ${i >= 4 && i <= 7 ? 'sect-crop' : ''}`}
                onClick={() => setPortraitId(i)}
              >
                <img src={assetUrl(p.src)} alt="" style={{ objectPosition: p.pos }} />
              </button>
            ))}
          </div>
          <p className="create-label">請輸入你的角色名稱</p>
          <div className="create-name-row">
            <input
              value={name}
              maxLength={8}
              enterKeyHint="done"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onChange={(e) => setName(e.target.value)}
              placeholder="請輸入名號"
            />
            <button
              type="button"
              className="create-dice"
              title="隨機名號"
              onClick={() => setName(NAMES[Math.floor(Math.random() * NAMES.length)]!)}
            >
              骰
            </button>
          </div>
          <div className="create-cta-dock">
            <button type="button" className="create-cta" onClick={() => onStart(name, sect, portraitId)}>
              創建角色
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
