import { assetUrl } from './assets'
import { clamp } from './formulas'
import type { AppearanceTier } from './heroAppearance'
import manifestJson from './handpainted_anim_manifest.json'

export type HeroAnimState = 'idle' | 'run' | 'attack'

export interface AnimAnchor {
  x: number
  y: number
}

export interface HeroAnimClip {
  id: string
  kind: string
  tier: number
  file: string
  frameW: number
  frameH: number
  frames: number
  fps: number
  loop: boolean
  anchorX: number
  anchorY: number
}

export interface MountAnimClip extends HeroAnimClip {
  saddleAnchors: AnimAnchor[]
}

interface ManifestEntry {
  id: string
  kind: string
  tier: number
  file: string
  frameW: number
  frameH: number
  frames: number
  fps: number
  loop: boolean
  anchorX: number
  anchorY: number
  saddleAnchors?: AnimAnchor[]
}

interface HandpaintedManifest {
  riderSeat: {
    spriteWidth: number
    spriteHeight: number
    seatAnchorPx: [number, number]
  }
  entries: ManifestEntry[]
}

const manifest = manifestJson as unknown as HandpaintedManifest

export const RIDER_SEAT_PX = {
  x: manifest.riderSeat.seatAnchorPx[0],
  y: manifest.riderSeat.seatAnchorPx[1],
  w: manifest.riderSeat.spriteWidth,
  h: manifest.riderSeat.spriteHeight,
}

export const HERO_ANIM_CELL_H = 188
export const MOUNT_ANIM_CELL_H = 128
export const HERO_ATTACK_POSE_SEC = 8 / 15
export const HERO_IDLE_FPS = 8.5
export const HERO_RUN_FPS_MIN = 11
export const HERO_RUN_FPS_MAX = 13
export const HERO_ATTACK_FPS = 15
export const MOUNT_GALLOP_FPS_MIN = 10
export const MOUNT_GALLOP_FPS_MAX = 12
export const MOUNT_IDLE_FPS = 5.5

/** Native sheet facing. Heroes and riders face right; most mounts face left. */
export const HERO_NATIVE_FACES_LEFT = false
export const RIDER_NATIVE_FACES_LEFT = false
export const MOUNT_NATIVE_FACES_LEFT: readonly boolean[] = [true, true, true, false, true, true, true, true]

export const HANDPAINTED_ANIM_PATHS = [
  'anims/hero_tier0_idle.webp',
  'anims/hero_tier0_run.webp',
  'anims/hero_tier0_attack.webp',
  'anims/hero_tier1_idle.webp',
  'anims/hero_tier1_run.webp',
  'anims/hero_tier1_attack.webp',
  'anims/hero_tier2_idle.webp',
  'anims/hero_tier2_run.webp',
  'anims/hero_tier2_attack.webp',
  'anims/hero_tier3_idle.webp',
  'anims/hero_tier3_run.webp',
  'anims/hero_tier3_attack.webp',
  'anims/mount_anim_0.webp',
  'anims/mount_anim_1.webp',
  'anims/mount_anim_2.webp',
  'anims/mount_anim_3.webp',
  'anims/mount_anim_4.webp',
  'anims/mount_anim_5.webp',
  'anims/mount_anim_6.webp',
  'anims/mount_anim_7.webp',
] as const

export type HandpaintedAnimPath = (typeof HANDPAINTED_ANIM_PATHS)[number]

const heroClips = new Map<string, HeroAnimClip>()
const mountClips = new Map<number, MountAnimClip>()
const images = new Map<string, HTMLImageElement>()
let loadStarted = false
let loadPromise: Promise<void> | null = null

for (const entry of manifest.entries) {
  if (entry.kind === 'mount_anim') {
    mountClips.set(entry.tier, {
      ...entry,
      saddleAnchors: entry.saddleAnchors ?? [],
    })
  } else {
    heroClips.set(`${entry.tier}:${entry.kind.replace('hero_', '')}`, entry)
  }
}

export function heroAnimPath(tier: AppearanceTier, state: HeroAnimState): HandpaintedAnimPath {
  return `anims/hero_tier${tier}_${state}.webp`
}

export function mountAnimPath(tier: number): HandpaintedAnimPath {
  const i = Math.max(0, Math.min(7, Math.floor(tier)))
  return `anims/mount_anim_${i}.webp` as HandpaintedAnimPath
}

export function heroClip(tier: AppearanceTier, state: HeroAnimState): HeroAnimClip | null {
  return heroClips.get(`${tier}:${state}`) ?? null
}

export function mountClip(tier: number): MountAnimClip | null {
  return mountClips.get(Math.max(0, Math.min(7, Math.floor(tier)))) ?? null
}

export function mountFacesLeft(tier: number): boolean {
  return MOUNT_NATIVE_FACES_LEFT[Math.max(0, Math.min(7, Math.floor(tier)))] ?? true
}

