import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import type { Mode } from '@/context/AppContext';

// ─── Constants ───────────────────────────────────────────────────────────────
const ITEMS: { label: string; id: Mode }[] = [
  { label: 'ABOUT',      id: 'about'      },
  { label: 'SKILLS',     id: 'skills'     },
  { label: 'PROJECTS',   id: 'projects'   },
  { label: 'EXPERIENCE', id: 'experience' },
  { label: 'CONTACT',    id: 'contact'    },
];
const N          = ITEMS.length;
const SEG_DEG    = 360 / N; // 72°
const R_TICK_IN  = 168;
const R_TICK_OUT = 178;
const R_SEG_OUT  = 154;
const R_SEG_IN   = 94;
const R_INNER    = 82;
const R_CORE     = 68;
const R_BTN      = 44;

// ─── SVG helpers ─────────────────────────────────────────────────────────────
function d2r(d: number) { return (d * Math.PI) / 180; }

function segPath(i: number, r1: number, r2: number, gapDeg = 3): string {
  const a1 = d2r(i * SEG_DEG - 90 + gapDeg / 2);
  const a2 = d2r((i + 1) * SEG_DEG - 90 - gapDeg / 2);
  const [c1,s1,c2,s2] = [Math.cos(a1),Math.sin(a1),Math.cos(a2),Math.sin(a2)];
  return [
    `M ${c1*r1} ${s1*r1}`, `L ${c1*r2} ${s1*r2}`,
    `A ${r2} ${r2} 0 0 1 ${c2*r2} ${s2*r2}`, `L ${c2*r1} ${s2*r1}`,
    `A ${r1} ${r1} 0 0 0 ${c1*r1} ${s1*r1} Z`,
  ].join(' ');
}

function labelXY(i: number, r: number): [number, number] {
  const a = d2r(i * SEG_DEG - 90 + SEG_DEG / 2);
  return [Math.cos(a) * r, Math.sin(a) * r];
}

function buildTicks() {
  return Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2;
    const major = i % 12 === 0;
    const r1 = major ? R_TICK_IN - 5 : R_TICK_IN;
    return { x1: Math.cos(a)*r1, y1: Math.sin(a)*r1, x2: Math.cos(a)*R_TICK_OUT, y2: Math.sin(a)*R_TICK_OUT, major };
  });
}
const TICKS = buildTicks();

// ─── Phase type ───────────────────────────────────────────────────────────────
type Phase = 'idle' | 'open' | 'locking' | 'energizing' | 'collapsing';

