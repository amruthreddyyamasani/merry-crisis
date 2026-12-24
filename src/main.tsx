import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { Elf, Garland, Gift, Holly } from './art'
import { WalkingSanta, Reindeer, Hearth } from './world'
import DodgeField from './DodgeField'
import IcePuzzle, { type GaryIceState } from './IcePuzzle'
import { isMuted, playEffect, setMuted } from './sound'
import './style.css'

type Page = 'intro' | 'cookies' | 'loading' | 'snow' | 'ice' | 'stars' | 'greeting' | 'gift' | 'end'
type EndPhase = 'none' | 'dialogue' | 'prompt' | 'peace' | 'replaying'

const $ = (s: string) => document.querySelector(s) as HTMLElement | null
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

function size() {
  const w = innerWidth
  const h = innerHeight
  const p = w / h < 1.06
  const W = p ? 670 : 1200
  const H = p ? 1020 : 760
  return { p, W, H, z: Math.min(w / W, h / H) }
}

function center(el: Element) {
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2]
}

function hitTest(el: HTMLElement, selector: string, x: number, y: number, tolerance = 20) {
  const to = $(selector)
  if (!to) return false
  const r = to.getBoundingClientRect()
  const [cx, cy] = center(el)
  const g = tolerance * size().z
  const test = (a: number, b: number) => a >= r.left - g && a <= r.right + g && b >= r.top - g && b <= r.bottom + g
  return test(x, y) || test(cx, cy)
}

type DragProps = {
  label: string
  cls: string
  children: React.ReactNode
  target?: string
  onHit?: () => void
  onMiss?: () => void
  onLift?: () => void
  onMove?: (x: number, y: number) => void
  returnDelay?: number
  keep?: boolean
  enabled?: boolean
  style?: React.CSSProperties
  hintTolerance?: number
}

function Drag({
  label,
  cls,
  children,
  target,
  onHit,
  onMiss,
  onLift,
  onMove,
  returnDelay = 0,
  keep = false,
  enabled = true,
  style,
  hintTolerance = 26,
}: DragProps) {
  const el = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; y: number; id: number; moved: boolean } | null>(null)

  function reset() {
    if (el.current) {
      gsap.to(el.current, { x: 0, y: 0, duration: reduced ? 0 : 0.35, ease: 'back.out(1.35)', delay: returnDelay })
    }
  }

  function release(e: React.PointerEvent<HTMLButtonElement>, cancel = false) {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const a = e.currentTarget
    a.classList.remove('held')
    if (a.hasPointerCapture(e.pointerId)) a.releasePointerCapture(e.pointerId)
    const success = !cancel && d.moved && !!target && hitTest(a, target, e.clientX, e.clientY, hintTolerance)
    if (success) onHit?.()
    else if (!cancel) onMiss?.()
    if (!success || !keep) reset()
  }

  useEffect(
    () => () => {
      if (el.current) gsap.killTweensOf(el.current)
    },
    [],
  )

  return (
    <button
      type="button"
      ref={el}
      className={'drag-item ' + cls}
      style={style}
      aria-label={label}
      disabled={!enabled}
      onPointerDown={(e) => {
        if (e.button !== 0 || !enabled) return
        gsap.killTweensOf(e.currentTarget)
        gsap.set(e.currentTarget, { x: 0, y: 0 })
        drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false }
        e.currentTarget.setPointerCapture(e.pointerId)
        e.currentTarget.classList.add('held')
        onLift?.()
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        const dx = e.clientX - d.x
        const dy = e.clientY - d.y
        if (Math.hypot(dx, dy) > 4) d.moved = true
        gsap.set(e.currentTarget, { x: dx / size().z, y: dy / size().z })
        onMove?.(e.clientX, e.clientY)
      }}
      onPointerUp={(e) => release(e)}
      onPointerCancel={(e) => release(e, true)}
      onLostPointerCapture={(e) => {
        if (drag.current) release(e, true)
      }}
      onClick={(e) => {
        if (e.detail === 0 && enabled && target) onHit?.()
      }}
    >
      {children}
    </button>
  )
}

function Seal() {
  return (
    <div className="seal">
      <span>NORTH POLE</span>
      <svg viewBox="0 0 90 38" width="70" fill="currentColor">
        <path d="M45 0L32 14H38L26 25H34L23 33H42V38H48V33H67L56 25H64L52 14H58Z" />
      </svg>
      <span>24 DEC 26</span>
    </div>
  )
}

