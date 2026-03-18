import { motion } from 'framer-motion';

const SKILLS = [
  { label: 'HTML', pct: 95, level: 'Advanced' },
  { label: 'CSS', pct: 90, level: 'Advanced' },
  { label: 'JavaScript', pct: 88, level: 'Advanced' },
  { label: 'React', pct: 85, level: 'Advanced' },
  { label: 'TypeScript', pct: 75, level: 'Intermediate' },
  { label: 'Tailwind', pct: 88, level: 'Advanced' },
  { label: 'Node.js', pct: 70, level: 'Intermediate' },
  { label: 'Git', pct: 80, level: 'Advanced' },
];

const r = 44;
const circ = 2 * Math.PI * r;

function SkillOrb({ label, pct, level, delay }: { label: string; pct: number; level: string; delay: number }) {
  const offset = circ - (pct / 100) * circ;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, delay, type: 'spring', stiffness: 200, damping: 18 }}
      whileHover={{ scale: 1.08, y: -4 }}
      className="group flex flex-col items-center gap-3 cursor-default"
      style={{ willChange: 'transform, opacity' }}
    >
      <div className="relative w-[110px] h-[110px] flex items-center justify-center">
        {/* Glow bg */}
        <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'radial-gradient(circle, rgba(0,255,156,0.08) 0%, transparent 70%)' }} />
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(0,255,156,0.1)" strokeWidth="5" />
          <motion.circle cx="55" cy="55" r={r} fill="none"
            stroke="#00ff9c" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={circ} initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.3, delay: delay + 0.2, ease: 'easeOut' }}
            style={{ willChange: 'stroke-dashoffset', filter: 'drop-shadow(0 0 3px rgba(0,255,156,0.6))' }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute flex flex-col items-center">
          <span className="text-[10px] font-bold font-mono tracking-wider text-primary text-center leading-tight uppercase">{level}</span>
          <span className="text-lg font-display font-black text-foreground group-hover:text-primary transition-colors">{pct}<span className="text-xs">%</span></span>
        </div>
        {/* Outer glow ring on hover */}
        <div className="absolute inset-[-4px] rounded-full border border-primary/0 group-hover:border-primary/30 transition-colors duration-300" />
      </div>
      <span className="font-mono text-sm font-bold text-muted-foreground group-hover:text-primary transition-colors duration-200 tracking-wider">{label}</span>
    </motion.div>
  );
}

export function SkillsSection() {
  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-16">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight">
          <span className="text-primary" style={{ textShadow: '0 0 12px rgba(0,255,156,0.5)' }}>&gt;</span> MODULE: CAPABILITIES
        </h2>
      </motion.div>

      {/* Central capabilities hub */}
      <div className="relative flex items-center justify-center mb-12">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/20"
            style={{ animation: 'spin 20s linear infinite', willChange: 'transform' }} />
          <div className="absolute inset-3 rounded-full border border-primary/15"
            style={{ animation: 'spinReverse 14s linear infinite', willChange: 'transform' }} />
          <div className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ background: 'radial-gradient(circle, rgba(0,255,156,0.12) 0%, transparent 70%)', border: '1px solid rgba(0,255,156,0.25)' }}>
            <span className="font-mono text-xs font-bold text-primary text-center leading-tight tracking-wider">SKILL<br/>MATRIX</span>
          </div>
        </div>
      </div>

      {/* Skills grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-8 justify-items-center">
        {SKILLS.map((s, i) => (
          <SkillOrb key={s.label} {...s} delay={i * 0.08} />
        ))}
      </div>

      {/* Energy level bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="mt-16 p-6 border border-primary/20 rounded-xl"
        style={{ background: 'rgba(0,255,156,0.03)' }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase">Overall Capability Level</span>
          <span className="font-mono text-sm text-primary font-bold">83%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: '83%' }}
            transition={{ duration: 1.5, delay: 1.2, ease: 'easeOut' }}
            style={{ background: 'linear-gradient(90deg, rgba(0,255,156,0.5) 0%, #00ff9c 100%)', boxShadow: '0 0 10px rgba(0,255,156,0.4)' }}
          />
        </div>
      </motion.div>
    </div>
  );
}