// ─── Component ───────────────────────────────────────────────────────────────
export function OmnitrixDevice({ onActivate }: { onActivate: (m: Mode) => void }) {
  const [phase, setPhase]       = useState<Phase>('idle');
  const [dialAngle, setDialAngle] = useState(0);   // rotation of segment ring (degrees)
  const [dragging, setDragging]   = useState(false);
  const [flash, setFlash]         = useState(false);

  const svgRef   = useRef<SVGSVGElement>(null);
  const dragRef  = useRef<{ startMouse: number; startDial: number } | null>(null);
  const wrapAnim = useAnimation();

  // Active index = segment closest to 12-o-clock
  const activeIndex = ((Math.round(-dialAngle / SEG_DEG) % N) + N) % N;

  // ── Pointer helpers ───────────────────────────────────────────────────────
  const getMouseAngle = useCallback((cx: number, cy: number): number => {
    if (!svgRef.current) return 0;
    const rect = svgRef.current.getBoundingClientRect();
    return Math.atan2(cy - (rect.top + rect.height / 2), cx - (rect.left + rect.width / 2)) * 180 / Math.PI;
  }, []);

  const getDistFromCenter = useCallback((cx: number, cy: number): number => {
    if (!svgRef.current) return 0;
    const rect = svgRef.current.getBoundingClientRect();
    const scale = rect.width / 410; // viewBox width
    const dx = cx - (rect.left + rect.width / 2);
    const dy = cy - (rect.top + rect.height / 2);
    return Math.sqrt(dx * dx + dy * dy) / scale;
  }, []);

  // ── Drag ─────────────────────────────────────────────────────────────────
  const onPointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (phase !== 'open') return;
    const dist = getDistFromCenter(e.clientX, e.clientY);
    if (dist < R_SEG_IN - 10 || dist > R_SEG_OUT + 20) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startMouse: getMouseAngle(e.clientX, e.clientY), startDial: dialAngle };
    setDragging(true);
  }, [phase, dialAngle, getMouseAngle, getDistFromCenter]);

  const onPointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !dragRef.current) return;
    let delta = getMouseAngle(e.clientX, e.clientY) - dragRef.current.startMouse;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    setDialAngle(dragRef.current.startDial + delta);
  }, [dragging, getMouseAngle]);

  const onPointerUp = useCallback(() => {
    if (!dragging) return;
    setDragging(false);
    dragRef.current = null;
    // Snap to nearest segment
    const idx = ((Math.round(-dialAngle / SEG_DEG) % N) + N) % N;
    setDialAngle(-idx * SEG_DEG);
  }, [dragging, dialAngle]);

  // ── Transformation sequence ───────────────────────────────────────────────
  const handleCenterClick = useCallback(() => {
    if (phase === 'idle') {
      setPhase('open');
      return;
    }
    if (phase !== 'open') return;

    const targetMode = ITEMS[activeIndex].id;

    // STEP 1 — LOCK (0–150ms)
    setPhase('locking');

    // STEP 2 — SPIN + energy build (150–450ms)
    setTimeout(() => {
      setPhase('energizing');

      // STEP 3 — Energy flash (at ~200ms into energizing)
      setTimeout(() => {
        setFlash(true);
        setTimeout(() => setFlash(false), 200);
      }, 200);

      // STEP 4 — COLLAPSE (at 450ms total = 300ms after energizing starts)
      setTimeout(() => {
        setPhase('collapsing');
        wrapAnim.start({
          scale: 0.55,
          opacity: 0,
          transition: { duration: 0.22, ease: [0.7, 0, 1, 0.6] },
        });

        // STEP 5 — Fire navigation (at 700ms total)
        setTimeout(() => {
          onActivate(targetMode);
          // Reset for next visit
          setTimeout(() => {
            setPhase('idle');
            setDialAngle(0);
            wrapAnim.set({ scale: 1, opacity: 1 });
          }, 80);
        }, 250);
      }, 300);
    }, 150);
  }, [phase, activeIndex, onActivate, wrapAnim]);

  // Reform animation when returning to core (device becomes visible again)
  useEffect(() => {
    if (phase === 'idle') {
      wrapAnim.start({
        scale: 1,
        opacity: 1,
        transition: { duration: 0.45, ease: [0.17, 0.67, 0.3, 1.2] },
      });
    }
  }, [phase, wrapAnim]);

  // ── Derived visual state ──────────────────────────────────────────────────
  const isOpen        = phase === 'open' || phase === 'locking' || phase === 'energizing' || phase === 'collapsing';
  const isLocking     = phase === 'locking';
  const isEnergizing  = phase === 'energizing' || phase === 'collapsing';

  // Ring rotation speeds (CSS animation-duration)
  const outerSpeed = isEnergizing ? '0.45s' : isLocking ? '60s' : isOpen ? '6s' : '11s';
  const innerSpeed = isEnergizing ? '0.35s' : isOpen ? '4s' : '19s';

  const snapTransition = dragging
    ? 'none'
    : 'transform 0.38s cubic-bezier(0.17, 0.67, 0.3, 1.3)';

  return (
    <div className="relative flex items-center justify-center select-none" style={{ width: 420, height: 460 }}>

      {/* ── Energy flash overlay ── */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key="flash"
            className="absolute inset-0 rounded-full pointer-events-none z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.75, 0] }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{ background: 'radial-gradient(circle at center, rgba(0,255,156,0.9) 0%, rgba(0,255,156,0.3) 40%, transparent 70%)' }}
          />
        )}
      </AnimatePresence>

      {/* ── Device wrapper (collapse/reform target) ── */}
      <motion.div animate={wrapAnim} style={{ transformOrigin: 'center', willChange: 'transform, opacity' }}>
        <svg
          ref={svgRef}
          viewBox="-210 -210 420 420"
          width="420"
          height="420"
          className="overflow-visible"
          style={{ cursor: dragging ? 'grabbing' : (phase === 'open' ? 'grab' : 'default') }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {/* ══ LAYER 0: Glow halo ══ */}
          <motion.circle cx="0" cy="0" r="190"
            fill="none" stroke="rgba(0,255,156,0.06)" strokeWidth="30"
            animate={isEnergizing
              ? { opacity: [0.3, 1, 0.3], r: [188, 195, 188] }
              : { opacity: [0.1, 0.3, 0.1], r: [188, 190, 188] }}
            transition={{ duration: isEnergizing ? 0.4 : 3, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* ══ LAYER 1: Fixed tick ring ══ */}
          <g>
            <circle cx="0" cy="0" r={R_TICK_OUT} fill="none" stroke="rgba(0,255,156,0.07)" strokeWidth="8" />
            {TICKS.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
                stroke={t.major ? 'rgba(0,255,156,0.55)' : 'rgba(0,255,156,0.16)'}
                strokeWidth={t.major ? 2 : 0.9}
              />
            ))}
            {/* Corner arc brackets */}
            {[0, 90, 180, 270].map((deg, i) => {
              const r = 196;
              const a1 = d2r(deg - 14), a2 = d2r(deg + 14);
              return (
                <path key={i}
                  d={`M ${Math.cos(a1)*r} ${Math.sin(a1)*r} A ${r} ${r} 0 0 1 ${Math.cos(a2)*r} ${Math.sin(a2)*r}`}
                  fill="none" stroke="rgba(0,255,156,0.45)" strokeWidth="3.5" strokeLinecap="round"
                />
              );
            })}
          </g>

          {/* ══ LAYER 2: Mechanical outer ring (rotates) ══ */}
          <g style={{
            animation: `spin ${outerSpeed} linear infinite`,
            transformOrigin: 'center',
            willChange: 'transform',
          }}>
            <circle cx="0" cy="0" r="160" fill="none" stroke="rgba(0,255,156,0.2)" strokeWidth="4" />
            <circle cx="0" cy="0" r="156" fill="none" stroke="rgba(0,255,156,0.07)" strokeWidth="2" strokeDasharray="4 6" />
            {/* 5 heavy markers for segment alignment */}
            {Array.from({ length: 5 }, (_, i) => {
              const a = d2r(i * SEG_DEG - 90);
              return (
                <line key={i}
                  x1={Math.cos(a) * 152} y1={Math.sin(a) * 152}
                  x2={Math.cos(a) * 164} y2={Math.sin(a) * 164}
                  stroke="rgba(0,255,156,0.6)" strokeWidth="3"
                />
              );
            })}
            {/* Node dots */}
            {[45, 135, 225, 315].map((deg, i) => (
              <circle key={i} cx={Math.cos(d2r(deg)) * 160} cy={Math.sin(d2r(deg)) * 160} r="4" fill="rgba(0,255,156,0.45)" />
            ))}
          </g>

          {/* ══ LAYER 3: Selector ring (drag-rotatable) ══ */}
          <g style={{
            transform: `rotate(${dialAngle}deg)`,
            transition: snapTransition,
            transformOrigin: 'center',
            willChange: 'transform',
          }}>
            {ITEMS.map((item, i) => {
              const isActive  = i === activeIndex;
              const isLocked  = isLocking && isActive;
              const dimmed    = (isLocking || isEnergizing) && !isActive;
              const [lx, ly]  = labelXY(i, 124);
              return (
                <g key={item.id}>
                  <path d={segPath(i, R_SEG_IN, R_SEG_OUT)}
                    fill={
                      isLocked   ? 'rgba(0,255,156,0.28)' :
                      dimmed     ? 'rgba(0,10,6,0.95)' :
                      isActive && isOpen ? 'rgba(0,255,156,0.16)' :
                      'rgba(0,10,6,0.92)'
                    }
                    stroke={
                      isLocked   ? '#00ff9c' :
                      dimmed     ? 'rgba(0,255,156,0.06)' :
                      isActive && isOpen ? 'rgba(0,255,156,0.65)' :
                      'rgba(0,255,156,0.2)'
                    }
                    strokeWidth={isLocked ? 3 : isActive && isOpen ? 2 : 1}
                    style={{ transition: 'fill 0.2s, stroke 0.2s, stroke-width 0.2s' }}
                  />
                  {/* Outer edge dot for active */}
                  {isActive && isOpen && (() => {
                    const [dx, dy] = labelXY(i, 148);
                    return <circle cx={dx} cy={dy} r="3" fill="#00ff9c" opacity={isLocked ? 1 : 0.7} />;
                  })()}
                  <text x={lx} y={ly}
                    textAnchor="middle" dominantBaseline="middle"
                    fill={
                      isLocked   ? '#00ff9c' :
                      dimmed     ? 'rgba(0,255,156,0.12)' :
                      isActive && isOpen ? 'rgba(0,255,156,0.95)' :
                      'rgba(0,255,156,0.38)'
                    }
                    fontSize={isActive && isOpen ? '11' : '9.5'}
                    fontFamily="Menlo, monospace" fontWeight="bold" letterSpacing="1.5"
                    style={{ pointerEvents: 'none', userSelect: 'none', transition: 'fill 0.2s, font-size 0.15s' }}
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </g>

          {/* ══ Fixed selector indicator (triangle at 12 o'clock) ══ */}
          <AnimatePresence>
            {isOpen && (
              <motion.g key="indicator"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <polygon points="0,-165 -6,-153 6,-153"
                  fill={isLocking || isEnergizing ? '#00ff9c' : 'rgba(0,255,156,0.75)'}
                  style={{ filter: isLocking ? 'drop-shadow(0 0 4px #00ff9c)' : undefined }}
                />
                <line x1="0" y1="-155" x2="0" y2="-158"
                  stroke="rgba(0,255,156,0.4)" strokeWidth="1" />
              </motion.g>
            )}
          </AnimatePresence>

          {/* ══ LAYER 4: Inner ring (counter-rotate) ══ */}
          <g style={{
            animation: `spinReverse ${innerSpeed} linear infinite`,
            transformOrigin: 'center',
            willChange: 'transform',
          }}>
            <circle cx="0" cy="0" r={R_INNER + 6} fill="none" stroke="rgba(0,255,156,0.25)" strokeWidth="3.5" />
            <circle cx="0" cy="0" r={R_INNER} fill="none" stroke="rgba(0,255,156,0.1)" strokeWidth="1.5" strokeDasharray="5 4" />
          </g>

          {/* ══ LAYER 5: Core reactor ══ */}
          {/* Wide ambient glow */}
          <motion.circle cx="0" cy="0" r={R_CORE + 8}
            fill="none" stroke="rgba(60,255,0,0.12)" strokeWidth="20"
            animate={isEnergizing
              ? { opacity: [0.4, 0.9, 0.4] }
              : { opacity: [0.15, 0.4, 0.15] }}
            transition={{ duration: isEnergizing ? 0.4 : 3, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Base fill — dark green */}
          <circle cx="0" cy="0" r={R_CORE} fill="#010d02" />

          {/* Outer green ring — thick, bright (matches image 3 aesthetic) */}
          <motion.circle cx="0" cy="0" r={R_CORE - 5}
            fill="none"
            stroke={isEnergizing ? '#aaff00' : '#33ff00'}
            strokeWidth={isEnergizing ? 13 : 10}
            animate={isEnergizing
              ? { opacity: [0.7, 1, 0.7] }
              : { opacity: [0.65, 0.95, 0.65] }}
            transition={{ duration: isEnergizing ? 0.35 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ filter: 'drop-shadow(0 0 8px rgba(60,255,0,0.8))' }}
          />

          {/* Inner black space (inside the green ring) */}
          <circle cx="0" cy="0" r={R_CORE - 12} fill="#010802" />

          {/* Subtle dot pattern */}
          {Array.from({ length: 5 }, (_, row) =>
            Array.from({ length: 5 }, (_, col) => {
              const x = (col - 2) * 16;
              const y = (row - 2) * 16;
              if (x * x + y * y > (R_CORE - 14) * (R_CORE - 14)) return null;
              return (
                <circle key={`${row}-${col}`} cx={x} cy={y} r="1.5"
                  fill="rgba(60,255,0,0.1)" />
              );
            })
          )}

          {/* Inner energy ring (rotating slowly) */}
          <motion.circle cx="0" cy="0" r="52"
            fill="none" stroke="rgba(60,255,0,0.22)" strokeWidth="1.8"
            strokeDasharray={isEnergizing ? '4 2' : '6 5'}
            style={{ transformOrigin: '0 0' }}
            animate={isEnergizing ? { rotate: 360 } : { rotate: -360 }}
            transition={{ duration: isEnergizing ? 0.8 : 14, repeat: Infinity, ease: 'linear' }}
          />

          {/* Vibration group during energizing */}
          <motion.g
            animate={isEnergizing ? { x: [0, 1.5, -1.5, 1, -1, 0] } : { x: 0 }}
            transition={isEnergizing ? { duration: 0.12, repeat: 8, ease: 'linear' } : {}}
          >
            {/* ── Omnitrix hourglass symbol — large and faithful to reference ── */}
            <motion.g
              animate={isEnergizing ? { opacity: [0.9, 1, 0.9] } : { opacity: [0.82, 1, 0.82] }}
              transition={{ duration: isEnergizing ? 0.35 : 1.8, repeat: Infinity }}
              style={{ filter: isEnergizing
                ? 'drop-shadow(0 0 10px rgba(100,255,0,1))'
                : 'drop-shadow(0 0 6px rgba(80,255,0,0.85))' }}
            >
              {/* Top half */}
              <path
                d="M -5 0 C -18 -4 -28 -13 -28 -23 C -28 -36 -18 -44 0 -44 C 18 -44 28 -36 28 -23 C 28 -13 18 -4 5 0 Z"
                fill="#44ff00"
              />
              {/* Bottom half */}
              <path
                d="M -5 0 C -18 4 -28 13 -28 23 C -28 36 -18 44 0 44 C 18 44 28 36 28 23 C 28 13 18 4 5 0 Z"
                fill="#44ff00"
              />
              {/* Center pinch highlight */}
              <ellipse cx="0" cy="0" rx="4" ry="2.2" fill="white" opacity="0.65" />
              {/* Top half inner highlight */}
              <ellipse cx="0" cy="-26" rx="9" ry="5" fill="rgba(255,255,255,0.18)" />
              {/* Bottom half inner highlight */}
              <ellipse cx="0" cy="26"  rx="9" ry="5" fill="rgba(255,255,255,0.18)" />
            </motion.g>
          </motion.g>

          {/* ══ LAYER 6: Center button (invisible hit target + label) ══ */}
          <motion.g onClick={handleCenterClick} style={{ cursor: 'pointer' }} whileTap={{ scale: 0.9 }}>
            {/* Invisible hit area */}
            <circle cx="0" cy="0" r={R_BTN + 8} fill="transparent" />
            {/* Press indicator ring */}
            <motion.circle cx="0" cy="0" r={R_BTN + 12}
              fill="none" stroke="rgba(60,255,0,0.45)" strokeWidth="2"
              animate={isEnergizing || isLocking
                ? { r: [R_BTN + 12, R_BTN + 18, R_BTN + 12], opacity: [0.6, 1, 0.6] }
                : { r: [R_BTN + 12, R_BTN + 15, R_BTN + 12], opacity: [0.25, 0.55, 0.25] }}
              transition={{ duration: isEnergizing ? 0.3 : 2.5, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Label */}
            <text x="0" y={R_CORE + 14}
              textAnchor="middle"
              fill="rgba(60,255,0,0.45)"
              fontSize="6.5" fontFamily="Menlo, monospace" letterSpacing="2">
              {phase === 'idle' ? 'ACTIVATE' : phase === 'open' ? 'CONFIRM' : ''}
            </text>
          </motion.g>
        </svg>
      </motion.div>

      {/* ── Status label ── */}
      <div className="absolute -bottom-9 left-0 right-0 flex justify-center pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.p key={phase}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="text-xs font-mono tracking-[0.3em] uppercase"
            style={{ color: 'rgba(0,255,156,0.5)' }}
          >
            {phase === 'idle'       && '● STANDBY · CLICK TO ACTIVATE'}
            {phase === 'open'       && '◎ DRAG TO SELECT · CLICK TO CONFIRM'}
            {phase === 'locking'    && '⬤ SELECTION LOCKED'}
            {phase === 'energizing' && '⚡ ENERGY BUILD · TRANSFORMING'}
            {phase === 'collapsing' && '◉ SYSTEM COLLAPSE'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
