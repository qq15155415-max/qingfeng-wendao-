function jitter(base: number, pct = 0.07): number {
  return base * (1 + (Math.random() * 2 - 1) * pct)
}

function gainJitter(base: number, pct = 0.12): number {
  return base * (1 + (Math.random() * 2 - 1) * pct)
}

function randRange(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function pickCycle<T>(items: readonly T[], last: number): { item: T; index: number } {
  if (items.length <= 1) return { item: items[0]!, index: 0 }
  let index = Math.floor(Math.random() * items.length)
  if (index === last) index = (index + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length
  return { item: items[index]!, index }
}

const SFX_FILES = [
  'sword_swing_1.mp3',
  'sword_swing_2.mp3',
  'sword_swing_3.mp3',
  'sword_hit_1.mp3',
  'sword_hit_2.mp3',
  'sword_hit_3.mp3',
  'sword_crit.mp3',
  'skill_slash.mp3',
  'skill_ultimate.mp3',
  'qinggong_leap.mp3',
  'mob_death.mp3',
  'loot_drop.mp3',
  'level_up.mp3',
  'quest_complete.mp3',
  'mount_advance.mp3',
  'meridian_breakthrough.mp3',
  'gear_enhance.mp3',
  'skill_learn.mp3',
  'equip_gear.mp3',
  'ui_click.mp3',
] as const

type SfxFile = (typeof SFX_FILES)[number]

const SWING_FILES = ['sword_swing_1.mp3', 'sword_swing_2.mp3', 'sword_swing_3.mp3'] as const
const HIT_FILES = ['sword_hit_1.mp3', 'sword_hit_2.mp3', 'sword_hit_3.mp3'] as const

const FALLBACK_MS = 200
const HIT_MIN_INTERVAL_MS = 55
const HIT_MAX_VOICES = 4
const DEATH_MIN_INTERVAL_MS = 90
const LOOT_MIN_INTERVAL_MS = 80
const UI_CLICK_MIN_INTERVAL_MS = 70
const SYSTEM_MIN_INTERVAL_MS = 120

const SKILL_SLASH_PITCH = [0.96, 1.0, 1.05] as const
const SKILL_ULT_PITCH = [0.97, 1.04] as const

const POLISH_SFX = ['sfx_sword_clash.mp3', 'sfx_gong.mp3', 'sfx_guzheng_chime.mp3', 'sfx_gallop.mp3'] as const
type PolishSfx = (typeof POLISH_SFX)[number]

type BgmScene = 'town' | 'battle'

function assetBase(): string {
  const base = import.meta.env.BASE_URL || './'
  return base.endsWith('/') ? base : `${base}/`
}

function sfxUrl(file: SfxFile): string {
  return assetBase() + 'assets/sfx/' + file
}

function polishUrl(file: PolishSfx): string {
  return assetBase() + 'assets/polish/sfx/' + file
}

function bgmUrl(scene: BgmScene): string {
  return assetBase() + (scene === 'town' ? 'assets/polish/bgm/bgm_town.mp3' : 'assets/polish/bgm/bgm_battle.mp3')
}

function ignorePlay(play: Promise<void> | undefined): void {
  if (play) void play.catch(() => undefined)
}

let sharedUnlockCtx: AudioContext | null = null

export function unlockBrowserAudio(): void {
  try {
    const Ctx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctx) return
    if (!sharedUnlockCtx) sharedUnlockCtx = new Ctx()
    if (sharedUnlockCtx.state === 'suspended') void sharedUnlockCtx.resume().catch(() => undefined)
    const buffer = sharedUnlockCtx.createBuffer(1, 1, 22050)
    const src = sharedUnlockCtx.createBufferSource()
    src.buffer = buffer
    src.connect(sharedUnlockCtx.destination)
    src.start(0)
  } catch {
    // Autoplay policies differ; later taps retry unlock.
  }
  try {
    const silent = new Audio(
      'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=',
    )
    silent.volume = 0.01
    ignorePlay(silent.play())
  } catch {
    // HTMLAudio unlock is best-effort on first gesture.
  }
}

export class GameAudio {
  private ctx: AudioContext | null = null
  private master: AudioNode | null = null
  private masterGain: GainNode | null = null
  private noiseShort: AudioBuffer | null = null
  private noiseLong: AudioBuffer | null = null
  private buffers = new Map<SfxFile, AudioBuffer>()
  private polishBuffers = new Map<PolishSfx, AudioBuffer>()
  private loadPromise: Promise<void> | null = null
  private loadStartedAt = 0
  private lastSwing = -1
  private lastHit = -1
  private lastHitAt = 0
  private hitVoices = 0
  private lastDeathAt = 0
  private lastLootAt = 0
  private lastUiAt = 0
  private lastSystemAt = 0
  private lastClashAt = 0
  private lastGongAt = 0
  private lastChimeAt = 0
  private townBgm: HTMLAudioElement | null = null
  private battleBgm: HTMLAudioElement | null = null
  private townVol = 0
  private battleVol = 0
  private scene: BgmScene = 'town'
  private gallopSrc: AudioBufferSourceNode | null = null
  private gallopGain: GainNode | null = null
  private gallopOn = false
  muted = false
  volume = 1

  setMuted(muted: boolean): void {
    this.muted = muted
    this.applyMasterGain()
    this.applyBgmVolumes()
    if (muted) this.stopGallop()
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume))
    this.applyMasterGain()
    this.applyBgmVolumes()
  }

  unlock(): void {
    unlockBrowserAudio()
    const ctx = this.ensure()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
    this.preload()
    this.ensureBgm()
    this.syncBgmPlayback()
  }

  tick(dt: number): void {
    const speed = 1.6
    const townTarget = !this.muted && this.scene === 'town' ? 0.42 * this.volume : 0
    const battleTarget = !this.muted && this.scene === 'battle' ? 0.4 * this.volume : 0
    this.townVol += (townTarget - this.townVol) * Math.min(1, dt * speed * 4)
    this.battleVol += (battleTarget - this.battleVol) * Math.min(1, dt * speed * 4)
    if (Math.abs(this.townVol - townTarget) < 0.01) this.townVol = townTarget
    if (Math.abs(this.battleVol - battleTarget) < 0.01) this.battleVol = battleTarget
    this.applyBgmVolumes()
    this.syncBgmPlayback()
  }

  setScene(scene: BgmScene): void {
    this.scene = scene
    this.ensureBgm()
  }

  setGallop(active: boolean): void {
    if (!active || this.muted || this.volume <= 0.01) {
      this.stopGallop()
      return
    }
    if (this.gallopOn) return
    this.startGallop()
  }

  clash(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastClashAt < 48) return
    this.lastClashAt = nowMs
    this.playPolish('sfx_sword_clash.mp3', randRange(0.94, 1.06), gainJitter(0.5, 0.06))
  }

  gong(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastGongAt < 280) return
    this.lastGongAt = nowMs
    this.playPolish('sfx_gong.mp3', randRange(0.97, 1.03), gainJitter(0.62, 0.04))
  }

  chime(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastChimeAt < 90) return
    this.lastChimeAt = nowMs
    this.playPolish('sfx_guzheng_chime.mp3', randRange(0.96, 1.05), gainJitter(0.46, 0.05))
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const ctx = new AudioContext()
      const masterGain = ctx.createGain()
      masterGain.gain.value = this.muted ? 0 : this.volume
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -16
      compressor.knee.value = 10
      compressor.ratio.value = 5
      compressor.attack.value = 0.002
      compressor.release.value = 0.14
      const makeup = ctx.createGain()
      makeup.gain.value = 1.18
      masterGain.connect(compressor)
      compressor.connect(makeup)
      makeup.connect(ctx.destination)
      this.ctx = ctx
      this.masterGain = masterGain
      this.master = masterGain
      this.noiseShort = this.makeNoise(ctx, 0.22)
      this.noiseLong = this.makeNoise(ctx, 0.7)
      this.preload()
    }
    return this.ctx
  }

  private applyMasterGain(): void {
    if (!this.masterGain) return
    this.masterGain.gain.value = this.muted ? 0 : this.volume
  }

  private preload(): void {
    if (this.loadPromise) return
    const ctx = this.ensure()
    this.loadStartedAt = performance.now()
    this.loadPromise = Promise.all([
      ...SFX_FILES.map(async (file) => {
        try {
          const res = await fetch(sfxUrl(file))
          if (!res.ok) return
          const data = await res.arrayBuffer()
          const buffer = await ctx.decodeAudioData(data.slice(0))
          this.buffers.set(file, buffer)
        } catch {
          // Missing or undecodable clips stay unloaded; combat falls back only briefly.
        }
      }),
      ...POLISH_SFX.map(async (file) => {
        try {
          const res = await fetch(polishUrl(file))
          if (!res.ok) return
          const data = await res.arrayBuffer()
          const buffer = await ctx.decodeAudioData(data.slice(0))
          this.polishBuffers.set(file, buffer)
        } catch {
          // Polish clips are optional overlays on the existing recorded SFX.
        }
      }),
    ]).then(() => undefined)
  }

  private playPolish(file: PolishSfx, rate: number, peak: number): boolean {
    if (this.muted) return true
    this.preload()
    const buffer = this.polishBuffers.get(file)
    if (!buffer) return false
    const ctx = this.ensure()
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.playbackRate.value = rate
    const g = ctx.createGain()
    g.gain.value = peak
    src.connect(g)
    g.connect(this.out())
    src.start()
    return true
  }

  private ensureBgm(): void {
    if (typeof Audio === 'undefined') return
    if (!this.townBgm) {
      this.townBgm = new Audio(bgmUrl('town'))
      this.townBgm.loop = true
      this.townBgm.preload = 'auto'
      this.townBgm.volume = 0
    }
    if (!this.battleBgm) {
      this.battleBgm = new Audio(bgmUrl('battle'))
      this.battleBgm.loop = true
      this.battleBgm.preload = 'auto'
      this.battleBgm.volume = 0
    }
  }

  private applyBgmVolumes(): void {
    if (this.townBgm) this.townBgm.volume = Math.max(0, Math.min(1, this.townVol))
    if (this.battleBgm) this.battleBgm.volume = Math.max(0, Math.min(1, this.battleVol))
  }

  private syncBgmPlayback(): void {
    if (this.muted || this.volume <= 0.01) {
      this.townBgm?.pause()
      this.battleBgm?.pause()
      return
    }
    if (this.townVol > 0.01 && this.townBgm?.paused) ignorePlay(this.townBgm.play())
    if (this.battleVol > 0.01 && this.battleBgm?.paused) ignorePlay(this.battleBgm.play())
    if (this.townVol <= 0.01) this.townBgm?.pause()
    if (this.battleVol <= 0.01) this.battleBgm?.pause()
  }

  private startGallop(): void {
    const buffer = this.polishBuffers.get('sfx_gallop.mp3')
    if (!buffer) {
      this.preload()
      return
    }
    const ctx = this.ensure()
    this.stopGallop()
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    const g = ctx.createGain()
    g.gain.value = 0.28
    src.connect(g)
    g.connect(this.out())
    src.start()
    this.gallopSrc = src
    this.gallopGain = g
    this.gallopOn = true
  }

  private stopGallop(): void {
    if (this.gallopSrc) {
      try {
        this.gallopSrc.stop()
      } catch {
        // Already stopped.
      }
      this.gallopSrc.disconnect()
    }
    this.gallopGain?.disconnect()
    this.gallopSrc = null
    this.gallopGain = null
    this.gallopOn = false
  }

  private makeNoise(ctx: AudioContext, seconds: number): AudioBuffer {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1
      last = last * 0.72 + white * 0.28
      data[i] = last
    }
    return buffer
  }

  private out(): AudioNode {
    this.ensure()
    return this.master ?? this.ctx!.destination
  }

  private allowFallback(): boolean {
    if (this.loadStartedAt === 0) return true
    return performance.now() - this.loadStartedAt < FALLBACK_MS
  }

  private playSample(file: SfxFile, rate: number, peak: number, onEnded?: () => void): boolean {
    if (this.muted) return true
    this.preload()
    const buffer = this.buffers.get(file)
    if (!buffer) return false
    const ctx = this.ensure()
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.playbackRate.value = rate
    const g = ctx.createGain()
    g.gain.value = peak
    src.connect(g)
    g.connect(this.out())
    if (onEnded) src.onended = onEnded
    src.start()
    return true
  }

  private env(gain: GainNode, peak: number, attack: number, dur: number, now: number): void {
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  }

  private playNoise(
    dur: number,
    peak: number,
    filterType: BiquadFilterType,
    freqStart: number,
    freqEnd: number,
    q = 1.1,
    long = false,
  ): void {
    if (this.muted) return
    const ctx = this.ensure()
    const src = ctx.createBufferSource()
    src.buffer = long ? this.noiseLong : this.noiseShort
    src.playbackRate.value = jitter(1, 0.08)
    const filter = ctx.createBiquadFilter()
    filter.type = filterType
    filter.Q.value = q
    const now = ctx.currentTime
    filter.frequency.setValueAtTime(Math.max(40, freqStart), now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur)
    const g = ctx.createGain()
    this.env(g, peak, 0.006, dur, now)
    src.connect(filter)
    filter.connect(g)
    g.connect(this.out())
    src.start(now)
    src.stop(now + dur + 0.02)
  }

  private playTone(
    type: OscillatorType,
    freqStart: number,
    freqEnd: number,
    dur: number,
    peak: number,
    attack = 0.004,
  ): void {
    if (this.muted) return
    const ctx = this.ensure()
    const osc = ctx.createOscillator()
    osc.type = type
    const now = ctx.currentTime
    osc.frequency.setValueAtTime(Math.max(30, freqStart), now)
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + dur)
    const g = ctx.createGain()
    this.env(g, peak, attack, dur, now)
    osc.connect(g)
    g.connect(this.out())
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  private metalRing(base: number, dur: number, peak: number): void {
    this.playTone('sine', jitter(base, 0.04), jitter(base * 0.92, 0.03), dur, peak, 0.002)
    this.playTone('triangle', jitter(base * 1.51, 0.03), jitter(base * 1.38, 0.03), dur * 0.82, peak * 0.45, 0.002)
    this.playTone('sine', jitter(base * 2.17, 0.025), jitter(base * 1.9, 0.03), dur * 0.62, peak * 0.22, 0.001)
  }

  slash(): void {
    if (this.muted) return
    const picked = pickCycle(SWING_FILES, this.lastSwing)
    this.lastSwing = picked.index
    if (this.playSample(picked.item, randRange(0.94, 1.07), gainJitter(0.52, 0.06))) return
    if (!this.allowFallback()) return
    this.playNoise(0.09, gainJitter(0.07), 'bandpass', jitter(1900, 0.06), jitter(420, 0.05), 1.35)
    this.playTone('sine', jitter(240, 0.05), jitter(90, 0.04), 0.07, gainJitter(0.018))
  }

  hit(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastHitAt < HIT_MIN_INTERVAL_MS) return
    if (this.hitVoices >= HIT_MAX_VOICES) return
    this.lastHitAt = nowMs
    this.clash()
    const picked = pickCycle(HIT_FILES, this.lastHit)
    this.lastHit = picked.index
    this.hitVoices += 1
    const played = this.playSample(picked.item, randRange(0.93, 1.08), gainJitter(0.46, 0.06), () => {
      this.hitVoices = Math.max(0, this.hitVoices - 1)
    })
    if (played) return
    this.hitVoices = Math.max(0, this.hitVoices - 1)
    if (!this.allowFallback()) return
    this.playNoise(0.025, gainJitter(0.09), 'highpass', jitter(2400, 0.08), jitter(1600, 0.06), 0.8)
    this.playTone('sine', jitter(165, 0.05), jitter(48, 0.04), 0.095, gainJitter(0.11), 0.002)
    this.metalRing(jitter(1860, 0.05), 0.1, gainJitter(0.028))
  }

  crit(): void {
    if (this.muted) return
    this.clash()
    if (this.playSample('sword_crit.mp3', randRange(0.95, 1.05), gainJitter(0.58, 0.05))) return
    if (!this.allowFallback()) return
    this.playNoise(0.03, gainJitter(0.11), 'highpass', jitter(2800, 0.07), jitter(1400, 0.05), 0.7)
    this.playTone('sine', jitter(130, 0.04), jitter(36, 0.03), 0.13, gainJitter(0.14), 0.002)
    this.metalRing(jitter(2480, 0.04), 0.16, gainJitter(0.04))
    this.playTone('triangle', jitter(920, 0.04), jitter(1480, 0.03), 0.12, gainJitter(0.03))
  }

  skill(slot = 0, shape = 'dash'): void {
    if (this.muted) return
    const heavy = slot >= 3
    if (heavy) {
      const pitch = SKILL_ULT_PITCH[Math.min(1, Math.max(0, slot - 3))] ?? 1
      if (this.playSample('skill_ultimate.mp3', pitch * randRange(0.985, 1.015), gainJitter(0.62, 0.05))) return
    } else {
      const pitch = SKILL_SLASH_PITCH[Math.min(2, Math.max(0, slot))] ?? 1
      if (this.playSample('skill_slash.mp3', pitch * randRange(0.985, 1.015), gainJitter(0.58, 0.05))) return
    }
    if (!this.allowFallback()) return
    this.skillFallback(slot, shape)
  }

  private skillFallback(slot: number, shape: string): void {
    const heavy = shape === 'nova' || shape === 'rain' || shape === 'cone' || slot >= 3
    if (slot <= 0 || shape === 'dash') {
      this.playNoise(0.12, gainJitter(0.075), 'bandpass', jitter(1600, 0.05), jitter(380, 0.05), 1.2)
      this.playTone('sine', jitter(210, 0.04), jitter(70, 0.04), 0.11, gainJitter(0.05))
    } else if (slot === 1 || shape === 'line') {
      this.playNoise(0.16, gainJitter(0.07), 'bandpass', jitter(2200, 0.05), jitter(520, 0.04), 1.6, true)
      this.playTone('sine', jitter(340, 0.04), jitter(110, 0.04), 0.14, gainJitter(0.04))
      this.metalRing(jitter(1640, 0.04), 0.12, gainJitter(0.02))
    } else if (slot === 2 || shape === 'blink') {
      this.playNoise(0.1, gainJitter(0.08), 'bandpass', jitter(1400, 0.05), jitter(300, 0.05), 1.1)
      this.playTone('sine', jitter(180, 0.04), jitter(52, 0.03), 0.14, gainJitter(0.08))
    } else if (slot === 3) {
      this.playNoise(0.14, gainJitter(0.075), 'bandpass', jitter(1750, 0.05), jitter(340, 0.04), 1.3, true)
      this.playTone('sine', jitter(250, 0.04), jitter(72, 0.03), 0.13, gainJitter(0.06))
      this.metalRing(jitter(1980, 0.04), 0.11, gainJitter(0.02))
    } else if (heavy || slot >= 4) {
      this.playNoise(0.18, gainJitter(0.085), 'bandpass', jitter(980, 0.05), jitter(220, 0.04), 0.9, true)
      this.playTone('sine', jitter(120, 0.04), jitter(38, 0.03), 0.18, gainJitter(0.1))
      this.metalRing(jitter(1320, 0.04), 0.14, gainJitter(0.024))
    } else {
      this.playNoise(0.14, gainJitter(0.07), 'bandpass', jitter(1500, 0.05), jitter(360, 0.04), 1.25, true)
      this.playTone('sine', jitter(200, 0.04), jitter(64, 0.04), 0.13, gainJitter(0.06))
    }
    if (shape === 'shield') {
      this.playTone('sine', jitter(280, 0.03), jitter(160, 0.03), 0.2, gainJitter(0.035))
    }
  }

  qinggong(): void {
    if (this.muted) return
    if (this.playSample('qinggong_leap.mp3', randRange(0.97, 1.04), gainJitter(0.54, 0.05))) return
    if (!this.allowFallback()) return
    this.playNoise(0.18, gainJitter(0.055), 'bandpass', jitter(1200, 0.05), jitter(280, 0.05), 0.85, true)
    this.playTone('sine', jitter(420, 0.04), jitter(180, 0.04), 0.16, gainJitter(0.03))
    this.playNoise(0.08, gainJitter(0.03), 'highpass', jitter(1800, 0.06), jitter(900, 0.05), 0.7)
  }

  death(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastDeathAt < DEATH_MIN_INTERVAL_MS) return
    this.lastDeathAt = nowMs
    if (this.playSample('mob_death.mp3', randRange(0.95, 1.06), gainJitter(0.5, 0.05))) return
    if (!this.allowFallback()) return
    this.playTone('sine', jitter(180, 0.05), jitter(70, 0.04), 0.16, gainJitter(0.05), 0.003)
    this.playNoise(0.12, gainJitter(0.04), 'lowpass', jitter(900, 0.06), jitter(220, 0.05), 0.8)
  }

  pickup(): void {
    this.playLoot(0.92)
  }

  loot(): void {
    this.playLoot(1)
  }

  private playLoot(scale: number): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastLootAt < LOOT_MIN_INTERVAL_MS) return
    this.lastLootAt = nowMs
    if (this.playSample('loot_drop.mp3', randRange(0.96, 1.05) * scale, gainJitter(0.48, 0.05))) return
    if (!this.allowFallback()) return
    this.clink(scale)
  }

  private clink(scale: number): void {
    this.playTone('sine', jitter(1680 * scale, 0.04), jitter(1240 * scale, 0.03), 0.09, gainJitter(0.035), 0.001)
    this.playTone('triangle', jitter(2460 * scale, 0.03), jitter(1880 * scale, 0.03), 0.07, gainJitter(0.018), 0.001)
    this.playNoise(0.03, gainJitter(0.02), 'highpass', 3200, 1800, 0.8)
  }

  private playSystem(file: SfxFile, peak: number, rate = 1): boolean {
    if (this.muted) return true
    const nowMs = performance.now()
    if (nowMs - this.lastSystemAt < SYSTEM_MIN_INTERVAL_MS) return true
    this.lastSystemAt = nowMs
    return this.playSample(file, rate * randRange(0.985, 1.02), gainJitter(peak, 0.04))
  }

  levelup(): void {
    this.gong()
    if (this.playSystem('level_up.mp3', 0.62)) return
    if (!this.allowFallback()) return
    this.playTone('sine', 392, 396, 0.14, 0.04)
    this.playTone('sine', 523, 528, 0.18, 0.035)
    this.playTone('triangle', 659, 662, 0.24, 0.03)
  }

  questComplete(): void {
    if (this.playSystem('quest_complete.mp3', 0.58)) return
    this.success()
  }

  mountAdvance(): void {
    if (this.playSystem('mount_advance.mp3', 0.56)) return
    this.success()
  }

  meridianBreakthrough(): void {
    this.chime()
    if (this.playSystem('meridian_breakthrough.mp3', 0.58)) return
    this.success()
  }

  gearEnhance(): void {
    this.chime()
    if (this.playSystem('gear_enhance.mp3', 0.55)) return
    this.success()
  }

  skillLearn(): void {
    this.chime()
    if (this.playSystem('skill_learn.mp3', 0.56)) return
    this.success()
  }

  equipGear(): void {
    this.chime()
    if (this.playSystem('equip_gear.mp3', 0.5)) return
    this.ui()
  }

  boss(): void {
    this.gong()
    this.playTone('sine', 92, 48, 0.38, 0.08, 0.01)
    this.playNoise(0.28, 0.05, 'lowpass', 420, 140, 0.7, true)
  }

  ui(): void {
    if (this.muted) return
    const nowMs = performance.now()
    if (nowMs - this.lastUiAt < UI_CLICK_MIN_INTERVAL_MS) return
    this.lastUiAt = nowMs
    if (this.playSample('ui_click.mp3', randRange(0.97, 1.04), gainJitter(0.34, 0.05))) return
    if (!this.allowFallback()) return
    this.playTone('sine', jitter(520, 0.03), jitter(480, 0.03), 0.05, 0.022)
  }

  highlight(): void {
    this.chime()
  }

  combo(): void {
    this.playTone('sine', 330, 392, 0.1, 0.035)
    this.playTone('triangle', 494, 587, 0.16, 0.03)
    this.metalRing(1760, 0.1, 0.016)
  }

  fail(): void {
    this.playTone('sine', 196, 140, 0.16, 0.035)
  }

  success(): void {
    this.playTone('sine', 523, 587, 0.12, 0.035)
    this.playTone('triangle', 784, 830, 0.16, 0.028)
  }
}
