import { motion } from 'framer-motion';

const MILESTONES = [
  { year: '2024', title: 'Advanced Frontend Development', desc: 'Complex applications, performance optimization, scalable architectures.', tags: ['React', 'TypeScript', 'Next.js'], power: 98 },
  { year: '2023', title: 'Open Source Contributions', desc: 'Collaborating with dev communities, contributing to major React projects.', tags: ['React', 'Git', 'TypeScript'], power: 82 },
  { year: '2022', title: 'Freelance Projects', desc: 'Delivered custom websites and interactive web apps for diverse clients.', tags: ['React', 'Tailwind', 'Node.js'], power: 70 },
  { year: '2021', title: 'First React Projects', desc: 'Built dynamic single-page applications, mastered component lifecycles.', tags: ['React', 'JavaScript'], power: 55 },
  { year: '2020', title: 'Started Learning Web Dev', desc: 'Mastered core fundamentals: HTML, CSS, and vanilla JavaScript.', tags: ['HTML', 'CSS', 'JS'], power: 35 },
];

export function ExperienceSection() {
  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-16">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight">
          <span className="text-primary" style={{ textShadow: '0 0 12px rgba(0,255,156,0.5)' }}>&gt;</span> MODULE: HISTORY
        </h2>
      </motion.div>

      <div className="relative">
        {/* Growing timeline line */}
        <motion.div
          className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px origin-top"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ background: 'linear-gradient(180deg, #00ff9c 0%, rgba(0,255,156,0.2) 100%)', willChange: 'transform', boxShadow: '0 0 8px rgba(0,255,156,0.3)' }}
        />

        {MILESTONES.map((item, i) => (
          <motion.div
            key={item.year}
            initial={{ opacity: 0, x: i % 2 === 0 ? 40 : -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: i * 0.15 + 0.3, ease: 'easeOut' }}
            style={{ willChange: 'transform, opacity' }}
            className={`relative flex items-center mb-14 ${i % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
          >
            {/* Timeline node — activates sequentially */}
            <motion.div
              className="absolute left-6 md:left-1/2 w-5 h-5 rounded-full border-2 border-primary bg-background -translate-x-1/2 z-10 flex items-center justify-center"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: i * 0.15 + 0.5, type: 'spring', stiffness: 400, damping: 20 }}
              style={{ boxShadow: '0 0 12px rgba(0,255,156,0.6)', willChange: 'transform' }}
            >
              <motion.div className="w-2 h-2 rounded-full bg-primary"
                animate={{ scale: [1, 1.4, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
              />
            </motion.div>

            {/* Content card */}
            <div className="ml-14 md:ml-0 md:w-[46%] w-full group">
              <div className="p-5 bg-card border border-border rounded-xl transition-colors duration-200 hover:border-primary/50"
                style={{ boxShadow: '0 0 0 rgba(0,255,156,0)' }}
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 20px rgba(0,255,156,0.08)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 0 0 rgba(0,255,156,0)')}
              >
                {/* Year + power level */}
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 bg-primary/10 border border-primary/30 text-primary font-mono text-sm font-bold rounded">
                    {item.year}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">PWR</span>
                    <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                      <motion.div className="h-full rounded-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${item.power}%` }}
                        transition={{ duration: 0.8, delay: i * 0.15 + 0.6, ease: 'easeOut' }}
                      />
                    </div>
                    <span className="text-xs text-primary font-mono">{item.power}%</span>
                  </div>
                </div>
                <h4 className="text-base font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-200">
                  {item.title}
                </h4>
                <p className="text-muted-foreground text-sm leading-relaxed mb-3">{item.desc}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map(t => (
                    <span key={t} className="text-xs font-mono text-primary/80 bg-primary/8 px-2 py-0.5 rounded border border-primary/20">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