function Paper() {
  return (
    <div className="paper">
      <div className="fold" />
      <div className="fold right" />
      <div className="rim" />
    </div>
  )
}

function Snowman() {
  return (
    <div className="snowman">
      <i />
      <b />
      <em />
      <span className="snow-arm arm-l" />
      <span className="snow-arm arm-r" />
    </div>
  )
}

function HeavyGift({ balanced, complain }: { balanced: boolean; complain: () => void }) {
  const el = useRef<HTMLButtonElement>(null)
  const start = useRef(0)
  return (
    <button
      ref={el}
      className="heavy-gift"
      aria-label="999 kg gift"
      onPointerDown={(e) => {
        if (balanced) return
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
        complain()
        playEffect(3)
      }}
      onPointerMove={(e) => {
        if (balanced || !e.currentTarget.hasPointerCapture(e.pointerId)) return
        const dx = (e.clientX - start.current) / size().z
        gsap.set(e.currentTarget, {
          x: Math.max(-3, Math.min(3, dx * 0.02)),
          rotation: Math.max(-1.4, Math.min(1.4, dx * 0.012)),
        })
      }}
      onPointerUp={() => {
        if (!balanced) gsap.to(el.current, { x: 0, rotation: 0, duration: 0.3, ease: 'elastic.out(1,.4)' })
      }}
      onPointerCancel={() => gsap.set(el.current, { x: 0, rotation: 0 })}
      onClick={(e) => {
        if (e.detail === 0) complain()
      }}
    >
      <Gift />
      <span>999 kg</span>
    </button>
  )
}

