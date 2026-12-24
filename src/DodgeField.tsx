// Adapted from the official React Bits DodgeField registry component. See THIRD_PARTY.md.
'use client';

import React, { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from 'motion/react';

import './DodgeField.css';

export type DodgeAxis = 'both' | 'x' | 'y';
export type DodgeWall = 'clamp' | 'bounce';
export type DodgeFieldState = { dodges: number; gave: boolean; caught: boolean; fleeing: boolean };

export interface DodgeFieldProps {
  children?: ReactNode | ((state: DodgeFieldState) => ReactNode);
  taunts?: string[];
  notice?: string;
  inkColor?: string;
  contrastColor?: string;
  fieldHeight?: number;
  reach?: number;
  radius?: number;
  falloff?: number;
  fleeDuration?: number;
  returnDuration?: number;
  returnBounce?: number;
  axis?: DodgeAxis;
  wall?: DodgeWall;
  patience?: number;
  disabled?: boolean;
  onDodge?: (count: number) => void;
  onRelent?: () => void;
  onCatch?: () => void;
  className?: string;
  style?: CSSProperties;
}

interface Live {
  reach: number;
  radius: number;
  falloff: number;
  fleeDuration: number;
  returnDuration: number;
  returnBounce: number;
  axis: DodgeAxis;
  wall: DodgeWall;
  still: boolean;
  inside: boolean;
  reduce: boolean | null;
}

const COUNT_LINE = 0.55;
const DEAD_ZONE = 6;
const CAUGHT_HOLD_MS = 760;
const INSET = 12;
const DEFAULT_TAUNTS = ['Catch me', 'Nope', 'Too slow', 'Almost', 'Okay, okay'];

const wallIt = (t: number, room: number, wall: DodgeWall) => {
  if (wall === 'bounce') {
    if (t > room) return Math.max(-room, 2 * room - t);
    if (t < -room) return Math.min(room, -2 * room - t);
    return t;
  }
  return Math.min(room, Math.max(-room, t));
};
const bearingOf = (dx: number, dy: number, d: number, axis: DodgeAxis) => {
  if (axis === 'x') return { x: Math.sign(dx) || 1, y: 0 };
  if (axis === 'y') return { x: 0, y: Math.sign(dy) || 1 };
  return { x: dx / d, y: dy / d };
};

const DodgeField: React.FC<DodgeFieldProps> = ({
  children,
  taunts = DEFAULT_TAUNTS,
  notice = '',
  inkColor = '#f5f5f5',
  contrastColor = '#18181b',
  fieldHeight = 240,
  reach = 72,
  radius = 120,
  falloff = 2,
  fleeDuration = 130,
  returnDuration = 620,
  returnBounce = 0.1,
  axis = 'both',
  wall = 'clamp',
  patience = 4,
  disabled = false,
  onDodge,
  onRelent,
  onCatch,
  className = '',
  style
}) => {
  const fieldRef = useRef<HTMLDivElement>(null);
  const moverRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const transform = useMotionTemplate`translate(${x}px, ${y}px)`;
  const reduce = useReducedMotion();
  const [fine, setFine] = useState(true);
  const [inside, setInside] = useState(false);
  const [dodges, setDodges] = useState(0);
  const [caught, setCaught] = useState(false);
  const gave = dodges >= Math.max(1, patience);
  const still = gave || caught || disabled || !!reduce;

  const pointer = useRef<{ x: number; y: number } | null>(null);
  const bearing = useRef({ x: 1, y: 0 });
  const armed = useRef(true);
  const lastDodge = useRef(0);
  const destination = useRef({x:0,y:0});
  const room = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const live = useRef<Live>({} as Live);
  live.current = {
    reach,
    radius,
    falloff,
    fleeDuration,
    returnDuration,
    returnBounce,
    axis,
    wall,
    still,
    inside,
    reduce
  };

  useEffect(() => {
    const field = fieldRef.current;
    const mover = moverRef.current;
    if (!field || !mover) return undefined;
    const measure = () => {
      room.current = {
        x: Math.max(0, (field.clientWidth - mover.offsetWidth) / 2 - INSET),
        y: Math.max(0, (field.clientHeight - mover.offsetHeight) / 2 - INSET)
      };
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(field);
    observer.observe(mover);
    return () => observer.disconnect();
  }, []);

  // Repeated evasions target the live mover, rather than just its original home.
  const escape = useCallback((px: number, py: number, force = false) => {
    const field = fieldRef.current;
    const mover = moverRef.current;
    const L = live.current;
    if (!field || !mover || L.still) return false;
    const r = field.getBoundingClientRect();
    const m = mover.getBoundingClientRect();
    const zoom = r.width / field.offsetWidth || 1;
    const dx = (px - (m.left + m.width / 2)) / zoom;
    const dy = (py - (m.top + m.height / 2)) / zoom;
    const distance = Math.hypot(dx, dy);
    if (!force && distance > L.radius) return false;
    if (performance.now() - lastDodge.current < (force ? 70 : 160)) return true;
    lastDodge.current = performance.now();
    const point = { x:(px-r.left-r.width/2)/zoom, y:(py-r.top-r.height/2)/zoom };
    // Pick a faraway edge or corner within the measured field.
    const candidates = [-1,0,1].flatMap(a=>[-1,0,1].map(b=>({x:a*room.current.x,y:b*room.current.y})))
      .filter(c=> Math.hypot(c.x-destination.current.x,c.y-destination.current.y)>50)
      .sort((a,b)=>Math.hypot(b.x-point.x,b.y-point.y)-Math.hypot(a.x-point.x,a.y-point.y));
    const target = candidates[Math.random()<0.80 ? 0 : Math.min(1,candidates.length-1)] || {x:0,y:0};
    destination.current = target;
    animate(x, target.x, { type:'spring', duration:L.fleeDuration/1000, bounce:.1 });
    animate(y, target.y, { type:'spring', duration:L.fleeDuration/1000, bounce:.1 });
    setInside(true);
    setDodges(n=>n+1);
    return true;
  }, [x,y]);
  const frame = useCallback(() => {
    raf.current=0;
    const L=live.current;
    if(L.still){
      destination.current={x:0,y:0};
      animate(x,0,{type:'spring',duration:.42,bounce:.17});
      animate(y,0,{type:'spring',duration:.42,bounce:.17});
      setInside(false);
    } else if(pointer.current){ escape(pointer.current.x,pointer.current.y); }
  }, [x,y,escape]);

  useEffect(() => {
    const query = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFine(query.matches);
    sync();
    query.addEventListener('change', sync);
    if (!fine || disabled) return () => query.removeEventListener('change', sync);
    const tick = () => {
      if (!raf.current) raf.current = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointer.current = { x: e.clientX, y: e.clientY };
      tick();
    };
    const onLeave = () => {
      pointer.current = null;
      tick();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', tick, { passive: true, capture: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      query.removeEventListener('change', sync);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', tick, { capture: true });
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [disabled, frame, fine]);

  useEffect(() => {
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  }, [still, frame]);
  useEffect(() => {
    if (dodges) onDodge?.(dodges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dodges]);
  useEffect(() => {
    if (gave) onRelent?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gave]);
  useEffect(() => () => clearTimeout(hold.current), []);

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if(event.detail !== 0 && !gave && !disabled && !reduce){
      event.preventDefault();
      escape(event.clientX,event.clientY,true);
      return;
    }
    setCaught(true);
    onCatch?.();
    clearTimeout(hold.current);
    hold.current = setTimeout(() => {
      setCaught(false);
      setDodges(0);
      armed.current = false;
    }, CAUGHT_HOLD_MS);
  };

  const state: DodgeFieldState = { dodges, gave, caught, fleeing: inside && !still };
  const index = gave || caught ? taunts.length - 1 : Math.min(dodges, Math.max(0, taunts.length - 2));
  const content =
    typeof children === 'function'
      ? children(state)
      : (children ?? (
          <button type="button" className="dodge-field__pill" aria-label={taunts[index]}>
            <span className="dodge-field__labels">
              {taunts.map((taunt, i) => (
                <span
                  key={`${taunt}-${i}`}
                  className="dodge-field__label"
                  data-active={i === index ? 'true' : 'false'}
                  aria-hidden="true"
                >
                  {taunt}
                </span>
              ))}
            </span>
          </button>
        ));

  return (
    <div
      ref={fieldRef}
      className={`dodge-field${className ? ` ${className}` : ''}`}
      data-coarse={fine ? undefined : ''}
      data-flat={reduce ? '' : undefined}
      style={
        {
          '--df-ink': inkColor,
          '--df-contrast': contrastColor,
          '--df-height': `${fieldHeight}px`,
          ...style
        } as CSSProperties
      }
    >
      <motion.div
        ref={moverRef}
        className="dodge-field__mover"
        style={{ transform }}
        data-fled={inside && !still ? 'true' : 'false'}
        data-relented={gave ? 'true' : 'false'}
        data-caught={caught ? 'true' : 'false'}
        onClick={handleClick}
      >
        {content}
      </motion.div>
      {!fine && notice ? <p className="dodge-field__notice">{notice}</p> : null}
    </div>
  );
};

export default DodgeField;
