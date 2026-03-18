import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Mode } from '@/context/AppContext';
import { useApp } from '@/context/AppContext';

const ITEMS: { label: string; id: Mode }[] = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

const N = ITEMS.length;
const STEP = (2 * Math.PI) / N;

function miniSegPath(i: number, r1: number, r2: number, gap = 0.1): string {
  const a1 = i * STEP - Math.PI / 2 + gap;
  const a2 = (i + 1) * STEP - Math.PI / 2 - gap;
  const [c1, s1] = [Math.cos(a1), Math.sin(a1)];
  const [c2, s2] = [Math.cos(a2), Math.sin(a2)];
  return [
    `M ${c1 * r1} ${s1 * r1}`, `L ${c1 * r2} ${s1 * r2}`,
    `A ${r2} ${r2} 0 0 1 ${c2 * r2} ${s2 * r2}`, `L ${c2 * r1} ${s2 * r1}`,
    `A ${r1} ${r1} 0 0 0 ${c1 * r1} ${s1 * r1} Z`,
  ].join(' ');
}

function midPos(i: number, r: number) {
  const a = i * STEP - Math.PI / 2 + STEP / 2;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
}

interface Props {
  onNavigate: (m: Mode) => void;
  onReturnToCore: () => void;
}

export function MiniOmnitrix({ onNavigate, onReturnToCore }: Props) {
  const { mode } = useApp();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  const handleSelect = (id: Mode) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <div className="fixed top-3 right-3 z-50 flex items-center gap-2">
      {/* Return to Core */}
      <motion.button
        onClick={onReturnToCore}
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        className="px-3 py-1.5 border border-primary/40 text-primary font-mono text-xs tracking-widest rounded-lg hover:bg-primary/10 transition-colors focus:outline-none"
        style={{ textShadow: '0 0 8px rgba(0,255,156,0.5)' }}
      >
        ← CORE
      </motion.button>

      {/* Mini Omnitrix dial */}
      <div className="relative">
        <svg
          viewBox="-45 -45 90 90" width="72" height="72"
          className="cursor-pointer overflow-visible"
          onClick={() => setOpen(o => !o)}
        >
          {/* Outer ring */}
          <motion.g animate={open ? { rotate: 180 } : { rotate: 0 }} transition={{ duration: 0.45, ease: 'easeInOut' }}
            style={{ transformOrigin: 'center', willChange: 'transform' }}>
            <circle cx="0" cy="0" r="40" fill="none" stroke="rgba(0,255,156,0.3)" strokeWidth="2" strokeDasharray="5 4" />
          </motion.g>

          {/* Segments */}
          <AnimatePresence>
            {open && ITEMS.map((item, i) => {
              const [lx, ly] = midPos(i, 28);
              const isHov = hovered === i;
              const isCurrent = mode === item.id;
              return (
                <motion.g key={item.id}
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.2 }}
                  transition={{ delay: i * 0.05, duration: 0.25, type: 'spring', stiffness: 380, damping: 28 }}
                  style={{ cursor: 'pointer', willChange: 'transform, opacity' }}
                  onClick={e => { e.stopPropagation(); handleSelect(item.id); }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <path d={miniSegPath(i, 18, 40)}
                    fill={isCurrent ? 'rgba(0,255,156,0.3)' : isHov ? 'rgba(0,255,156,0.2)' : 'rgba(0,10,6,0.9)'}
                    stroke={isCurrent ? '#00ff9c' : isHov ? 'rgba(0,255,156,0.7)' : 'rgba(0,255,156,0.2)'}
                    strokeWidth={isCurrent ? 2 : 1}
                    style={{ transition: 'fill 0.15s' }}
                  />
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle"
                    fill={isCurrent || isHov ? '#00ff9c' : 'rgba(0,255,156,0.5)'}
                    fontSize="5.5" fontFamily="Menlo,monospace" fontWeight="bold" letterSpacing="1"
                    style={{ pointerEvents: 'none', userSelect: 'none', transition: 'fill 0.15s' }}
                  >
                    {item.label.slice(0, 4).toUpperCase()}
                  </text>
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* Center core */}
          <circle cx="0" cy="0" r="15" fill="#010c06" stroke="rgba(0,255,156,0.5)" strokeWidth="1.5" />
          <motion.circle cx="0" cy="0" r="7" fill="#00ff9c"
            animate={{ r: [7, 8.5, 7], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
      </div>
    </div>
  );
}