function SnowCover({ melting, canvasRef }: { melting: boolean; canvasRef: React.RefObject<HTMLCanvasElement | null> }) {
  useEffect(() => {
    const c = canvasRef.current!
    const ctx = c.getContext('2d')!
    const paint = () => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#f7fbf4'
      ctx.fillRect(0, 0, 660, 470)
      ctx.fillStyle = '#d8eaf1'
      for (let i = 0; i < 65; i++) {
        const x = ((i * 83) % 710) - 20
        const y = (i * 137) % 490
        ctx.beginPath()
        ctx.ellipse(x, y, 12 + (i % 6) * 4, 4 + (i % 4), 0, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.lineWidth = 6
      ctx.strokeStyle = '#c0dce5'
      ctx.beginPath()
      ctx.moveTo(0, 95)
      ctx.bezierCurveTo(165, 140, 344, 52, 660, 136)
      ctx.moveTo(0, 340)
      ctx.bezierCurveTo(180, 292, 320, 380, 660, 317)
      ctx.stroke()
    }
    paint()
    const id = window.setInterval(paint, 1800)
    return () => clearInterval(id)
  }, [canvasRef])

  return (
    <div className={'snow-mask ' + (melting ? 'melting' : '')}>
      <canvas ref={canvasRef} width={660} height={470} />
      <div className="snow-instruction">
        <span>
          Clear the snow
          <br />
          to continue.
        </span>
        <small>100% snow. Zero greetings.</small>
      </div>
    </div>
  )
}

const hintText: Record<Page, [string, string]> = {
  intro: ['Something here is working.', "Click the word 'working'."],
  cookies: ["It's afraid of your cursor.", 'Keep chasing it. It will get tired.'],
  loading: ['Something needs to weigh down the other side.', 'Drag the snowman onto the empty right-hand platform.'],
  snow: ['Think warmer.', 'Drag the entire snowy card to the fireplace.'],
  ice: ["The ice doesn't like being left alone.", "Keep clicking. Gary can't repair everything forever."],
  stars: ['Look up.', 'Drag any X-shaped star from the sky into the gap.'],
  greeting: ['Santa is on his way.', "Wait for Santa's present."],
  gift: ['Good luck.', "It doesn't open."],
  end: ['You survived!', 'Merry Christmas!'],
}

const defaultTalk: Record<Page, string> = {
  intro: 'Special delivery!',
  cookies: 'Just one button.',
  loading: 'Push harder.',
  snow: 'A little snow never hurt.',
  ice: 'Should only take a second.',
  stars: 'Where is the X?',
  greeting: 'See? Easy.',
  gift: 'Look what Santa brought!',
  end: 'Merry Christmas, though.',
}

const INTRO_BTN_TAUNTS = [
  "That one's mostly decorative.",
  'Works on my computer.',
  'Have you tried clicking with confidence?',
  'No, that button is on holiday.',
  'Still not working. Fascinating.',
]

const INTRO_LINK_TAUNTS = [
  "Nice try. That's just blue text.",
  'Oh, you trusted a blue link?',
  "Underline doesn't mean functional.",
  'That usually works. Not today.',
  'Read the whole sentence again.',
]

const END_LINES = [
  "Oh, that? It doesn't open.",
  'What? You expected something to work here?',
  'Merry Christmas, though.',
]

const DEFAULT_GARY_ICE: GaryIceState = {
  action: 'idle',
  expr: 'neutral',
  helmet: false,
  spray: false,
  spraying: false,
}

const skyDesktop = [
  { x: 5, y: 23, c: false },
  { x: 17, y: 14, c: true },
  { x: 28, y: 5, c: false },
  { x: 42, y: 14, c: true },
  { x: 55, y: 6, c: false },
  { x: 69, y: 13, c: true },
  { x: 82, y: 6, c: false },
  { x: 94, y: 23, c: true },
]

const skyMobile = [
  { x: 10, y: 10, c: false },
  { x: 24, y: 16, c: true },
  { x: 42, y: 9, c: false },
  { x: 57, y: 16, c: true },
  { x: 73, y: 8, c: false },
  { x: 90, y: 17, c: true },
  { x: 8, y: 27, c: false },
  { x: 92, y: 29, c: true },
]

function Scene() {
  const [{ p, W, H, z }, setSize] = useState(size)
  const [sessionKey, setSessionKey] = useState(0)
  const [page, setPage] = useState<Page>('intro')
  const [note, setNote] = useState('')
  const [hint, setHint] = useState(0)
  const [mute, setMute] = useState(isMuted)
  const [gear, setGear] = useState(true)
  const [balanced, setBalanced] = useState(false)
  const [melt, setMelt] = useState(false)
  const [starUsed, setStarUsed] = useState<number | null>(null)
  const [giftTaps, setGiftTaps] = useState(0)
  const [endPhase, setEndPhase] = useState<EndPhase>('none')
  const [endLineIdx, setEndLineIdx] = useState(0)
  const [garyIce, setGaryIce] = useState<GaryIceState>(DEFAULT_GARY_ICE)
  const [swingBoost, setSwingBoost] = useState(false)
  const [snowmanJolt, setSnowmanJolt] = useState(false)

  const busy = useRef(false)
  const timer = useRef(0)
  const phaseTimer = useRef<number[]>([])
  const snowCanvas = useRef<HTMLCanvasElement>(null)
  const attempts = useRef(0)
  const linkAttempts = useRef(0)
  const giftCount = useRef(0)
  const swingTimer = useRef(0)
  const joltTimer = useRef(0)
  const endDialogueActive = useRef(false)

  const clearTimers = useCallback(() => {
    phaseTimer.current.forEach(clearTimeout)
    phaseTimer.current = []
    clearTimeout(timer.current)
    clearTimeout(swingTimer.current)
    clearTimeout(joltTimer.current)
  }, [])

  const say = useCallback((t: string, ms = 2500) => {
    clearTimeout(timer.current)
    setNote(t)
    if (ms > 0) {
      timer.current = window.setTimeout(() => setNote(''), ms)
    }
  }, [])

  const later = useCallback((ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      phaseTimer.current = phaseTimer.current.filter((t) => t !== id)
      fn()
    }, ms)
    phaseTimer.current.push(id)
    return id
  }, [])

  const go = useCallback(
    (next: Page) => {
      clearTimers()
      busy.current = false
      endDialogueActive.current = false
      setNote('')
      setHint(0)
      attempts.current = 0
      linkAttempts.current = 0
      setSwingBoost(false)
      setSnowmanJolt(false)
      if (next !== 'ice') setGaryIce(DEFAULT_GARY_ICE)
      if (next !== 'end') {
        setEndPhase('none')
        setEndLineIdx(0)
      }
      setPage(next)
    },
    [clearTimers],
  )

  const hardResetToIntro = useCallback(() => {
    clearTimers()
    gsap.killTweensOf('.card, .garyWrap, .final-gift, .arrival, .snowman-item, .sky-star, .shard, .ice-block-v3')
    busy.current = false
    endDialogueActive.current = false
    giftCount.current = 0
    attempts.current = 0
    linkAttempts.current = 0
    setBalanced(false)
    setMelt(false)
    setStarUsed(null)
    setGiftTaps(0)
    setGear(true)
    setGaryIce(DEFAULT_GARY_ICE)
    setSwingBoost(false)
    setSnowmanJolt(false)
    setEndPhase('none')
    setEndLineIdx(0)
    setNote('')
    setHint(0)
    setSessionKey((k) => k + 1)
    setPage('intro')
  }, [clearTimers])

  // Seamless animated replay when leaving the completed gift scene
  const triggerReplay = useCallback(() => {
    if (page === 'gift' || page === 'end') {
      if (endPhase === 'replaying') return
      clearTimers()
      busy.current = true
      endDialogueActive.current = false
      setEndPhase('replaying')
      setNote('Right away! Packing it back up…')
      playEffect(1)
      later(1220, () => hardResetToIntro())
      return
    }
    hardResetToIntro()
  }, [clearTimers, endPhase, hardResetToIntro, later, page])

  // Single global resize + eye-tracking listener (never duplicated on replay)
  useEffect(() => {
    function update() {
      setSize(size())
    }
    function look(e: PointerEvent) {
      const a = $('.gary')
      if (!a) return
      const [x, y] = center(a)
      gsap.set('.pupil', {
        x: Math.max(-5, Math.min(5, (e.clientX - x) / 85)),
        y: Math.max(-3, Math.min(3, (e.clientY - y) / 85)),
      })
    }
    addEventListener('resize', update)
    addEventListener('pointermove', look)
    return () => {
      removeEventListener('resize', update)
      removeEventListener('pointermove', look)
      clearTimers()
    }
  }, [clearTimers])

  useEffect(() => {
    if (page === 'loading') playEffect(3)
    if (page === 'snow') playEffect(4)
    if (page === 'greeting') {
      playEffect(7)
      later(3400, () => go('gift'))
    }
    if (page === 'gift') {
      later(1600, () => say('For you!'))
      later(14000, () => startEndingDialogue())
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  function startEndingDialogue() {
    if (endDialogueActive.current || endPhase === 'replaying') return
    endDialogueActive.current = true
    busy.current = true
    clearTimers()
    setPage('end')
    setEndPhase('dialogue')
    setEndLineIdx(0)
    say(END_LINES[0], 0)
    playEffect(0)

    later(2150, () => {
      setEndLineIdx(1)
      say(END_LINES[1], 0)
    })
    later(4550, () => {
      setEndLineIdx(2)
      say(END_LINES[2], 0)
    })
    later(6750, () => {
      setEndPhase('prompt')
      say('Would you like to experience our excellent service again?', 0)
      playEffect(1)
    })
  }

  function advanceEndingDialogue() {
    if (endPhase !== 'dialogue') return
    if (endLineIdx < 2) {
      const nextIdx = endLineIdx + 1
      clearTimers()
      setEndLineIdx(nextIdx)
      say(END_LINES[nextIdx], 0)
      playEffect(0)
      if (nextIdx === 1) {
        later(2350, () => {
          setEndLineIdx(2)
          say(END_LINES[2], 0)
        })
        later(4550, () => {
          setEndPhase('prompt')
          say('Would you like to experience our excellent service again?', 0)
          playEffect(1)
        })
      } else {
        later(1950, () => {
          setEndPhase('prompt')
          say('Would you like to experience our excellent service again?', 0)
          playEffect(1)
        })
      }
    } else {
      clearTimers()
      setEndPhase('prompt')
      say('Would you like to experience our excellent service again?', 0)
      playEffect(1)
    }
  }

  function dismissReplayPrompt() {
    clearTimers()
    setEndPhase('peace')
    setNote('Merry Christmas!')
    playEffect(2)
  }

  function wrongButton() {
    say(INTRO_BTN_TAUNTS[attempts.current++ % INTRO_BTN_TAUNTS.length], 2400)
    playEffect()
  }

  function wrongLink() {
    say(INTRO_LINK_TAUNTS[linkAttempts.current++ % INTRO_LINK_TAUNTS.length], 2400)
    playEffect()
  }

  function showHint() {
    const n = Math.min(1, hint)
    say(hintText[page][n], 9000)
    setHint(hint + 1)
    playEffect()
  }

  function accept() {
    if (busy.current) return
    busy.current = true
    playEffect(2)
    say('That took a while.')
    later(520, () => go('loading'))
  }

  function balance() {
    if (page !== 'loading' || busy.current) return
    busy.current = true
    setBalanced(true)
    playEffect(1)
    say('That is NOT an approved weight.')
    later(1450, () => go('snow'))
  }

  function shovel(x: number, y: number) {
    const c = snowCanvas.current
    if (!c || melt) return
    const r = c.getBoundingClientRect()
    const cx = ((x - r.left) * 660) / r.width
    const cy = ((y - r.top) * 470) / r.height
    if (cx < 0 || cx > 660 || cy < 0 || cy > 470) return
    const ctx = c.getContext('2d')!
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(cx, cy, 47, 0, Math.PI * 2)
    ctx.fill()
  }

  function defrost() {
    if (page !== 'snow' || busy.current) return
    busy.current = true
    setMelt(true)
    playEffect(4)
    say('Oh. That works?!')
    later(1100, () => go('ice'))
  }

  const handleIceJolt = useCallback((strength: number, shatter = false) => {
    if (reduced) return
    setSwingBoost(true)
    clearTimeout(swingTimer.current)
    swingTimer.current = window.setTimeout(() => setSwingBoost(false), shatter ? 1400 : 650)

    if (strength >= 0.45 || shatter) {
      setSnowmanJolt(true)
      clearTimeout(joltTimer.current)
      joltTimer.current = window.setTimeout(() => setSnowmanJolt(false), shatter ? 700 : 320)
    }

    if (shatter) {
      const card = $('.card')
      if (card) {
        gsap.fromTo(card, { y: 0 }, { y: -5, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out' })
      }
    }
  }, [])

  const handleIceComplete = useCallback(() => {
    go('stars')
  }, [go])

  function star(i: number, cross: boolean) {
    if (page !== 'stars' || busy.current) return
    if (!cross) {
      say("That's a PLUS.")
      playEffect(1)
      return
    }
    busy.current = true
    setStarUsed(i)
    playEffect(7)
    say('Wait… that actually fits.')
    later(720, () => go('greeting'))
  }

  function giftClick() {
    playEffect()
    if (page === 'end') {
      if (endPhase === 'dialogue') {
        advanceEndingDialogue()
        return
      }
      if (endPhase === 'peace') {
        say('Still sealed. Enjoy the view!', 2200)
        return
      }
      say("Still doesn't open.", 2200)
      return
    }
    const a = ++giftCount.current
    setGiftTaps(a)
    if (a === 1) say('Try again.', 2000)
    if (a === 2) say('…', 1800)
    if (a >= 3) startEndingDialogue()
  }

  function toggleMute() {
    const next = !mute
    setMuted(next)
    setMute(next)
    if (!next) playEffect()
  }

  const snowmanAvailable = page === 'loading' && !balanced
  const snowmanGone = balanced
  const giftArrived = page === 'gift' || page === 'end'
  const complete = ['greeting', 'gift', 'end'].includes(page)

  const garyIceWalk = page === 'ice' && (garyIce.action === 'walk' || garyIce.action === 'spray' || garyIce.action === 'proud')
  const garyWrapClasses = [
    'garyWrap',
    page === 'end' ? 'end-gary' : '',
    page === 'end' && (endPhase === 'dialogue' || endPhase === 'prompt') ? 'approach' : '',
    page === 'end' && endPhase === 'replaying' ? 'step-back' : '',
    garyIceWalk ? 'ice-walk' : '',
    page === 'ice' && garyIce.action === 'sputter' ? 'ice-sputter' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const garyExpr =
    page === 'ice'
      ? garyIce.expr
      : page === 'end' && (endPhase === 'dialogue' || endPhase === 'prompt')
        ? 'smug'
        : page === 'end' && endPhase === 'peace'
          ? 'win'
          : undefined

  return (
    <main
      className={
        'scene ' +
        page +
        (p ? ' narrow' : '') +
        (complete ? ' complete' : '') +
        (page === 'end' ? ' farewell' : '') +
        (swingBoost ? ' garland-swing' : '') +
        (endPhase === 'replaying' ? ' replaying-exit' : '')
      }
      data-page={page}
      data-end-phase={endPhase}
    >
      <div className="village" />
      <div className="smoke smoke-left">
        <i />
        <i />
        <i />
      </div>
      <div className="smoke smoke-right">
        <i />
        <i />
        <i />
      </div>
      <div className="flakes">
        {Array.from({ length: 60 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 101) + '%',
              animationDuration: 7 + (i % 10) + 's',
              animationDelay: -i * 0.93 + 's',
              width: 2 + (i % 5),
              height: 2 + (i % 5),
            }}
          />
        ))}
      </div>

      <div className="stage" style={{ width: W, height: H, transform: `translate(-50%,-50%) scale(${z})` }}>
        <Garland />
        <div className="walk-track deer-track">
          <div className="walking-deer">
            <Reindeer />
          </div>
          <div className="walking-deer deer2">
            <Reindeer />
          </div>
        </div>
        {!complete && (
          <div className="walk-track santa-track">
            <WalkingSanta />
          </div>
        )}
        <div className="elf-track">
          <div className="mini-elf">
            <Elf mood={0} helmet={false} win />
            <div className="mini-parcel">
              <Gift blue />
            </div>
          </div>
        </div>

        {(p ? skyMobile : skyDesktop).map((a, i) =>
          starUsed === i ? null : (
            <Drag
              key={`${sessionKey}-star-${i}`}
              cls={'sky-star ' + (a.c ? 'x-star' : 'plus-star')}
              label={a.c ? 'Cross-shaped star' : 'Plus-shaped star'}
              target={page === 'stars' ? '.gap' : undefined}
              onHit={() => star(i, a.c)}
              onMiss={() => {
                if (page === 'stars') say('Look at the shape.')
              }}
              style={
                {
                  left: a.x + '%',
                  top: a.y + '%',
                  width: 48 + (i % 3) * 7,
                  height: 48 + (i % 3) * 7,
                  '--twinkle': i * 0.41 + 's',
                } as React.CSSProperties
              }
            >
              <svg viewBox="0 0 40 40">
                <g transform={a.c ? 'rotate(45 20 20)' : ''}>
                  <path
                    fill="#ffd578"
                    stroke="#edb553"
                    strokeWidth="1"
                    d="M20 1Q22 17 39 20Q22 23 20 39Q17 23 1 20Q17 17 20 1Z"
                  />
                </g>
              </svg>
            </Drag>
          ),
        )}

        {!snowmanGone && (
          <Drag
            key={`${sessionKey}-snowman`}
            cls={'snowman-item' + (snowmanJolt ? ' ice-jolt' : '')}
            label="Snowman"
            target={snowmanAvailable ? '.counter-pan' : undefined}
            onHit={balance}
            onMiss={() => {
              if (snowmanAvailable) say('He looks heavy.')
            }}
          >
            <Snowman />
          </Drag>
        )}

        <div className="presents">
          <Gift />
          <Gift blue />
        </div>

        <Hearth active={page === 'snow'} />

        {page === 'snow' ? (
          <Drag
            key={`${sessionKey}-snowcard`}
            cls="card snow-card"
            label="Snow-covered Christmas card"
            target=".hearth"
            onHit={defrost}
            keep
            hintTolerance={60}
          >
            <Paper />
            <div className="under-snow">
              <Holly />
              <h2>Merry Crisis.</h2>
            </div>
            <SnowCover melting={melt} canvasRef={snowCanvas} />
            {melt && (
              <div className="steam">
                {[1, 2, 3, 4, 5].map((i) => (
                  <i key={i} />
                ))}
              </div>
            )}
          </Drag>
        ) : (
          <section className={'card' + (endPhase === 'replaying' ? ' card-resetting' : '')}>
            <Paper />
            {page === 'intro' && (
              <>
                <div className="top">
                  <Holly />
                  <small>YOU’VE RECEIVED A CHRISTMAS GREETING!</small>
                </div>
                <Seal />
                <h1>
                  <span>Merry</span>
                  <span>
                    Crisis<span className="dot">.</span>
                  </span>
                </h1>
                <div className="swoop">With love, from the North Pole</div>
                <button type="button" className="open" onClick={wrongButton}>
                  Open your greeting
                </button>
                <div className="trick-text">
                  <button type="button" className="fake-link" onClick={wrongLink}>
                    Click here
                  </button>{' '}
                  if it&apos;s not{' '}
                  <button
                    type="button"
                    className="working"
                    onClick={() => {
                      playEffect()
                      go('cookies')
                    }}
                  >
                    working
                  </button>
                  .
                </div>
              </>
            )}

            {page === 'cookies' && (
              <div className="popup">
                <div className="cookie-emblem">
                  <svg viewBox="0 0 100 100" width="98">
                    <path
                      d="M75 10A45 45 0 1 0 89 39Q67 42 71 27Q58 20 75 10Z"
                      fill="#e7a65b"
                      stroke="#6b3d24"
                      strokeWidth="4"
                    />
                    {[
                      [28, 25],
                      [57, 39],
                      [27, 54],
                      [55, 72],
                      [77, 66],
                      [34, 77],
                    ].map(([x, y]) => (
                      <circle key={x + y} cx={x} cy={y} r="5" fill="#5a301f" />
                    ))}
                  </svg>
                </div>
                <h2>We value your privacy.</h2>
                <p>Santa values cookies more.</p>
                <DodgeField
                  key={`${sessionKey}-dodge`}
                  className="cookie-field"
                  fieldHeight={240}
                  radius={155}
                  reach={255}
                  falloff={1.2}
                  fleeDuration={105}
                  returnDuration={900}
                  returnBounce={0.22}
                  patience={15}
                  wall="bounce"
                  onDodge={(n) => {
                    playEffect(0)
                    const taunts = [
                      'Too slow!',
                      'Almost…',
                      'Nope.',
                      'Try the other corner.',
                      'It is literally one button.',
                      'You missed. Again.',
                      'Come on.',
                    ]
                    say(taunts[(n - 1) % taunts.length], 1600)
                  }}
                  onRelent={() => say("Fine. I'll hold it still.")}
                  onCatch={accept}
                >
                  {({ caught }) => (
                    <button type="button" className={'red accept-btn ' + (caught ? 'caught' : '')} aria-label="Accept all cookies">
                      {caught ? 'Accepted.' : 'Accept all cookies'}
                    </button>
                  )}
                </DodgeField>
                <small className="fiction">Fictional cookies. No data collected.</small>
              </div>
            )}

            {page === 'loading' && (
              <div className={'loader ' + (balanced ? 'balanced' : '')}>
                <h2>Manual mode activated.</h2>
                <strong>{balanced ? '100%' : '0%'}</strong>
                <div className="progress-track">
                  <i />
                </div>
                <div className="balance-platform">
                  <div className="platform-pivot" />
                  <div className="platform-beam">
                    <HeavyGift
                      balanced={balanced}
                      complain={() => say(['Heavy.', 'Any day now…', "Seriously, it's 999 kg."][attempts.current++ % 3])}
                    />
                    <div className="counter-pan">{balanced ? <Snowman /> : <span>EMPTY</span>}</div>
                  </div>
                </div>
                <p>{balanced ? 'Christmas loading complete.' : 'Push the gift to 100%.'}</p>
              </div>
            )}

            {page === 'ice' && (
              <IcePuzzle
                key={`${sessionKey}-ice`}
                hintLevel={hint}
                reduced={reduced}
                say={say}
                onGaryState={setGaryIce}
                onComplete={handleIceComplete}
                onJolt={handleIceJolt}
              />
            )}

            {(page === 'stars' || complete) && (
              <div className={'greeting-message ' + (complete ? 'unfold' : '')}>
                <Holly />
                <h2>Merry</h2>
                {page === 'stars' ? (
                  <strong>
                    <span className="gap">
                      {starUsed !== null ? (
                        <svg viewBox="0 0 40 40">
                          <g transform="rotate(45 20 20)">
                            <path
                              fill="#dba338"
                              d="M20 1Q22 17 39 20Q22 23 20 39Q17 23 1 20Q17 17 20 1Z"
                            />
                          </g>
                        </svg>
                      ) : null}
                    </span>
                    MAS!
                  </strong>
                ) : (
                  <strong>Christmas!</strong>
                )}
                <p>{complete ? 'Wishing you a very, very, VERY happy Christmas!' : 'With love, from the North Pole'}</p>
                {complete && (
                  <small>May your holidays be joyful, warm, and filled with websites that actually work.</small>
                )}
                <div className="trees">
                  {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <i key={i} />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {page === 'snow' && !melt && (
          <Drag
            key={`${sessionKey}-shovel`}
            cls="shovel-item"
            label="Shovel"
            target={undefined}
            onMove={shovel}
            onMiss={() => say('Oh no, the snow is coming back.')}
          >
            <svg viewBox="0 0 80 190" stroke="#39261f" strokeWidth="4" strokeLinejoin="round">
              <path d="M33 28h14v116H33z" fill="#b87945" />
              <path d="M18 12q0-10 22-10t22 10v22H18Z" fill="#bd2a32" />
              <rect x="29" y="11" width="22" height="13" rx="4" fill="#fff1cc" />
              <path d="M14 125h52v38q-1 24-26 24t-26-24Z" fill="#bd2a32" />
              <path d="M40 133v41" stroke="#eb7458" strokeWidth="5" />
            </svg>
          </Drag>
        )}

        <div className={garyWrapClasses}>
          <div
            className={'talk' + (page === 'end' && endPhase === 'dialogue' ? ' clickable' : '')}
            aria-live="polite"
            onClick={page === 'end' && endPhase === 'dialogue' ? advanceEndingDialogue : undefined}
          >
            {note || defaultTalk[page]}
          </div>
          <div className="gary">
            <Elf
              mood={['intro', 'cookies', 'loading', 'snow', 'ice', 'stars', 'greeting', 'gift', 'end'].indexOf(page) + 1}
              helmet={page === 'ice' && garyIce.helmet}
              win={complete && endPhase !== 'dialogue' && endPhase !== 'prompt'}
              expr={garyExpr}
              spray={page === 'ice' && garyIce.spray}
              spraying={page === 'ice' && garyIce.spraying}
            />
          </div>
          {endPhase !== 'prompt' && endPhase !== 'replaying' && (
            <button type="button" className="hint-button" onClick={showHint}>
              Hint{hint > 0 ? ' ' + Math.min(hint + 1, 2) + '/2' : ''}
            </button>
          )}
        </div>

        {giftArrived && (
          <>
            <div className={'arrival ' + (endPhase === 'replaying' ? 'pickup-leave' : page === 'end' ? 'wave' : '')}>
              <WalkingSanta gift />
            </div>
            <button
              type="button"
              className={'final-gift ' + (giftTaps > 0 ? 'rattled' : '') + (endPhase === 'replaying' ? ' taken' : '')}
              aria-label="Santa's impossible gift"
              onClick={giftClick}
              disabled={endPhase === 'replaying'}
            >
              <Gift />
              <span>{page === 'end' ? 'Still sealed.' : 'For you!'}</span>
            </button>

            {page === 'end' && endPhase === 'prompt' && (
              <div className="replay-prompt" role="dialog" aria-modal="false" aria-labelledby="replay-prompt-title">
                <small className="replay-kicker">NORTH POLE CUSTOMER SERVICE</small>
                <p id="replay-prompt-title">Would you like to experience our excellent service again?</p>
                <div className="replay-actions">
                  <button type="button" className="red replay-yes" onClick={triggerReplay}>
                    Replay experience
                  </button>
                  <button type="button" className="replay-enough" onClick={dismissReplayPrompt}>
                    I&apos;ve had enough
                  </button>
                </div>
              </div>
            )}

            {page === 'end' && endPhase === 'peace' && (
              <div className="final-note">
                It doesn&apos;t open. Merry Christmas, though.<small>THE END</small>
              </div>
            )}
          </>
        )}

        {!gear && <div className="discard">⚙︎</div>}
      </div>

      <div className="brand">
        <svg width="48" height="44" viewBox="0 0 52 46" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinejoin="round">
          <path d="M4 16h43v27H4zM4 16l21 16 22-16M4 43l16-15m27 15L31 28M25 1v11m-11 -7 5 8M36 5l-5 8" />
        </svg>
        <span>
          North Pole
          <br />
          Post Office
        </span>
      </div>

      <nav>
        {gear && (
          <button
            type="button"
            aria-label="Settings"
            onClick={() => {
              setGear(false)
              playEffect(1)
              say('Settings fell off.')
            }}
          >
            ⚙︎
          </button>
        )}
        <button type="button" aria-label={mute ? 'Unmute' : 'Mute'} onClick={toggleMute}>
          <svg viewBox="0 0 28 28" width="25" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M4 10h5l7-6v20l-7-6H4Z" />
            <path d={mute ? 'M20 11l6 6m0-6-6 6' : 'M20 10q4 4 0 8M23 6q7 8 0 16'} />
          </svg>
        </button>
      </nav>

      <div className="foot">
        <button type="button" onClick={triggerReplay}>
          ↻ Replay
        </button>
        {!complete && (
          <button type="button" onClick={() => go('greeting')}>
            Skip to card
          </button>
        )}
      </div>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Scene />)