export function shouldFlipSprite(nativeFacesLeft: boolean, faceRight: boolean): boolean {
  return nativeFacesLeft ? faceRight : !faceRight
}

function imageReady(image: HTMLImageElement | undefined): image is HTMLImageElement {
  return !!image && image.complete && image.naturalWidth > 0
}

export function getHandpaintedImage(path: string): HTMLImageElement | null {
  const image = images.get(path)
  return imageReady(image) ? image : null
}

export function heroAnimReady(tier: AppearanceTier, state: HeroAnimState): boolean {
  return getHandpaintedImage(heroAnimPath(tier, state)) !== null && heroClip(tier, state) !== null
}

export function mountAnimReady(tier: number): boolean {
  return getHandpaintedImage(mountAnimPath(tier)) !== null && mountClip(tier) !== null
}

function loadOne(path: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      images.set(path, img)
      resolve()
    }
    img.onerror = () => resolve()
    img.src = assetUrl(path)
  })
}

export function loadHandpaintedAnims(onItem?: () => void): Promise<void> {
  if (loadPromise) return loadPromise
  loadStarted = true
  loadPromise = Promise.all(
    HANDPAINTED_ANIM_PATHS.map(async (path) => {
      await loadOne(path)
      onItem?.()
    }),
  ).then(() => undefined)
  return loadPromise
}

export function handpaintedAnimsStarted(): boolean {
  return loadStarted
}

export function heroRunFps(speed: number): number {
  return clamp(HERO_RUN_FPS_MIN + Math.max(0, speed - 6) / 48, HERO_RUN_FPS_MIN, HERO_RUN_FPS_MAX)
}

export function mountGallopFps(speed: number): number {
  return clamp(MOUNT_GALLOP_FPS_MIN + Math.max(0, speed - 6) / 55, MOUNT_GALLOP_FPS_MIN, MOUNT_GALLOP_FPS_MAX)
}

export function loopFrame(time: number, fps: number, frames: number): number {
  if (frames <= 0) return 0
  return Math.floor(Math.max(0, time) * fps) % frames
}

export function attackFrame(attackAnim: number, frames: number): number {
  if (frames <= 0) return 0
  const pose = HERO_ATTACK_POSE_SEC
  const t = clamp(1 - attackAnim / pose, 0, 0.999)
  return Math.min(frames - 1, Math.floor(t * frames))
}

export function meanSaddle(clip: MountAnimClip): AnimAnchor {
  const n = clip.saddleAnchors.length || 1
  let x = 0
  let y = 0
  for (const p of clip.saddleAnchors) {
    x += p.x
    y += p.y
  }
  return { x: x / n, y: y / n }
}

export function saddleForFrame(clip: MountAnimClip, frame: number): AnimAnchor {
  const list = clip.saddleAnchors
  if (!list.length) return { x: clip.anchorX, y: clip.anchorY * 0.4 }
  const i = ((Math.floor(frame) % list.length) + list.length) % list.length
  const raw = list[i]!
  if (clip.tier !== 0 && clip.tier !== 1) return raw
  const mean = meanSaddle(clip)
  const blendedY = raw.y * 0.65 + mean.y * 0.35
  const maxDev = 12
  return {
    x: raw.x,
    y: clamp(blendedY, mean.y - maxDev, mean.y + maxDev),
  }
}

export function drawAnchoredFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  frame: number,
  clip: HeroAnimClip,
  x: number,
  y: number,
  scale: number,
  flip: boolean,
  flash = false,
  alpha = 1,
): void {
  const frames = Math.max(1, clip.frames)
  const index = ((Math.floor(frame) % frames) + frames) % frames
  ctx.save()
  ctx.translate(x, y)
  if (flip) ctx.scale(-1, 1)
  ctx.globalAlpha *= alpha
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  const dx = -clip.anchorX * scale
  const dy = -clip.anchorY * scale
  const dw = clip.frameW * scale
  const dh = clip.frameH * scale
  ctx.drawImage(image, index * clip.frameW, 0, clip.frameW, clip.frameH, dx, dy, dw, dh)
  if (flash) {
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha *= 0.28
    ctx.drawImage(image, index * clip.frameW, 0, clip.frameW, clip.frameH, dx, dy, dw, dh)
  }
  ctx.restore()
}

export function saddleWorld(
  clip: MountAnimClip,
  frame: number,
  x: number,
  y: number,
  scale: number,
  flip: boolean,
): AnimAnchor {
  const saddle = saddleForFrame(clip, frame)
  const lx = (saddle.x - clip.anchorX) * scale
  const ly = (saddle.y - clip.anchorY) * scale
  return {
    x: flip ? x - lx : x + lx,
    y: y + ly,
  }
}
