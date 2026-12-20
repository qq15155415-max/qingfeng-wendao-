function jitter(base: number, pct = 0.07): number {
  return base * (1 + (Math.random() * 2 - 1) * pct)
}

function gainJitter(base: number, pct = 0.12): number {
  return base * (1 + (Math.random() * 2 - 1) * pct)
}

export class GameAudio {
  private ctx: AudioContext | null = null
  private master: AudioNode | null = null
  private noiseShort: AudioBuffer | null = null
  private noiseLong: AudioBuffer | null = null
  muted = false

  setMuted(muted: boolean): void {
    this.muted = muted
  }

  unlock(): void {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') void ctx.resume()
  }

  private ensure(): AudioContext {
    if (!this.ctx) {
      const ctx = new AudioContext()
      const compressor = ctx.createDynamicsCompressor()
      compressor.threshold.value = -16
      compressor.knee.value = 10
      compressor.ratio.value = 5
      compressor.attack.value = 0.002
      compressor.release.value = 0.14
      const makeup = ctx.createGain()
      makeup.gain.value = 1.18
      compressor.connect(makeup)
      makeup.connect(ctx.destination)
      this.ctx = ctx
      this.master = compressor
      this.noiseShort = this.makeNoise(ctx, 0.22)
      this.noiseLong = this.makeNoise(ctx, 0.7)
    }
    return this.ctx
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
    this.playNoise(0.09, gainJitter(0.07), 'bandpass', jitter(1900, 0.06), jitter(420, 0.05), 1.35)
    this.playTone('sine', jitter(240, 0.05), jitter(90, 0.04), 0.07, gainJitter(0.018))
  }

  hit(): void {
    this.playNoise(0.025, gainJitter(0.09), 'highpass', jitter(2400, 0.08), jitter(1600, 0.06), 0.8)
    this.playTone('sine', jitter(165, 0.05), jitter(48, 0.04), 0.095, gainJitter(0.11), 0.002)
    this.metalRing(jitter(1860, 0.05), 0.1, gainJitter(0.028))
  }

  crit(): void {
    this.playNoise(0.03, gainJitter(0.11), 'highpass', jitter(2800, 0.07), jitter(1400, 0.05), 0.7)
    this.playTone('sine', jitter(130, 0.04), jitter(36, 0.03), 0.13, gainJitter(0.14), 0.002)
    this.metalRing(jitter(2480, 0.04), 0.16, gainJitter(0.04))
    this.playTone('triangle', jitter(920, 0.04), jitter(1480, 0.03), 0.12, gainJitter(0.03))
  }

  skill(slot = 0, shape = 'dash'): void {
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
    this.playNoise(0.18, gainJitter(0.055), 'bandpass', jitter(1200, 0.05), jitter(280, 0.05), 0.85, true)
    this.playTone('sine', jitter(420, 0.04), jitter(180, 0.04), 0.16, gainJitter(0.03))
    this.playNoise(0.08, gainJitter(0.03), 'highpass', jitter(1800, 0.06), jitter(900, 0.05), 0.7)
  }

  pickup(): void {
    this.clink(0.9)
  }

  loot(): void {
    this.clink(1)
  }

  private clink(scale: number): void {
    this.playTone('sine', jitter(1680 * scale, 0.04), jitter(1240 * scale, 0.03), 0.09, gainJitter(0.035), 0.001)
    this.playTone('triangle', jitter(2460 * scale, 0.03), jitter(1880 * scale, 0.03), 0.07, gainJitter(0.018), 0.001)
    this.playNoise(0.03, gainJitter(0.02), 'highpass', 3200, 1800, 0.8)
  }

  levelup(): void {
    this.playTone('sine', 392, 396, 0.14, 0.04)
    this.playTone('sine', 523, 528, 0.18, 0.035)
    this.playTone('triangle', 659, 662, 0.24, 0.03)
  }

  boss(): void {
    this.playTone('sine', 92, 48, 0.38, 0.08, 0.01)
    this.playNoise(0.28, 0.05, 'lowpass', 420, 140, 0.7, true)
  }

  ui(): void {
    this.playTone('sine', jitter(520, 0.03), jitter(480, 0.03), 0.05, 0.022)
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
