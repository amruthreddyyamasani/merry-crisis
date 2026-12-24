// Audio helper combining existing effects.mp3 with subtle procedural ice SFX.
// Strictly respects user mute state and degrades gracefully if audio is blocked.

const effects = new Audio('./effects.mp3')
let quiet = false
let soundTimer = 0
let audioCtx: AudioContext | null = null

export function isMuted(): boolean {
  return quiet
}

export function setMuted(next: boolean): void {
  quiet = next
  if (quiet) {
    clearTimeout(soundTimer)
    effects.pause()
  }
}

export function playEffect(index = 0): void {
  if (quiet) return
  clearTimeout(soundTimer)
  try {
    effects.volume = 0.23
    effects.currentTime = index
    effects.play().catch(() => {})
    soundTimer = window.setTimeout(() => effects.pause(), index === 6 || index === 7 ? 900 : 620)
  } catch {
    // Ignore autoplay/media errors
  }
}

function getCtx(): AudioContext | null {
  if (quiet || typeof window === 'undefined') return null
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      audioCtx = new Ctor()
    } catch {
      return null
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function playIceCrack(intensity = 0.5): void {
  const ctx = getCtx()
  if (!ctx) {
    playEffect(5)
    return
  }
  const now = ctx.currentTime
  const clamped = Math.max(0.2, Math.min(1, intensity))

  // Short crisp noise burst shaped like cracking ice
  const dur = 0.08 + clamped * 0.08
  const bufferSize = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.2)
    data[i] = (Math.random() * 2 - 1) * env * (i % 9 < 2 ? 1.2 : 0.7)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buf

  const hp = ctx.createBiquadFilter()
  hp.type = 'bandpass'
  hp.frequency.setValueAtTime(1900 + clamped * 1600, now)
  hp.Q.setValueAtTime(2.6, now)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.14 + clamped * 0.08, now)
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

  noise.connect(hp).connect(gain).connect(ctx.destination)
  noise.start(now)

  // Subtle crystalline ping
  const osc = ctx.createOscillator()
  osc.type = 'triangle'
  const baseFreq = 1280 + Math.random() * 480 + clamped * 400
  osc.frequency.setValueAtTime(baseFreq, now)
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.62, now + 0.07)

  const og = ctx.createGain()
  og.gain.setValueAtTime(0.045, now)
  og.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

  osc.connect(og).connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.09)
}

export function playIceShatter(big = false): void {
  const ctx = getCtx()
  playEffect(6)
  if (!ctx) return

  const now = ctx.currentTime
  const dur = big ? 0.55 : 0.42
  const bufferSize = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize
    const env = Math.pow(1 - t, 1.55)
    const pop = Math.random() > 0.992 ? 1.5 : 0.65
    data[i] = (Math.random() * 2 - 1) * env * pop
  }
  const src = ctx.createBufferSource()
  src.buffer = buf

  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.setValueAtTime(big ? 1100 : 1500, now)

  const g = ctx.createGain()
  g.gain.setValueAtTime(big ? 0.19 : 0.15, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + dur)
  src.connect(hp).connect(g).connect(ctx.destination)
  src.start(now)

  // Cascading glass/ice chimes (kept gentle & pleasant)
  const count = big ? 7 : 5
  for (let i = 0; i < count; i++) {
    const delay = i * 0.032 + Math.random() * 0.025
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    const f = 1400 + Math.random() * 1700
    osc.frequency.setValueAtTime(f, now + delay)
    osc.frequency.exponentialRampToValueAtTime(f * 0.84, now + delay + 0.16)

    const og = ctx.createGain()
    og.gain.setValueAtTime(0.001, now + delay)
    og.gain.linearRampToValueAtTime(0.036, now + delay + 0.012)
    og.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.19)

    osc.connect(og).connect(ctx.destination)
    osc.start(now + delay)
    osc.stop(now + delay + 0.21)
  }
}

export function playFrostSpray(): void {
  const ctx = getCtx()
  if (!ctx) {
    playEffect(4)
    return
  }
  const now = ctx.currentTime
  const dur = 0.45
  const bufferSize = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize
    const env = Math.sin(Math.PI * Math.min(1, t * 1.1)) * (1 - t * 0.3)
    data[i] = (Math.random() * 2 - 1) * env
  }
  const src = ctx.createBufferSource()
  src.buffer = buf

  const bp = ctx.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.setValueAtTime(3400, now)
  bp.frequency.linearRampToValueAtTime(2200, now + dur)
  bp.Q.setValueAtTime(1.1, now)

  const g = ctx.createGain()
  g.gain.setValueAtTime(0.09, now)
  g.gain.exponentialRampToValueAtTime(0.001, now + dur)

  src.connect(bp).connect(g).connect(ctx.destination)
  src.start(now)
}
