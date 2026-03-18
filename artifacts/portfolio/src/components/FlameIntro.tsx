/**
 * FlameIntro — full-screen Omnitrix energy sequence
 *
 * Stage 2  : Live plasma energy fills the screen (idle, waiting for hover)
 * Stage 3  : First hover → 5-phase absorption → core forms → name reveals
 * Stage 4+ : onComplete() called, main app takes over
 */
import { useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

// ─── Hourglass symbol (two lens-halves meeting at y=0) ───────────────────────
const HG_TOP = `M -5 0 C -18 -4 -28 -13 -28 -23 C -28 -36 -18 -44 0 -44
                C 18 -44 28 -36 28 -23 C 28 -13 18 -4 5 0 Z`;
const HG_BOT = `M -5 0 C -18 4 -28 13 -28 23 C -28 36 -18 44 0 44
                C 18 44 28 36 28 23 C 28 13 18 4 5 0 Z`;

// ─── Plasma blob paths (top) — wide organic shapes ───────────────────────────
// Outer blob — the widest, most irregular silhouette
const T_OUTER = `
  M 0 -32
  C -22 -55  -55 -72  -50 -110
  C -46 -140  -65 -158  -45 -190
  C -30 -215  -14 -232  0 -238
  C 14 -232   30 -215   45 -190
  C 65 -158   46 -140   50 -110
  C 55 -72    22 -55    0 -32 Z
`;
// Inner core body — narrower, brighter
const T_INNER = `
  M 0 -32
  C -10 -58  -28 -82  -22 -118
  C -17 -148  -30 -170  -14 -200
  C -6 -220   0 -235   0 -235
  C 6 -220    14 -200  30 -170
  C 17 -148   22 -118  28 -82
  C 10 -58    0 -32    0 -32 Z
`;
// Side blob that gives width variation (tilted left)
const T_SIDE_L = `
  M -18 -65
  C -45 -82  -62 -110  -52 -140
  C -44 -164  -58 -185  -38 -208
  C -24 -224  -8 -232  -2 -235
  C 6 -222   8 -200   -4 -178
  C -14 -155  -4 -130  -8 -108
  C -12 -88   -8 -72   -18 -65 Z
`;
const T_SIDE_R = `
  M 18 -65
  C 45 -82   62 -110   52 -140
  C 44 -164  58 -185   38 -208
  C 24 -224  8 -232    2 -235
  C -6 -222  -8 -200   4 -178
  C 14 -155  4 -130    8 -108
  C 12 -88   8 -72     18 -65 Z
`;

// ─── Plasma blob paths (bottom) ───────────────────────────────────────────────
const B_OUTER = `
  M 0 32
  C -22 55   -55 72   -50 110
  C -46 140  -65 158  -45 190
  C -30 215  -14 232  0 238
  C 14 232   30 215   45 190
  C 65 158   46 140   50 110
  C 55 72    22 55    0 32 Z
`;
const B_INNER = `
  M 0 32
  C -10 58   -28 82   -22 118
  C -17 148  -30 170  -14 200
  C -6 220   0 235    0 235
  C 6 220    14 200   30 170
  C 17 148   22 118   28 82
  C 10 58    0 32     0 32 Z
`;
const B_SIDE_L = `
  M -18 65
  C -45 82   -62 110  -52 140
  C -44 164  -58 185  -38 208
  C -24 224  -8 232   -2 235
  C 6 222    8 200    -4 178
  C -14 155  -4 130   -8 108
  C -12 88   -8 72    -18 65 Z
`;
const B_SIDE_R = `
  M 18 65
  C 45 82    62 110   52 140
  C 44 164   58 185   38 208
  C 24 224   8 232    2 235
  C -6 222   -8 200   4 178
  C 14 155   4 130    8 108
  C 12 88    8 72     18 65 Z
`;

// ─── Dark negative-space cutouts (overlaid on green to match reference) ───────
const D_T1 = `M -8 -115 C -30 -128 -42 -148 -28 -170 C -16 -188 0 -182 10 -168 C 22 -150 18 -130 -8 -115 Z`;
const D_T2 = `M 22 -78 C 38 -92 46 -112 35 -128 C 24 -142 8 -138 2 -124 C -4 -110 8 -96 22 -78 Z`;
const D_T3 = `M -30 -82 C -48 -96 -50 -120 -38 -135 C -28 -148 -14 -140 -10 -128 C -5 -116 -12 -102 -30 -82 Z`;
const D_T4 = `M 5 -175 C -10 -185 -18 -200 -8 -214 C 0 -226 14 -220 18 -208 C 22 -196 16 -186 5 -175 Z`;
const D_B1 = `M -8 115 C -30 128 -42 148 -28 170 C -16 188 0 182 10 168 C 22 150 18 130 -8 115 Z`;
const D_B2 = `M 22 78 C 38 92 46 112 35 128 C 24 142 8 138 2 124 C -4 110 8 96 22 78 Z`;
const D_B3 = `M -28 80 C -46 94 -48 118 -36 133 C -26 146 -12 138 -8 126 C -4 114 -12 100 -28 80 Z`;

// ─── White plasma arc paths (spine + side arcs) ───────────────────────────────
const SPINE_T  = `M 0 -32 C 4 -72 -10 -115 3 -158 C 12 -192 -4 -218 0 -238`;
const SPINE_B  = `M 0 32 C -4 72 10 115 -3 158 C -12 192 4 218 0 238`;
const ARC_TL1  = `M -10 -45 C -35 -72 -48 -108 -32 -140`;
const ARC_TR1  = `M 10 -52 C 38 -80 52 -118 36 -152`;
const ARC_TL2  = `M -22 -85 C -44 -108 -46 -138 -28 -162`;
const ARC_TR2  = `M 24 -95 C 46 -118 42 -150 22 -175`;
const ARC_BL1  = `M -10 45 C -35 72 -48 108 -32 140`;
const ARC_BR1  = `M 10 52 C 38 80 52 118 36 152`;
const ARC_BL2  = `M -22 85 C -44 108 -46 138 -28 162`;
const ARC_BR2  = `M 24 95 C 46 118 42 150 22 175`;

type Phase = 'idle' | 'p1' | 'p2' | 'p3' | 'p4' | 'revealed';

export function FlameIntro({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [showName, setShowName] = useState(false);
  const [flash, setFlash]   = useState(false);
  const triggered = useRef(false);

  const flameCtrl = useAnimation();
  const coreCtrl  = useAnimation();

  const activate = useCallback(async () => {
    if (triggered.current) return;
    triggered.current = true;

    // ── Phase 1: energy bends toward center (0–300ms) ─────────────────────
    setPhase('p1');
    flameCtrl.start({ rotate: 180, transition: { duration: 0.3, ease: [0.3, 0, 0.7, 1] } });

    await sleep(300);

    // ── Phase 2: vortex spins around core (300–800ms) ─────────────────────
    setPhase('p2');
    flameCtrl.start({ rotate: 540, scale: 0.7, transition: { duration: 0.5, ease: 'easeInOut' } });

    await sleep(500);

    // ── Phase 3: tighten / pull inward (800–1200ms) ───────────────────────
    setPhase('p3');
    flameCtrl.start({ scale: 0.25, rotate: 900, transition: { duration: 0.4, ease: [0.6, 0, 1, 0.5] } });
    coreCtrl.start({ scale: [1, 1.25], transition: { duration: 0.4, ease: 'easeOut' } });

    await sleep(400);

    // ── Phase 4: collapse into bright sphere + flash (1200–1500ms) ────────
    setPhase('p4');
    flameCtrl.start({ scale: 0, opacity: 0, transition: { duration: 0.25, ease: [0.8, 0, 1, 0.6] } });
    setFlash(true);
    setTimeout(() => setFlash(false), 300);
    coreCtrl.start({
      scale: [1.25, 1.9, 1],
      transition: { duration: 0.45, ease: 'easeOut', times: [0, 0.45, 1] },
    });

    await sleep(450);

    // ── Phase 5: core is stable, name appears ─────────────────────────────
    setPhase('revealed');
    setShowName(true);

    await sleep(1400);
    onComplete();
  }, [flameCtrl, coreCtrl, onComplete]);

  const isActive = phase === 'idle' || phase === 'p1';

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-black overflow-hidden">

      {/* ── Green energy flash ── */}
      <AnimatePresence>
        {flash && (
          <motion.div key="flash" className="fixed inset-0 pointer-events-none z-50"
            style={{
              background:
                'radial-gradient(circle at center, rgba(180,255,50,0.9) 0%, rgba(0,255,100,0.5) 35%, transparent 65%)',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.6, 0] }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* ── Name reveal ── */}
      <AnimatePresence>
        {showName && (
          <motion.div key="name"
            className="absolute flex flex-col items-center gap-2 z-10"
            style={{ top: '10%' }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-black uppercase tracking-tighter">
              SUNNY{' '}
              <span className="text-primary"
                style={{ textShadow: '0 0 30px rgba(100,255,0,0.8), 0 0 70px rgba(0,255,80,0.3)' }}>
                PRASAD
              </span>
            </h1>
            <p className="font-mono text-muted-foreground text-sm md:text-base uppercase tracking-[0.42em]">
              Frontend Developer
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Device area ── */}
      <div className="relative flex items-center justify-center" style={{ width: 360, height: 580 }}>

        {/* ── PLASMA ENERGY LAYER ── rotates during activation */}
        <motion.div animate={flameCtrl}
          className="absolute inset-0 pointer-events-none"
          style={{ transformOrigin: 'center center' }}
        >
          <svg viewBox="-170 -290 340 580" width="360" height="580" style={{ overflow: 'visible' }}>
            <defs>
              {/* Top gradient: lime green → yellow-green → transparent */}
              <linearGradient id="pt" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%"   stopColor="#00ff55" stopOpacity="1"  />
                <stop offset="25%"  stopColor="#55ff00" stopOpacity="0.9"/>
                <stop offset="60%"  stopColor="#aaff00" stopOpacity="0.6"/>
                <stop offset="100%" stopColor="#ccff88" stopOpacity="0"  />
              </linearGradient>
              {/* Top inner — bright white-green core */}
              <linearGradient id="ptw" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9"/>
                <stop offset="20%"  stopColor="#aaffaa" stopOpacity="0.8"/>
                <stop offset="55%"  stopColor="#55ff00" stopOpacity="0.55"/>
                <stop offset="100%" stopColor="#aaff44" stopOpacity="0"  />
              </linearGradient>
              {/* Bottom gradient */}
              <linearGradient id="pb" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#00ff55" stopOpacity="1"  />
                <stop offset="25%"  stopColor="#55ff00" stopOpacity="0.9"/>
                <stop offset="60%"  stopColor="#aaff00" stopOpacity="0.6"/>
                <stop offset="100%" stopColor="#ccff88" stopOpacity="0"  />
              </linearGradient>
              <linearGradient id="pbw" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9"/>
                <stop offset="20%"  stopColor="#aaffaa" stopOpacity="0.8"/>
                <stop offset="55%"  stopColor="#55ff00" stopOpacity="0.55"/>
                <stop offset="100%" stopColor="#aaff44" stopOpacity="0"  />
              </linearGradient>
              {/* Wide soft glow filter */}
              <filter id="pglow" x="-50%" y="-15%" width="200%" height="130%">
                <feGaussianBlur stdDeviation="8" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* ═══════════ TOP PLASMA ═══════════ */}

            {/* Wide outer glow (blurred) */}
            <path d={T_OUTER} fill="url(#pt)" opacity="0.28" filter="url(#pglow)"/>

            {/* Main body — pulsing */}
            <motion.path d={T_OUTER} fill="url(#pt)" opacity="0.82"
              animate={isActive
                ? { scaleX: [1, 1.07, 0.96, 1.04, 1], scaleY: [1, 0.97, 1.05, 0.96, 1] }
                : { scaleX: 1, scaleY: 1 }}
              transition={{ duration: 1.7, repeat: isActive ? Infinity : 0, ease: 'easeInOut' }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            />
            {/* Left side blob */}
            <motion.path d={T_SIDE_L} fill="url(#pt)" opacity="0.68"
              animate={isActive
                ? { scaleX: [1, 1.1, 0.93, 1.06, 1], opacity: [0.68, 0.85, 0.6, 0.78, 0.68] }
                : {}}
              transition={{ duration: 2.1, repeat: isActive ? Infinity : 0, delay: 0.3 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
            />
            {/* Right side blob */}
            <motion.path d={T_SIDE_R} fill="url(#pt)" opacity="0.65"
              animate={isActive
                ? { scaleX: [1, 0.94, 1.08, 0.97, 1], opacity: [0.65, 0.8, 0.58, 0.75, 0.65] }
                : {}}
              transition={{ duration: 1.9, repeat: isActive ? Infinity : 0, delay: 0.5 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
            />
            {/* Inner bright body */}
            <motion.path d={T_INNER} fill="url(#ptw)" opacity="0.9"
              animate={isActive
                ? { scaleX: [0.55, 0.65, 0.5, 0.62, 0.55], opacity: [0.9, 1, 0.75, 0.95, 0.9] }
                : { scaleX: 0.55, opacity: 0.85 }}
              transition={{ duration: 1.3, repeat: isActive ? Infinity : 0, delay: 0.1 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center bottom' }}
            />

            {/* Dark negative-space cutouts (match reference black holes in green) */}
            <path d={D_T1} fill="rgba(0,0,0,0.82)"/>
            <path d={D_T2} fill="rgba(0,0,0,0.78)"/>
            <path d={D_T3} fill="rgba(0,0,0,0.75)"/>
            <path d={D_T4} fill="rgba(0,0,0,0.72)"/>
            {/* Small dark droplets */}
            <circle cx="-35" cy="-100" r="5" fill="rgba(0,0,0,0.7)"/>
            <circle cx="30"  cy="-145" r="4" fill="rgba(0,0,0,0.68)"/>
            <circle cx="-12" cy="-205" r="3.5" fill="rgba(0,0,0,0.65)"/>

            {/* White plasma arcs */}
            <motion.path d={SPINE_T} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.5" strokeLinecap="round"
              animate={isActive ? { opacity: [0.85, 0.5, 0.9, 0.55, 0.85] } : {}}
              transition={{ duration: 1.9, repeat: isActive ? Infinity : 0 }}
            />
            {[
              { d: ARC_TL1, delay: 0.2, w: 1.5 }, { d: ARC_TR1, delay: 0.0, w: 1.5 },
              { d: ARC_TL2, delay: 0.4, w: 1.0 }, { d: ARC_TR2, delay: 0.6, w: 1.0 },
            ].map((a, i) => (
              <motion.path key={i} d={a.d} fill="none"
                stroke="rgba(255,255,255,0.6)" strokeWidth={a.w} strokeLinecap="round"
                animate={isActive ? { opacity: [0.6, 0.3, 0.7, 0.35, 0.6] } : {}}
                transition={{ duration: 1.5 + i * 0.2, repeat: isActive ? Infinity : 0, delay: a.delay }}
              />
            ))}

            {/* ═══════════ BOTTOM PLASMA ═══════════ */}

            <path d={B_OUTER} fill="url(#pb)" opacity="0.28" filter="url(#pglow)"/>
            <motion.path d={B_OUTER} fill="url(#pb)" opacity="0.78"
              animate={isActive
                ? { scaleX: [1, 0.96, 1.06, 0.97, 1], scaleY: [1, 1.04, 0.96, 1.03, 1] }
                : {}}
              transition={{ duration: 1.8, repeat: isActive ? Infinity : 0, delay: 0.18 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
            />
            <motion.path d={B_SIDE_L} fill="url(#pb)" opacity="0.64"
              animate={isActive
                ? { scaleX: [1, 1.08, 0.94, 1.05, 1], opacity: [0.64, 0.8, 0.57, 0.74, 0.64] }
                : {}}
              transition={{ duration: 2.0, repeat: isActive ? Infinity : 0, delay: 0.42 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'right top' }}
            />
            <motion.path d={B_SIDE_R} fill="url(#pb)" opacity="0.62"
              animate={isActive
                ? { scaleX: [1, 0.95, 1.07, 0.98, 1], opacity: [0.62, 0.76, 0.55, 0.72, 0.62] }
                : {}}
              transition={{ duration: 1.95, repeat: isActive ? Infinity : 0, delay: 0.6 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'left top' }}
            />
            <motion.path d={B_INNER} fill="url(#pbw)" opacity="0.88"
              animate={isActive
                ? { scaleX: [0.52, 0.62, 0.48, 0.6, 0.52], opacity: [0.88, 1, 0.72, 0.92, 0.88] }
                : { scaleX: 0.52, opacity: 0.85 }}
              transition={{ duration: 1.4, repeat: isActive ? Infinity : 0, delay: 0.08 }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}
            />

            <path d={D_B1} fill="rgba(0,0,0,0.82)"/>
            <path d={D_B2} fill="rgba(0,0,0,0.76)"/>
            <path d={D_B3} fill="rgba(0,0,0,0.73)"/>
            <circle cx="-32" cy="102" r="5"   fill="rgba(0,0,0,0.7)"/>
            <circle cx="28"  cy="148" r="4"   fill="rgba(0,0,0,0.67)"/>
            <circle cx="-10" cy="202" r="3.5" fill="rgba(0,0,0,0.64)"/>

            <motion.path d={SPINE_B} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.5" strokeLinecap="round"
              animate={isActive ? { opacity: [0.85, 0.5, 0.9, 0.55, 0.85] } : {}}
              transition={{ duration: 2.0, repeat: isActive ? Infinity : 0, delay: 0.4 }}
            />
            {[
              { d: ARC_BL1, delay: 0.1, w: 1.5 }, { d: ARC_BR1, delay: 0.3, w: 1.5 },
              { d: ARC_BL2, delay: 0.5, w: 1.0 }, { d: ARC_BR2, delay: 0.7, w: 1.0 },
            ].map((a, i) => (
              <motion.path key={i} d={a.d} fill="none"
                stroke="rgba(255,255,255,0.6)" strokeWidth={a.w} strokeLinecap="round"
                animate={isActive ? { opacity: [0.6, 0.3, 0.68, 0.35, 0.6] } : {}}
                transition={{ duration: 1.6 + i * 0.2, repeat: isActive ? Infinity : 0, delay: a.delay + 0.22 }}
              />
            ))}
          </svg>
        </motion.div>

        {/* ── OMNITRIX CORE (fixed, does NOT rotate with plasma) ── */}
        <motion.div animate={coreCtrl}
          className="absolute flex items-center justify-center"
          style={{ transformOrigin: 'center center', zIndex: 4,
            cursor: phase === 'idle' ? 'pointer' : 'default' }}
          onMouseEnter={activate}
          onClick={activate}
        >
          <OmnitrixCore phase={phase} />
        </motion.div>
      </div>
    </div>
  );
}

// ─── Proper Omnitrix Symbol (faithful to Ben 10 Omniverse reference) ──────────
function OmnitrixCore({ phase }: { phase: Phase }) {
  const powered = phase === 'p4' || phase === 'revealed';
  const energizing = phase === 'p3' || phase === 'p4';

  return (
    <svg viewBox="-72 -72 144 144" width="180" height="180">
      <defs>
        <radialGradient id="oc-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#001a04"/>
          <stop offset="100%" stopColor="#000801"/>
        </radialGradient>
        <radialGradient id="oc-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#66ff00" stopOpacity="0.6"/>
          <stop offset="60%"  stopColor="#00ff55" stopOpacity="0.2"/>
          <stop offset="100%" stopColor="#00ff55" stopOpacity="0"/>
        </radialGradient>
        <filter id="oc-sym-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="oc-ring-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>

      {/* ── Wide soft ambient glow (outermost) ── */}
      <motion.circle cx="0" cy="0" r="68"
        fill="url(#oc-glow)"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* ── Outer ring glow blur copy ── */}
      <circle cx="0" cy="0" r="58" fill="none"
        stroke="#44ff00" strokeWidth="14" opacity="0.25"
        filter="url(#oc-ring-glow)"
      />

      {/* ── Main housing: dark fill + thick bright green stroke (image 3) ── */}
      <circle cx="0" cy="0" r="60" fill="url(#oc-bg)"/>
      <motion.circle cx="0" cy="0" r="57" fill="none"
        stroke="#33ff00" strokeWidth="11"
        animate={energizing
          ? { stroke: ['#33ff00', '#aaff00', '#33ff00'], strokeWidth: [11, 14, 11] }
          : { stroke: '#33ff00', strokeWidth: 11 }}
        transition={{ duration: 0.5, repeat: energizing ? Infinity : 0, ease: 'easeInOut' }}
        style={{ filter: 'drop-shadow(0 0 10px rgba(80,255,0,0.9))' }}
      />

      {/* ── Inner black area (inside the green ring) ── */}
      <circle cx="0" cy="0" r="48" fill="#010d02"/>

      {/* ── Secondary thin structural ring ── */}
      <circle cx="0" cy="0" r="47" fill="none"
        stroke="rgba(80,255,0,0.25)" strokeWidth="1.5"/>

      {/* ── Subtle dot/halftone pattern (reference shows this behind symbol) ── */}
      {Array.from({ length: 6 }, (_, row) =>
        Array.from({ length: 6 }, (_, col) => {
          const x = (col - 2.5) * 14;
          const y = (row - 2.5) * 14;
          if (x * x + y * y > 42 * 42) return null;
          return (
            <circle key={`${row}-${col}`}
              cx={x} cy={y} r="1.2"
              fill="rgba(80,255,0,0.12)"
            />
          );
        })
      )}

      {/* ── Hourglass symbol — large, faithful to image 3 ── */}
      <motion.g
        filter="url(#oc-sym-glow)"
        animate={{ opacity: [0.88, 1, 0.88] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d={HG_TOP} fill="#44ff00"
          style={{ filter: 'drop-shadow(0 0 5px rgba(100,255,0,0.8))' }}
        />
        <path d={HG_BOT} fill="#44ff00"
          style={{ filter: 'drop-shadow(0 0 5px rgba(100,255,0,0.8))' }}
        />
        {/* Bright pinch highlight at center */}
        <ellipse cx="0" cy="0" rx="4" ry="2.2" fill="rgba(255,255,255,0.7)"/>
        {/* Small bright highlight on top of each half */}
        <ellipse cx="0" cy="-26" rx="8" ry="4" fill="rgba(255,255,255,0.2)" transform="rotate(-5)"/>
        <ellipse cx="0" cy="26"  rx="8" ry="4" fill="rgba(255,255,255,0.2)" transform="rotate(-5)"/>
      </motion.g>

      {/* ── Inner ring (slow rotation, idle device feel) ── */}
      <motion.circle cx="0" cy="0" r="40"
        fill="none" stroke="rgba(80,255,0,0.22)" strokeWidth="2"
        strokeDasharray="8 6"
        style={{ transformOrigin: '0 0' }}
        animate={{ rotate: 360 }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
      />

      {/* Power ring expands on p4+ */}
      <AnimatePresence>
        {powered && (
          <motion.circle key="pow" cx="0" cy="0" r="64"
            fill="none" stroke="#66ff00" strokeWidth="2.5"
            initial={{ r: 40, opacity: 0, strokeWidth: 0 }}
            animate={{ r: [40, 70, 65], opacity: [0, 0.9, 0.7], strokeWidth: [0, 3.5, 2.5] }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* Swirl rings on collapse/energize (image 2 style) */}
      {(phase === 'p3' || phase === 'p4' || phase === 'revealed') && (
        <>
          {[0, 120, 240].map((deg, i) => (
            <motion.ellipse key={i} cx="0" cy="0" rx="62" ry="22"
              fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2"
              style={{ transform: `rotate(${deg}deg)`, transformOrigin: '0 0' }}
              initial={{ opacity: 0, rx: 38, ry: 14 }}
              animate={{ opacity: [0, 0.75, 0], rx: [38, 68, 75], ry: [14, 26, 28] }}
              transition={{ duration: 0.65, ease: 'easeOut', delay: i * 0.09 }}
            />
          ))}
        </>
      )}

      {/* Hover hint */}
      {phase === 'idle' && (
        <motion.text x="0" y="68" textAnchor="middle"
          fill="rgba(80,255,0,0.55)" fontSize="7" fontFamily="Menlo,monospace" letterSpacing="2"
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        >HOVER</motion.text>
      )}
    </svg>
  );
}

function sleep(ms: number) {
  return new Promise<void>(r => setTimeout(r, ms));
}
