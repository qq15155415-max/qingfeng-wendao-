export class GameAudio {
  private ctx: AudioContext | null = null
  muted = false

  setMuted(muted: boolean): void {
    this.muted = muted
  }

  unlock(): void {
    const ctx = this.ensure()
    if (ctx.state === 'suspended') void ctx.resume()
  }

  private ensure(): AudioContext {
    if (!this.ctx) this.ctx = new AudioContext()
    return this.ctx
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType,
    gain = 0.05,
    slide = 0,
  ): void {
    if (this.muted) return
    const ctx = this.ensure()
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, ctx.currentTime)
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur)
    g.gain.setValueAtTime(gain, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + dur)
  }

  private noise(dur: number, gain = 0.04, hp = 800): void {
    if (this.muted) return
    const ctx = this.ensure()
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'highpass'
    filter.frequency.value = hp
    const g = ctx.createGain()
    g.gain.setValueAtTime(gain, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur)
    src.connect(filter)
    filter.connect(g)
    g.connect(ctx.destination)
    src.start()
  }

  slash(): void {
    this.noise(0.08, 0.05, 1200)
    this.tone(420, 0.09, 'sawtooth', 0.03, -180)
  }

  hit(): void {
    this.tone(140, 0.08, 'square', 0.04, -60)
  }

  crit(): void {
    this.tone(620, 0.12, 'triangle', 0.05, 240)
    this.noise(0.1, 0.04, 1800)
  }

  skill(): void {
    this.tone(280, 0.18, 'sine', 0.05, 320)
    this.noise(0.16, 0.03, 600)
  }

  qinggong(): void {
    this.tone(520, 0.2, 'sine', 0.04, 280)
    this.noise(0.18, 0.025, 400)
  }

  pickup(): void {
    this.tone(740, 0.08, 'triangle', 0.04, 160)
  }

  loot(): void {
    this.tone(520, 0.1, 'sine', 0.04, 220)
    this.tone(780, 0.14, 'triangle', 0.03, 80)
  }

  levelup(): void {
    this.tone(392, 0.12, 'triangle', 0.05)
    this.tone(523, 0.16, 'triangle', 0.045)
    this.tone(659, 0.22, 'sine', 0.04)
  }

  boss(): void {
    this.tone(90, 0.4, 'sawtooth', 0.06, -20)
    this.noise(0.3, 0.05, 200)
  }

  ui(): void {
    this.tone(480, 0.05, 'square', 0.025)
  }

  combo(): void {
    this.tone(330, 0.1, 'triangle', 0.04, 80)
    this.tone(494, 0.16, 'sine', 0.04, 120)
  }

  fail(): void {
    this.tone(180, 0.16, 'square', 0.04, -50)
  }

  success(): void {
    this.tone(523, 0.12, 'triangle', 0.045, 80)
    this.tone(784, 0.18, 'sine', 0.035)
  }
}
