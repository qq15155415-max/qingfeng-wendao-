import { useEffect, useRef } from 'react'
import { img } from '../game/assets'
import { armorLook, armorRarity, tintedSprite, weaponLook, weaponRarity, accessoryRank } from '../game/gearLook'
import { ARTIFACT_ART } from '../game/relics'
import type { GameEngine } from '../game/engine'

export function GearPreview({ engine, ornate = false }: { engine: GameEngine; ornate?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const w = ornate ? 220 : 156
  const h = ornate ? 240 : 156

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
      const hero = tintedSprite(img(`heroes/hero_${save.sect}.webp`), `preview-${save.sect}`, rarity)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const cx = canvas.width / 2
      const t = engine.time
      if (ornate) {
        const grd = ctx.createRadialGradient(cx, 168, 10, cx, 188, 78)
        grd.addColorStop(0, 'rgba(255, 214, 120, 0.28)')
        grd.addColorStop(1, 'rgba(18, 10, 6, 0)')
        ctx.fillStyle = grd
        ctx.beginPath()
        ctx.ellipse(cx, 196, 78, 22, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#d4b06a'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.ellipse(cx, 196, 70, 18, 0, 0, Math.PI * 2)
        ctx.stroke()
      } else {
        ctx.fillStyle = 'rgba(18, 12, 8, 0.35)'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }

      ctx.save()
      ctx.strokeStyle = look.sash
      ctx.lineWidth = look.goldEdge ? 4 : 3
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(cx, ornate ? 78 : 58)
      ctx.bezierCurveTo(cx - 22, 90 + Math.sin(t * 3) * 4, cx - 38, 118, cx - 44, (ornate ? 168 : 118) + Math.cos(t * 2.4) * 5)
      ctx.stroke()
      ctx.strokeStyle = look.sashEdge
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.restore()

      const heroH = ornate ? 148 : 108
      const scale = heroH / hero.height
      const hw = hero.width * scale
      ctx.drawImage(hero, cx - hw / 2, (ornate ? 188 : 128) - heroH, hw, heroH)

      const weapon = weaponLook(weaponRarity(save))
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = weapon.core
      ctx.lineWidth = weapon.width
      ctx.beginPath()
      ctx.moveTo(cx + 18, ornate ? 108 : 78)
      ctx.lineTo(cx + 40, ornate ? 168 : 122)
      ctx.stroke()
      ctx.restore()

      if (accessoryRank(save) >= 2) {
        ctx.strokeStyle = accessoryRank(save) >= 4 ? '#ffd978' : '#8fe0c0'
        ctx.globalAlpha = 0.7
        ctx.beginPath()
        ctx.ellipse(cx, ornate ? 118 : 86, 32, 11, 0, 0, Math.PI * 2)
        ctx.stroke()
        ctx.globalAlpha = 1
      }

      const artId = save.artifactId
      if (artId && save.artifacts?.[artId]?.awakened) {
        const sprite = img(ARTIFACT_ART[artId])
        const ang = t * 1.8
        const ox = cx + Math.cos(ang) * 52
        const oy = (ornate ? 128 : 86) + Math.sin(ang) * 16
        const size = ornate ? 36 : 28
        ctx.save()
        ctx.beginPath()
        ctx.roundRect(ox - size / 2, oy - size / 2, size, size, 6)
        ctx.clip()
        ctx.drawImage(sprite, ox - size / 2, oy - size / 2, size, size)
        ctx.restore()
      }

      if (!ornate) {
        ctx.fillStyle = '#f0d9a0'
        ctx.font = '600 11px "Noto Sans TC", sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(save.equipment.armor?.name ?? '青白劍衫', cx, 146)
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [engine, ornate])

  return <canvas ref={ref} className={`gear-preview ${ornate ? 'ornate-preview' : ''}`} width={w} height={h} aria-label="裝備外觀" />
}
