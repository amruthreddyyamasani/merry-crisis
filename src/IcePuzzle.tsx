import React, { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import type { ElfExpr } from './art'
import { playEffect, playFrostSpray, playIceCrack, playIceShatter } from './sound'

export interface GaryIceState {
  action: 'idle' | 'walk' | 'spray' | 'proud' | 'sputter'
  expr: ElfExpr
  helmet: boolean
  spray: boolean
  spraying: boolean
}

interface IcePuzzleProps {
  hintLevel: number
  reduced: boolean
  say: (text: string, ms?: number) => void
  onGaryState: (state: GaryIceState) => void
  onComplete: () => void
  onJolt: (strength: number, shatter?: boolean) => void
}

interface CrackItem {
  id: number
  x: number
  y: number
  d: string
  length: number
  life: number // 1 = full crack, 0 = completely healed
  layer: 1 | 2
  el?: SVGPathElement | null
  glowEl?: SVGPathElement | null
}

interface Shard {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  size: number
  alpha: number
  color: string
  kind: 'shard' | 'dust' | 'mist'
}

interface FrostBloom {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  seed: number
  fromSpray?: boolean
}

const W = 660
const H = 470
const MAX_CRACKS = 24

const AMBIENT_LINES = [
  "You're doing great. Probably.",
  'Interesting technique.',
  'Have you tried turning winter off?',
]

const REPAIR_START_LINES = [
  'Hold on, let me fix that.',
  'Tiny hairline crack there.',
]

const REPAIR_END_LINES = [
  'Oh look, it healed!',
  'Good as new. Mostly.',
]

function buildBranchingCrack(cx: number, cy: number, branches: number, scale: number): { d: string; approxLen: number } {
  let d = ''
  let approxLen = 0
  for (let i = 0; i < branches; i++) {
    const baseAngle = (i / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.52
    let x = cx
    let y = cy
    const segs = 2 + Math.floor(Math.random() * 2)
    let angle = baseAngle
    d += `M${x.toFixed(1)} ${y.toFixed(1)}`
    for (let s = 0; s < segs; s++) {
      const len = (24 + Math.random() * 44) * scale * (1 - s * 0.16)
      angle += (Math.random() - 0.5) * 0.65
      const nx = Math.max(-10, Math.min(W + 10, x + Math.cos(angle) * len))
      const ny = Math.max(-10, Math.min(H + 10, y + Math.sin(angle) * len))
      d += `L${nx.toFixed(1)} ${ny.toFixed(1)}`
      approxLen += len
      // Side twig for organic crystalline look
      if (s === 0 && Math.random() < 0.78) {
        const twigAngle = angle + (Math.random() < 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.45)
        const twigLen = (16 + Math.random() * 28) * scale
        const tx = nx + Math.cos(twigAngle) * twigLen
        const ty = ny + Math.sin(twigAngle) * twigLen
        d += `M${nx.toFixed(1)} ${ny.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${nx.toFixed(1)} ${ny.toFixed(1)}`
        approxLen += twigLen
      }
      x = nx
      y = ny
    }
  }
  return { d, approxLen }
}

function drawFrostFern(ctx: CanvasRenderingContext2D, b: FrostBloom) {
  const r = b.radius
  if (r < 4 || b.alpha <= 0.01) return
  ctx.save()
  ctx.translate(b.x, b.y)
  const grad = ctx.createRadialGradient(0, 0, r * 0.08, 0, 0, r)
  if (b.fromSpray) {
    grad.addColorStop(0, `rgba(235, 251, 255, ${b.alpha * 0.78})`)
    grad.addColorStop(0.55, `rgba(186, 232, 248, ${b.alpha * 0.48})`)
    grad.addColorStop(1, 'rgba(186, 232, 248, 0)')
  } else {
    grad.addColorStop(0, `rgba(244, 253, 255, ${b.alpha * 0.62})`)
    grad.addColorStop(0.6, `rgba(205, 238, 248, ${b.alpha * 0.34})`)
    grad.addColorStop(1, 'rgba(205, 238, 248, 0)')
  }
  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()

  // Delicate crystalline spokes
  ctx.strokeStyle = `rgba(255, 255, 255, ${b.alpha * 0.55})`
  ctx.lineWidth = 1.4
  const spokes = 6
  for (let i = 0; i < spokes; i++) {
    const a = b.seed + (i / spokes) * Math.PI * 2
    const len = r * 0.78
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len)
    const mid = len * 0.55
    const mx = Math.cos(a) * mid
    const my = Math.sin(a) * mid
    ctx.moveTo(mx, my)
    ctx.lineTo(mx + Math.cos(a + 0.65) * (len * 0.28), my + Math.sin(a + 0.65) * (len * 0.28))
    ctx.moveTo(mx, my)
    ctx.lineTo(mx + Math.cos(a - 0.65) * (len * 0.28), my + Math.sin(a - 0.65) * (len * 0.28))
    ctx.stroke()
  }
  ctx.restore()
}

export default function IcePuzzle({
  hintLevel,
  reduced,
  say,
  onGaryState,
  onComplete,
  onJolt,
}: IcePuzzleProps) {
  const [layer, setLayer] = useState<1 | 2>(1)
  const [displayDmg, setDisplayDmg] = useState(0)
  const [phase, setPhase] = useState<'active' | 'fake-shatter' | 'layer2-intro' | 'confirm' | 'ready-final' | 'broken'>('active')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [frostBadge, setFrostBadge] = useState(false)

  const blockRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const confirmBtnRef = useRef<HTMLButtonElement>(null)

  const layerRef = useRef<1 | 2>(1)
  const dmgRef = useRef(0)
  const lastDisplayRef = useRef(0)
  const lastTapRef = useRef(performance.now())
  const lastHealSayRef = useRef(0)
  const healedSinceTapRef = useRef(0)
  const struggleRef = useRef(0)
  const repairsDoneRef = useRef(0)
  const lastRepairEndRef = useRef(0)
  const sprayingRef = useRef(false)
  const sputteredRef = useRef(false)
  const fakeVictoryDoneRef = useRef(false)
  const confirmedFinalRef = useRef(false)
  const confirmOpenRef = useRef(false)
  const repairTimersRef = useRef<number[]>([])
  const lockedRef = useRef(false)
  const brokenRef = useRef(false)
  const tapCountRef = useRef(0)
  const ambientIdxRef = useRef(0)
  const lastAmbientRef = useRef(0)
  const crackIdRef = useRef(0)
  const cracksRef = useRef<CrackItem[]>([])
  const shardsRef = useRef<Shard[]>([])
  const bloomsRef = useRef<FrostBloom[]>([])
  const frostWashRef = useRef(0.18)
  const timersRef = useRef<number[]>([])
  const rafRef = useRef(0)
  const prevTimeRef = useRef(0)
  const hintLevelRef = useRef(hintLevel)
  const helmetRef = useRef(false)
  const lastGaryExprRef = useRef<ElfExpr>('neutral')

  const schedule = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, ms)
    timersRef.current.push(id)
    return id
  }, [])

  const pushGary = useCallback(
    (next: GaryIceState) => {
      helmetRef.current = next.helmet
      lastGaryExprRef.current = next.expr
      onGaryState(next)
    },
    [onGaryState],
  )

  const scheduleRepair = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      repairTimersRef.current = repairTimersRef.current.filter((t) => t !== id)
      timersRef.current = timersRef.current.filter((t) => t !== id)
      fn()
    }, ms)
    repairTimersRef.current.push(id)
    timersRef.current.push(id)
    return id
  }, [])

  const cancelRepairTimers = useCallback(() => {
    repairTimersRef.current.forEach(clearTimeout)
    repairTimersRef.current = []
  }, [])

  // Sync confirmOpen ref so rAF healing loop always reads live value
  useEffect(() => {
    confirmOpenRef.current = confirmOpen
  }, [confirmOpen])

  // Boost struggle slightly when player asks for second hint (assisted completion path)
  useEffect(() => {
    hintLevelRef.current = hintLevel
    if (hintLevel >= 2) {
      struggleRef.current = Math.max(struggleRef.current, 4.5)
    }
  }, [hintLevel])

  // Focus confirm button for keyboard accessibility
  useEffect(() => {
    if (confirmOpen) {
      window.setTimeout(() => confirmBtnRef.current?.focus(), 40)
    }
  }, [confirmOpen])

  const syncDamageDisplay = useCallback((value: number) => {
    const rounded = Math.max(0, Math.min(100, Math.round(value)))
    if (rounded !== lastDisplayRef.current) {
      lastDisplayRef.current = rounded
      setDisplayDmg(rounded)
    }
  }, [])

  const spawnImpactParticles = useCallback(
    (x: number, y: number, count: number, power = 1, kind: 'tap' | 'shatter' = 'tap') => {
      if (reduced && kind === 'tap') return
      const actual = reduced ? Math.ceil(count * 0.35) : count
      for (let i = 0; i < actual; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = (kind === 'shatter' ? 140 + Math.random() * 340 : 60 + Math.random() * 190) * power
        const isDust = kind === 'tap' ? i % 3 === 0 : i % 4 === 0
        shardsRef.current.push({
          x: x + (Math.random() - 0.5) * (kind === 'shatter' ? 40 : 12),
          y: y + (Math.random() - 0.5) * (kind === 'shatter' ? 40 : 12),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'shatter' ? 120 : 50),
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * (kind === 'shatter' ? 14 : 9),
          size: isDust ? 4 + Math.random() * 8 : (kind === 'shatter' ? 10 + Math.random() * 22 : 6 + Math.random() * 11),
          alpha: isDust ? 0.65 : 0.92,
          color:
            layerRef.current === 2
              ? isDust
                ? '#e8f7ff'
                : Math.random() < 0.5
                  ? '#8dd1ea'
                  : '#d4f3ff'
              : isDust
                ? '#ffffff'
                : Math.random() < 0.5
                  ? '#d8f3ff'
                  : '#9ad4eb',
          kind: isDust ? 'dust' : 'shard',
        })
      }
    },
    [reduced],
  )

  const spawnMist = useCallback((x: number, y: number, count: number) => {
    for (let i = 0; i < count; i++) {
      shardsRef.current.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 32,
        vx: -110 - Math.random() * 170,
        vy: (Math.random() - 0.5) * 110,
        rot: 0,
        vrot: 0,
        size: 16 + Math.random() * 22,
        alpha: 0.6,
        color: '#eafaff',
        kind: 'mist',
      })
    }
  }, [])

  const removeCrackElement = (c: CrackItem) => {
    c.el?.remove()
    c.glowEl?.remove()
    c.el = null
    c.glowEl = null
  }

  const clearAllCracks = useCallback(() => {
    cracksRef.current.forEach(removeCrackElement)
    cracksRef.current = []
  }, [])

  const addCrack = useCallback((x: number, y: number, scale = 1) => {
    const svg = svgRef.current
    if (!svg) return
    const { d, approxLen } = buildBranchingCrack(x, y, 5 + Math.floor(Math.random() * 3), scale)
    const glow = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    glow.setAttribute('d', d)
    glow.setAttribute('fill', 'none')
    glow.setAttribute('stroke', layerRef.current === 2 ? '#1f5670' : '#4a85a1')
    glow.setAttribute('stroke-width', '4.2')
    glow.setAttribute('stroke-linecap', 'round')
    glow.setAttribute('stroke-linejoin', 'round')
    glow.setAttribute('opacity', '0.35')

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    path.setAttribute('fill', 'none')
    path.setAttribute('stroke', layerRef.current === 2 ? '#f0fcff' : '#ffffff')
    path.setAttribute('stroke-width', layerRef.current === 2 ? '2.8' : '2.4')
    path.setAttribute('stroke-linecap', 'round')
    path.setAttribute('stroke-linejoin', 'round')

    svg.appendChild(glow)
    svg.appendChild(path)

    const item: CrackItem = {
      id: ++crackIdRef.current,
      x,
      y,
      d,
      length: approxLen,
      life: 1,
      layer: layerRef.current,
      el: path,
      glowEl: glow,
    }
    cracksRef.current.push(item)

    if (!reduced) {
      gsap.fromTo(path, { opacity: 0 }, { opacity: 0.96, duration: 0.14 })
      gsap.fromTo(glow, { opacity: 0 }, { opacity: 0.36, duration: 0.14 })
    }

    if (cracksRef.current.length > MAX_CRACKS) {
      const old = cracksRef.current.shift()
      if (old) removeCrackElement(old)
    }
  }, [reduced])

  const seedEdgeFrost = useCallback((amount: number) => {
    const anchors = [
      { x: 0, y: 0 },
      { x: W, y: 0 },
      { x: 0, y: H },
      { x: W, y: H },
      { x: W * 0.5, y: 0 },
      { x: W * 0.5, y: H },
      { x: 0, y: H * 0.5 },
      { x: W, y: H * 0.5 },
    ]
    bloomsRef.current = anchors.map((pt, i) => ({
      x: pt.x,
      y: pt.y,
      radius: 45 + amount * 95,
      maxRadius: 150 + (i % 3) * 35,
      alpha: 0.38 + amount * 0.3,
      seed: i * 0.93,
    }))
  }, [])

  // Trigger Gary's repair spray sequence (limited to 2 times on Layer 1)
  const triggerGaryRepair = useCallback(() => {
    if (sprayingRef.current || lockedRef.current || brokenRef.current || layerRef.current !== 1) return
    if (repairsDoneRef.current >= 2) return
    if (performance.now() - lastRepairEndRef.current < 2100) return

    const repairNum = ++repairsDoneRef.current
    sprayingRef.current = true
    const startLine = REPAIR_START_LINES[(repairNum - 1) % REPAIR_START_LINES.length]
    say(startLine, 2200)
    pushGary({
      action: 'walk',
      expr: 'smug',
      helmet: helmetRef.current || dmgRef.current >= 55,
      spray: true,
      spraying: false,
    })

    scheduleRepair(440, () => {
      if (brokenRef.current || layerRef.current !== 1 || lockedRef.current) {
        sprayingRef.current = false
        return
      }
      playFrostSpray()
      pushGary({
        action: 'spray',
        expr: 'smug',
        helmet: helmetRef.current || dmgRef.current >= 55,
        spray: true,
        spraying: true,
      })

      // Visual frost spreading from right side where Gary sprays
      const targetY = 120 + Math.random() * 220
      bloomsRef.current.push({
        x: W - 18,
        y: targetY,
        radius: 26,
        maxRadius: 270,
        alpha: 0.92,
        seed: Math.random() * Math.PI,
        fromSpray: true,
      })
      bloomsRef.current.push({
        x: W - 95,
        y: targetY + (Math.random() - 0.5) * 90,
        radius: 18,
        maxRadius: 200,
        alpha: 0.78,
        seed: Math.random() * Math.PI,
        fromSpray: true,
      })
      spawnMist(W - 10, targetY, reduced ? 8 : 22)

      // Repair some cracks & reduce damage gently
      const drop = repairNum === 1 ? 17 : 15
      dmgRef.current = Math.max(8, dmgRef.current - drop)
      frostWashRef.current = Math.min(0.62, frostWashRef.current + 0.24)
      struggleRef.current += 0.85
      setFrostBadge(true)
      scheduleRepair(1100, () => setFrostBadge(false))

      // Close up to 3 recent cracks
      let closed = 0
      for (let i = cracksRef.current.length - 1; i >= 0 && closed < 3; i--) {
        cracksRef.current[i].life = Math.max(0.06, cracksRef.current[i].life - 0.75)
        closed++
      }
      syncDamageDisplay(dmgRef.current)
    })

    scheduleRepair(1150, () => {
      if (brokenRef.current || layerRef.current !== 1) return
      const endLine = REPAIR_END_LINES[(repairNum - 1) % REPAIR_END_LINES.length]
      say(endLine, 2200)
      pushGary({
        action: 'proud',
        expr: 'proud',
        helmet: helmetRef.current || dmgRef.current >= 55,
        spray: true,
        spraying: false,
      })
    })

    scheduleRepair(1950, () => {
      sprayingRef.current = false
      lastRepairEndRef.current = performance.now()
      if (brokenRef.current || layerRef.current !== 1) return
      pushGary({
        action: 'idle',
        expr: dmgRef.current >= 55 ? 'concerned' : 'neutral',
        helmet: dmgRef.current >= 55,
        spray: false,
        spraying: false,
      })
    })
  }, [pushGary, reduced, say, scheduleRepair, spawnMist, syncDamageDisplay])

  // Layer 1 fake victory -> reveal Layer 2
  const triggerFakeVictory = useCallback(() => {
    if (fakeVictoryDoneRef.current) return
    fakeVictoryDoneRef.current = true
    lockedRef.current = true
    sprayingRef.current = false
    cancelRepairTimers()
    setFrostBadge(false)
    dmgRef.current = 100
    syncDamageDisplay(100)
    setPhase('fake-shatter')

    playIceShatter(false)
    onJolt(1, true)
    spawnImpactParticles(W / 2, H / 2, 70, 1.25, 'shatter')
    pushGary({
      action: 'idle',
      expr: 'panicked',
      helmet: true,
      spray: false,
      spraying: false,
    })

    if (!reduced && blockRef.current) {
      gsap.fromTo(
        blockRef.current,
        { scale: 1.03, rotation: -1.5 },
        { scale: 1, rotation: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' },
      )
    }

    schedule(680, () => {
      clearAllCracks()
      layerRef.current = 2
      setLayer(2)
      setPhase('layer2-intro')
      dmgRef.current = 0
      syncDamageDisplay(0)
      frostWashRef.current = 0.25
      seedEdgeFrost(0.3)
      lastTapRef.current = performance.now()
      say("Wait, there's another layer.", 3600)
      pushGary({
        action: 'idle',
        expr: 'concerned',
        helmet: true,
        spray: false,
        spraying: false,
      })

      // Add a couple intimidating pre-stressed fissures at the corners
      addCrack(75, 82, 0.85)
      addCrack(W - 88, H - 72, 0.9)
    })

    schedule(1180, () => {
      lockedRef.current = false
      setPhase('active')
    })
  }, [addCrack, cancelRepairTimers, clearAllCracks, onJolt, pushGary, reduced, say, schedule, seedEdgeFrost, spawnImpactParticles, syncDamageDisplay])

  // Permanent final shatter
  const triggerPermanentShatter = useCallback(() => {
    if (brokenRef.current) return
    brokenRef.current = true
    lockedRef.current = true
    setConfirmOpen(false)
    setPhase('broken')
    dmgRef.current = 100
    syncDamageDisplay(100)

    playIceShatter(true)
    onJolt(1.3, true)
    spawnImpactParticles(W / 2, H / 2, 95, 1.45, 'shatter')
    say('See? One simple tap.', 2600)
    pushGary({
      action: 'idle',
      expr: 'win',
      helmet: true,
      spray: false,
      spraying: false,
    })

    if (!reduced && blockRef.current) {
      gsap.to(blockRef.current, { opacity: 0, scale: 1.04, duration: 0.48, ease: 'power2.out', delay: 0.14 })
    }

    schedule(880, () => {
      clearAllCracks()
      onComplete()
    })
  }, [clearAllCracks, onComplete, onJolt, pushGary, reduced, say, schedule, spawnImpactParticles, syncDamageDisplay])

  // Main animation loop: healing, frost regeneration, crack retraction, particle physics
  useEffect(() => {
    seedEdgeFrost(0.32)
    say('Should only take a second.', 2800)
    pushGary({ action: 'idle', expr: 'neutral', helmet: false, spray: false, spraying: false })
    prevTimeRef.current = performance.now()

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d') ?? null

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTimeRef.current) / 1000))
      prevTimeRef.current = now

      const idleMs = now - lastTapRef.current
      const isLayer1 = layerRef.current === 1
      const healDelayMs = isLayer1
        ? Math.min(1150, 440 + struggleRef.current * 145)
        : 1250
      const healRate = isLayer1
        ? Math.max(4.5, 19.5 - struggleRef.current * 2.9 - (hintLevelRef.current >= 2 ? 3 : 0))
        : 4.8

      // Self-healing when visitor pauses
      if (!lockedRef.current && !brokenRef.current && !confirmOpenRef.current && dmgRef.current > 0 && dmgRef.current < 99) {
        if (idleMs > healDelayMs) {
          const prev = dmgRef.current
          const delta = healRate * dt
          dmgRef.current = Math.max(0, dmgRef.current - delta)
          healedSinceTapRef.current += prev - dmgRef.current
          frostWashRef.current = Math.min(0.68, frostWashRef.current + dt * (isLayer1 ? 0.24 : 0.08))

          // Slowly retract cracks visually
          for (let i = cracksRef.current.length - 1; i >= 0; i--) {
            const c = cracksRef.current[i]
            c.life = Math.max(0, c.life - dt * (isLayer1 ? 0.28 : 0.09))
            if (c.life <= 0.01) {
              removeCrackElement(c)
              cracksRef.current.splice(i, 1)
            }
          }

          // Grow edge frost blooms back
          for (const b of bloomsRef.current) {
            b.radius = Math.min(b.maxRadius, b.radius + dt * (isLayer1 ? 58 : 22))
            b.alpha = Math.min(0.82, b.alpha + dt * 0.25)
          }

          // Comedic remark when the visitor watches it heal back
          if (healedSinceTapRef.current >= 14 && now - lastHealSayRef.current > 4600 && !sprayingRef.current) {
            healedSinceTapRef.current = 0
            lastHealSayRef.current = now
            struggleRef.current = Math.min(5, struggleRef.current + 0.55)
            say('Oh look, it healed!', 2200)
          }

          syncDamageDisplay(dmgRef.current)
        }
      }

      // Gently animate spray blooms even during active clicks
      for (let i = bloomsRef.current.length - 1; i >= 0; i--) {
        const b = bloomsRef.current[i]
        if (b.fromSpray) {
          b.radius = Math.min(b.maxRadius, b.radius + dt * 260)
          b.alpha -= dt * 0.42
          if (b.alpha <= 0.02) bloomsRef.current.splice(i, 1)
        }
      }

      // Update crack SVG opacity/thickness smoothly without React re-renders
      for (const c of cracksRef.current) {
        if (c.el) {
          c.el.style.opacity = String(Math.max(0, Math.min(0.98, c.life)))
          c.el.style.strokeWidth = String((c.layer === 2 ? 1.4 : 1.1) + c.life * 1.9)
        }
        if (c.glowEl) {
          c.glowEl.style.opacity = String(Math.max(0, Math.min(0.38, c.life * 0.38)))
        }
      }

      // Render canvas overlays: frost regeneration + spray mist + ice shards + snow dust
      if (ctx) {
        ctx.clearRect(0, 0, W, H)

        // Frost rime wash (stronger as ice heals)
        const wash = Math.max(0.05, Math.min(0.65, frostWashRef.current))
        const edgeGrad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 410)
        edgeGrad.addColorStop(0, `rgba(235, 250, 255, ${wash * 0.14})`)
        edgeGrad.addColorStop(1, layerRef.current === 2
          ? `rgba(176, 232, 249, ${wash * 0.62})`
          : `rgba(238, 252, 255, ${wash * 0.72})`)
        ctx.fillStyle = edgeGrad
        ctx.fillRect(0, 0, W, H)

        // Edge crystalline frost blooms & spray blooms
        for (const b of bloomsRef.current) {
          drawFrostFern(ctx, b)
        }

        // Particles
        for (let i = shardsRef.current.length - 1; i >= 0; i--) {
          const s = shardsRef.current[i]
          s.x += s.vx * dt
          s.y += s.vy * dt
          if (s.kind === 'shard') {
            s.vy += 640 * dt
            s.rot += s.vrot * dt
            s.alpha -= dt * 1.15
          } else if (s.kind === 'dust') {
            s.vx *= 0.94
            s.vy += 55 * dt
            s.alpha -= dt * 1.35
          } else {
            s.vx *= 0.92
            s.vy *= 0.94
            s.size += dt * 42
            s.alpha -= dt * 1.05
          }

          if (s.alpha <= 0.02 || s.y > H + 80) {
            shardsRef.current.splice(i, 1)
            continue
          }

          ctx.save()
          ctx.globalAlpha = Math.max(0, s.alpha)
          ctx.translate(s.x, s.y)
          if (s.kind === 'shard') {
            ctx.rotate(s.rot)
            ctx.fillStyle = s.color
            ctx.strokeStyle = 'rgba(255,255,255,0.85)'
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(0, -s.size * 0.65)
            ctx.lineTo(s.size * 0.52, s.size * 0.42)
            ctx.lineTo(-s.size * 0.48, s.size * 0.28)
            ctx.closePath()
            ctx.fill()
            ctx.stroke()
          } else {
            ctx.fillStyle = s.color
            ctx.beginPath()
            ctx.arc(0, 0, s.size, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        }
      }

      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafRef.current)
      timersRef.current.forEach(clearTimeout)
      timersRef.current = []
      clearAllCracks()
      if (blockRef.current) gsap.killTweensOf(blockRef.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleIceTap = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (lockedRef.current || brokenRef.current) return

      // If Layer 2 was at 99% and user previously clicked Cancel, show popup again
      if (layerRef.current === 2 && dmgRef.current >= 99 && !confirmedFinalRef.current) {
        playEffect(1)
        setConfirmOpen(true)
        setPhase('confirm')
        say('Please confirm that you dislike ice.', 3000)
        return
      }

      // After confirming popup, this single final interaction permanently shatters the ice!
      if (layerRef.current === 2 && confirmedFinalRef.current) {
        triggerPermanentShatter()
        return
      }

      const rect = e.currentTarget.getBoundingClientRect()
      const isKeyboard = e.detail === 0
      const x = isKeyboard
        ? W * 0.5 + (Math.random() - 0.5) * 190
        : ((e.clientX - rect.left) / rect.width) * W
      const y = isKeyboard
        ? H * 0.5 + (Math.random() - 0.5) * 150
        : ((e.clientY - rect.top) / rect.height) * H

      lastTapRef.current = performance.now()
      healedSinceTapRef.current = 0
      tapCountRef.current++

      const isLayer1 = layerRef.current === 1
      const gain = isLayer1
        ? 11 + struggleRef.current * 1.45 + (hintLevelRef.current >= 2 ? 3.5 : 0)
        : 19 + (hintLevelRef.current >= 2 ? 4 : 0)

      dmgRef.current = Math.min(isLayer1 ? 100 : 99, dmgRef.current + gain)
      frostWashRef.current = Math.max(0.06, frostWashRef.current - 0.08)

      // Push edge frost slightly back on every tap
      for (const b of bloomsRef.current) {
        if (!b.fromSpray) {
          b.radius = Math.max(16, b.radius - 16)
          b.alpha = Math.max(0.18, b.alpha - 0.09)
        }
      }

      const intensity = Math.min(1, dmgRef.current / 100)
      playIceCrack(intensity)
      addCrack(x, y, isLayer1 ? 0.95 + intensity * 0.35 : 1.15 + intensity * 0.3)
      spawnImpactParticles(x, y, isLayer1 ? 11 + Math.floor(intensity * 9) : 14 + Math.floor(intensity * 10), 0.95 + intensity * 0.35, 'tap')
      onJolt(0.35 + intensity * 0.65, false)

      if (!reduced && blockRef.current) {
        const joltX = (tapCountRef.current % 2 ? 1 : -1) * (2.5 + intensity * 4.5)
        const joltR = (tapCountRef.current % 2 ? 1 : -1) * (0.4 + intensity * 0.9)
        gsap.fromTo(
          blockRef.current,
          { x: joltX, rotation: joltR },
          { x: 0, rotation: 0, duration: 0.24, ease: 'elastic.out(1, 0.5)' },
        )
      }

      syncDamageDisplay(dmgRef.current)

      // Gary puts on helmet & gets concerned as damage rises
      if (!sprayingRef.current) {
        const shouldWearHelmet = !isLayer1 || dmgRef.current >= 55
        const expr: ElfExpr = !isLayer1
          ? dmgRef.current >= 60
            ? 'panicked'
            : 'concerned'
          : dmgRef.current >= 60
            ? 'concerned'
            : 'neutral'
        if (shouldWearHelmet !== helmetRef.current || expr !== lastGaryExprRef.current) {
          pushGary({
            action: 'idle',
            expr,
            helmet: shouldWearHelmet,
            spray: false,
            spraying: false,
          })
        }
      }

      // Layer 1 Gary repair interruptions (max 2)
      if (isLayer1) {
        if (repairsDoneRef.current === 0 && dmgRef.current >= 36) {
          triggerGaryRepair()
        } else if (repairsDoneRef.current === 1 && dmgRef.current >= 68) {
          triggerGaryRepair()
        }
      } else if (!sputteredRef.current && dmgRef.current >= 52) {
        // Layer 2 comedic empty-spray sputter (does NOT heal!)
        sputteredRef.current = true
        playFrostSpray()
        say('Out of spray. Great.', 2300)
        pushGary({
          action: 'sputter',
          expr: 'panicked',
          helmet: true,
          spray: true,
          spraying: false,
        })
        schedule(1350, () => {
          if (!brokenRef.current) {
            pushGary({
              action: 'idle',
              expr: 'panicked',
              helmet: true,
              spray: false,
              spraying: false,
            })
          }
        })
      }

      // Context-dependent ambient dialogue without back-to-back repeats
      const now = performance.now()
      if (!sprayingRef.current && now - lastAmbientRef.current > 3200 && dmgRef.current < 90 && Math.random() < 0.42) {
        lastAmbientRef.current = now
        say(AMBIENT_LINES[ambientIdxRef.current++ % AMBIENT_LINES.length], 2100)
      }

      // Fake victory on Layer 1 at ~95%
      if (isLayer1 && dmgRef.current >= 95) {
        triggerFakeVictory()
        return
      }

      // Final betrayal confirmation popup on Layer 2 at ~99%
      if (!isLayer1 && dmgRef.current >= 99) {
        dmgRef.current = 99
        syncDamageDisplay(99)
        setConfirmOpen(true)
        setPhase('confirm')
        playEffect(1)
        say('Please confirm that you dislike ice.', 3200)
      }
    },
    [
      addCrack,
      onJolt,
      pushGary,
      reduced,
      say,
      schedule,
      spawnImpactParticles,
      syncDamageDisplay,
      triggerFakeVictory,
      triggerGaryRepair,
      triggerPermanentShatter,
    ],
  )

  const handleConfirmYes = useCallback(() => {
    confirmedFinalRef.current = true
    setConfirmOpen(false)
    setPhase('ready-final')
    playEffect(2)
    say('Bold choice. One last tap.', 3000)
  }, [say])

  const handleConfirmNo = useCallback(() => {
    setConfirmOpen(false)
    setPhase('active')
    playEffect(0)
    say('Please confirm that you dislike ice.', 2800)
  }, [say])

  const instruction =
    phase === 'fake-shatter'
      ? 'Finally!'
      : phase === 'ready-final'
        ? 'Confirmed. One last tap.'
        : layer === 2
          ? 'Another thin layer. Tap it.'
          : 'Just tap the ice to continue.'

  const ariaLabel =
    phase === 'ready-final'
      ? 'Final tap to shatter the ice'
      : `Tap to break the ice. Layer ${layer}, ${displayDmg}% damaged.`

  return (
    <div
      ref={blockRef}
      className={`ice-block-v3 layer-${layer}${phase === 'fake-shatter' ? ' fake-shatter' : ''}${phase === 'broken' ? ' shattered' : ''}${phase === 'ready-final' ? ' ready-final' : ''}`}
    >
      <button
        type="button"
        className="ice-hit-area"
        aria-label={ariaLabel}
        onClick={handleIceTap}
        disabled={phase === 'fake-shatter' || phase === 'broken' || confirmOpen}
      >
        <div className="ice-surface" aria-hidden="true">
          {layer === 2 && (
            <div className="layer2-etched">LAYER 2</div>
          )}
          <div className="ice-glint" />
        </div>

        <svg
          ref={svgRef}
          className="ice-cracks-svg"
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
        />

        <canvas
          ref={canvasRef}
          className="ice-fx-canvas"
          width={W}
          height={H}
          aria-hidden="true"
        />

        <div className="ice-ui">
          {phase === 'fake-shatter' ? (
            <div className="ice-fake-win">
              <span>ICE BROKEN!</span>
              <small>Finally…</small>
            </div>
          ) : (
            <>
              <span className="ice-prompt">{instruction}</span>
              <div className="ice-gauge" aria-hidden="true">
                <strong className="ice-pct">{displayDmg}%</strong>
                <div className="ice-bar">
                  <i style={{ width: `${displayDmg}%` }} />
                </div>
                <small className="ice-meta">
                  {layer === 2 ? 'LAYER 2 · THIN ICE' : frostBadge ? 'GARY REPAIRED IT!' : 'SELF-HEALING ICE'}
                </small>
              </div>
            </>
          )}
        </div>
      </button>

      {confirmOpen && (
        <div className="ice-confirm-backdrop" role="dialog" aria-modal="true" aria-labelledby="ice-confirm-title">
          <div className="ice-confirm-stamp">
            <small className="ice-confirm-kicker">NORTH POLE SAFETY NOTICE</small>
            <h3 id="ice-confirm-title">Are you sure you want to break the ice?</h3>
            <div className="ice-confirm-actions">
              <button
                ref={confirmBtnRef}
                type="button"
                className="red ice-confirm-yes"
                onClick={handleConfirmYes}
              >
                Yes, break it
              </button>
              <button
                type="button"
                className="ice-confirm-no"
                onClick={handleConfirmNo}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
