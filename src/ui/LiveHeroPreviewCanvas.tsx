import { useEffect, useRef, useState } from 'react'
import { assetUrl } from '../game/assets'
import { MOUNTS } from '../game/data'
import { gearFingerprint } from '../game/gearVisual'
import {
  appearanceCaption,
  appearanceTier,
  heroPosterPath,
  heroVideoPath,
  mountPosterPath,
  mountVideoPath,
} from '../game/heroAppearance'
import type { GameEngine } from '../game/engine'

interface Props {
  engine: GameEngine
  compact?: boolean
}

export function LiveHeroPreviewCanvas({ engine, compact = false }: Props) {
  const [mountedPreview, setMountedPreview] = useState(false)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const [shimmer, setShimmer] = useState(false)
  const lastGear = useRef('')
  const save = engine.save
  const canMount = !!save.mountUnlocked
  const mounted = mountedPreview && canMount
  const tier = appearanceTier(save)
  const videoSrc = assetUrl(mounted ? mountVideoPath(save.mountTier) : heroVideoPath(tier))
  const posterSrc = assetUrl(mounted ? mountPosterPath(save.mountTier) : heroPosterPath(tier))
  const mountName = MOUNTS[Math.max(0, Math.min(MOUNTS.length - 1, save.mountTier))]?.name ?? '坐騎'
  const caption = mounted ? `${mountName} · 騎乘` : appearanceCaption(save)
  const finger = gearFingerprint(save)
  const videoFailed = failedSrc === videoSrc

  useEffect(() => {
    if (!lastGear.current) {
      lastGear.current = finger
      return
    }
    if (lastGear.current === finger) return
    lastGear.current = finger
    setShimmer(true)
    const id = window.setTimeout(() => setShimmer(false), 560)
    return () => window.clearTimeout(id)
  }, [finger])

  return (
    <div
      className={`live-hero-preview ${compact ? 'compact' : ''} ${shimmer ? 'gear-shimmer' : ''}`}
      data-appearance-tier={tier}
      data-preview-mode={mounted ? 'mounted' : 'standing'}
    >
      <div className="hero-appearance-stage">
        {videoFailed ? (
          <img className="hero-appearance-media" src={posterSrc} alt={mounted ? '騎乘預覽' : '俠客全身像'} />
        ) : (
          <video
            key={videoSrc}
            className="hero-appearance-media"
            autoPlay
            loop
            muted
            playsInline
            poster={posterSrc}
            onError={() => setFailedSrc(videoSrc)}
          >
            <source src={videoSrc} type="video/mp4" />
          </video>
        )}
      </div>
      {!compact ? <p className="hero-appearance-caption">{caption}</p> : null}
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
