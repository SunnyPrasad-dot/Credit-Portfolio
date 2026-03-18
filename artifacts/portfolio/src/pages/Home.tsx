import { useState, useCallback, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AppProvider, useApp, type Mode } from '@/context/AppContext';
import { BootScreen } from '@/components/BootScreen';
import { FlameIntro } from '@/components/FlameIntro';
import { Particles } from '@/components/Particles';
import { OmnitrixDevice } from '@/components/OmnitrixDevice';
import { MiniOmnitrix } from '@/components/MiniOmnitrix';
import { AboutSection } from './sections/AboutSection';
import { SkillsSection } from './sections/SkillsSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { ContactSection } from './sections/ContactSection';

const ProjectsSection = lazy(() =>
  import('./sections/ProjectsSection').then(m => ({ default: m.ProjectsSection }))
);

const LABELS: Record<Exclude<Mode, 'core'>, string> = {
  about: 'IDENTITY', skills: 'CAPABILITIES', projects: 'DEPLOYMENTS',
  experience: 'HISTORY', contact: 'CONNECTION',
};

const NAV: { label: string; id: Mode }[] = [
  { label: 'About', id: 'about' }, { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' }, { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

function SectionContent({ mode }: { mode: Exclude<Mode, 'core'> }) {
  switch (mode) {
    case 'about':   return <AboutSection />;
    case 'skills':  return <SkillsSection />;
    case 'projects':
      return (
        <Suspense fallback={
          <div className="flex items-center justify-center h-64 font-mono text-primary text-sm tracking-widest animate-pulse">
            ▶ LOADING DEPLOYMENTS...
          </div>
        }>
          <ProjectsSection />
        </Suspense>
      );
    case 'experience': return <ExperienceSection />;
    case 'contact':    return <ContactSection />;
  }
}

function PortfolioInner() {
  const { mode, setMode } = useApp();
  const [booted, setBooted]         = useState(false);
  const [introduced, setIntroduced] = useState(false);
  const [returning, setReturning]   = useState(false);

  // ── Called by the device after it has fully collapsed internally ──────────
  // No extra flash needed here — device already animated
  const deviceActivate = useCallback((target: Mode) => {
    setMode(target);
  }, [setMode]);

  // ── Quick cross-fade navigation (from nav buttons / mini-omnitrix) ────────
  const quickNavigate = useCallback((target: Mode) => {
    if (target === mode) return;
    setMode(target);
  }, [mode, setMode]);

  // ── Return to core: collapse section, then reform device ─────────────────
  const returnToCore = useCallback(() => {
    if (mode === 'core' || returning) return;
    setReturning(true);
    // The section exit animation is 300ms (set in motion.div exit below)
    // After that, switch mode — device enters with spring
    setTimeout(() => {
      setMode('core');
      setReturning(false);
    }, 320);
  }, [mode, setMode, returning]);

  return (
    <>
      {/* Stage 1 — Boot text sequence */}
      <AnimatePresence>
        {!booted && <BootScreen onComplete={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Stage 2 — Flame intro + one-time hover activation */}
      <AnimatePresence>
        {booted && !introduced && (
          <FlameIntro onComplete={() => setIntroduced(true)} />
        )}
      </AnimatePresence>

      {/* Stage 3+ — Main interactive app */}
      {introduced && (
        <div className="relative bg-background text-foreground font-sans overflow-x-hidden" style={{ minHeight: '100vh' }}>
          <Particles />

          {/* ── CORE MODE ── */}
          <AnimatePresence>
            {mode === 'core' && (
              <motion.div key="core"
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.38, ease: [0.17, 0.67, 0.3, 1.2] }}
                className="fixed inset-0 flex flex-col bg-grid-pattern"
                style={{ willChange: 'transform, opacity', transformOrigin: 'center' }}
              >
                {/* Header */}
                <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-6 h-16">
                  <div className="flex items-center gap-3">
                    <motion.div className="w-2 h-2 rounded-full bg-primary"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.4, repeat: Infinity }} />
                    <span className="font-mono font-bold text-lg text-primary tracking-widest"
                      style={{ textShadow: '0 0 14px rgba(0,255,156,0.7)' }}>
                      OMNITRIX_OS
                    </span>
                  </div>
                  <nav className="hidden md:flex gap-7">
                    {NAV.map(item => (
                      <button key={item.id} onClick={() => deviceActivate(item.id)}
                        className="text-xs font-mono uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors duration-200 focus:outline-none">
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </header>

                {/* Center content */}
                <div className="flex flex-col items-center justify-center h-full gap-3 px-6 text-center">
                  <motion.div
                    initial={{ opacity: 0, y: -18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.45 }}
                  >
                    <h1 className="text-5xl md:text-7xl font-display font-extrabold uppercase tracking-tighter">
                      SUNNY{' '}
                      <span className="text-primary"
                        style={{ textShadow: '0 0 28px rgba(0,255,156,0.55), 0 0 60px rgba(0,255,156,0.18)' }}>
                        PRASAD
                      </span>
                    </h1>
                    <p className="text-sm md:text-base font-mono text-muted-foreground uppercase tracking-[0.35em] mt-2">
                      Frontend Developer
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.38, duration: 0.5, type: 'spring', stiffness: 170, damping: 18 }}
                  >
                    <OmnitrixDevice onActivate={deviceActivate} />
                  </motion.div>
                </div>

                {/* Corner HUD brackets */}
                {(['tl','tr','bl','br'] as const).map(c => (
                  <div key={c}
                    className={`absolute pointer-events-none w-10 h-10
                      ${c.includes('t') ? 'top-4' : 'bottom-4'}
                      ${c.includes('l') ? 'left-4' : 'right-4'}`}>
                    <div className={`absolute w-full h-px bg-primary/25 ${c.includes('t') ? 'top-0' : 'bottom-0'}`} />
                    <div className={`absolute h-full w-px bg-primary/25 ${c.includes('l') ? 'left-0' : 'right-0'}`} />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── SECTION MODE ── */}
          <AnimatePresence mode="wait">
            {mode !== 'core' && (
              <motion.div key={mode}
                initial={{ opacity: 0, scale: 0.93 }}
                animate={returning
                  ? { opacity: 0.4, scale: 0.95 }
                  : { opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.3, ease: [0.7, 0, 1, 0.5] } }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="min-h-screen bg-grid-pattern"
                style={{ willChange: 'transform, opacity', transformOrigin: 'center' }}
              >
                {/* Sticky header */}
                <div className="sticky top-0 z-40 h-14 flex items-center justify-between px-6 border-b border-primary/15"
                  style={{ background: 'rgba(3,10,6,0.92)', backdropFilter: 'blur(8px)' }}>
                  <div className="flex items-center gap-3">
                    <motion.div className="w-2 h-2 rounded-full bg-primary"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.4, repeat: Infinity }} />
                    <span className="font-mono text-primary font-bold tracking-widest text-sm">OMNITRIX_OS</span>
                    <span className="text-muted-foreground font-mono text-xs hidden sm:block">
                      / {LABELS[mode as Exclude<Mode, 'core'>]}
                    </span>
                  </div>
                  <nav className="hidden md:flex gap-6">
                    {NAV.map(item => (
                      <button key={item.id} onClick={() => quickNavigate(item.id)}
                        className={`text-xs font-mono uppercase tracking-widest transition-colors duration-200 focus:outline-none
                          ${mode === item.id ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
                        {item.label}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Section body */}
                <div className="px-4 md:px-8 py-14">
                  <SectionContent mode={mode as Exclude<Mode, 'core'>} />
                </div>

                {/* Return to Core */}
                <div className="flex justify-center pb-16">
                  <motion.button onClick={returnToCore}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    className="flex items-center gap-3 px-7 py-3 border border-primary/40 text-primary font-mono text-sm tracking-widest rounded-xl hover:bg-primary/10 transition-colors duration-200 focus:outline-none"
                    style={{ boxShadow: '0 0 20px rgba(0,255,156,0.05)' }}
                  >
                    ⟵ RETURN TO CORE
                  </motion.button>
                </div>

                <footer className="py-7 text-center border-t border-border">
                  <p className="text-xs text-muted-foreground font-mono">
                    &copy; {new Date().getFullYear()}{' '}
                    <span className="text-primary">SUNNY PRASAD</span> · ALL SYSTEMS OPERATIONAL
                  </p>
                </footer>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mini Omnitrix */}
          <AnimatePresence>
            {mode !== 'core' && (
              <MiniOmnitrix onNavigate={quickNavigate} onReturnToCore={returnToCore} />
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}

export default function Home() {
  return (
    <AppProvider>
      <PortfolioInner />
    </AppProvider>
  );
}
