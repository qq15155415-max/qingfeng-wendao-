import { useEffect, useRef } from 'react'
import { img } from '../game/assets'
import { armorLook, armorRarity, tintedSprite, weaponLook, weaponRarity, accessoryRank } from '../game/gearLook'
import type { GameEngine } from '../game/engine'

export function GearPreview({ engine }: { engine: GameEngine }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    const draw = () => {
      const save = engine.save
      const rarity = armorRarity(save)
      const look = armorLook(rarity)
      const hero = tintedSprite(img('heroes/hero_qinglian.webp'), 'preview-idle', rarity)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = 'rgba(18, 12, 8, 0.35)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const t = engine.time
      ctx.save()
      ctx.strokeStyle = look.sash
      ctx.lineWidth = look.goldEdge ? 4 : 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(78, 58)
      ctx.bezierCurveTo(58, 70 + Math.sin(t * 3) * 4, 42, 92, 36, 118 + Math.cos(t * 2.4) * 5)
      ctx.stroke()
      ctx.strokeStyle = look.sashEdge
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.restore()

      const h = 108
      const scale = h / hero.height
      const w = hero.width * scale
      ctx.drawImage(hero, 78 - w / 2, 128 - h, w, h)

      const weapon = weaponLook(weaponRarity(save))
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = weapon.core
      ctx.lineWidth = weapon.width
      ctx.beginPath()
      ctx.moveTo(96, 78)
      ctx.lineTo(118, 122)
      ctx.stroke()
      ctx.restore()

      if (accessoryRank(save) >= 2) {
        ctx.strokeStyle = accessoryRank(save) >= 4 ? '#ffd978' : '#8fe0c0'
        ctx.globalAlpha = 0.7
        ctx.beginPath()
        ctx.ellipse(78, 86, 28, 10, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      ctx.fillStyle = '#f0d9a0'
      ctx.font = '600 11px "Noto Sans TC", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(save.equipment.armor?.name ?? '青白劍衫', 78, 146)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [engine])

  return <canvas ref={ref} className="gear-preview" width={156} height={156} aria-label="裝備外觀" />
}
