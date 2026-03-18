import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Github, Linkedin, Download, ChevronRight } from 'lucide-react';

const LINES = [
  "Subject: Sunny Prasad",
  "Classification: Frontend Developer",
  "Status: ACTIVE",
  "─────────────────────────────────────",
  "Specialization: React · JavaScript · TypeScript",
  "─────────────────────────────────────",
  "Profile: Focused on building modern user interfaces",
  "and interactive web applications. Bridges the gap",
  "between design and engineering — smooth animations,",
  "responsive layouts, and engaging digital experiences.",
  "─────────────────────────────────────",
  "IDENTITY SCAN COMPLETE ✓",
];

export function AboutSection() {
  const [visibleLines, setVisibleLines] = useState(0);
  const [scanDone, setScanDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setVisibleLines(i);
      if (i >= LINES.length) {
        clearInterval(interval);
        setTimeout(() => setScanDone(true), 300);
      }
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-10"
      >
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight">
          <span className="text-primary" style={{ textShadow: '0 0 12px rgba(0,255,156,0.5)' }}>&gt;</span> MODULE: IDENTITY
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Profile image with scan effect */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="relative flex items-center justify-center"
        >
          <div className="relative w-72 h-72 group">
            {/* Rotating outer ring */}
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-primary/25 pointer-events-none"
              style={{ animation: 'spin 16s linear infinite', willChange: 'transform' }} />
            <div className="absolute inset-[-16px] rounded-full border border-primary/12 pointer-events-none"
              style={{ animation: 'spinReverse 22s linear infinite', willChange: 'transform' }} />

            {/* Image container */}
            <div className="absolute inset-6 rounded-full overflow-hidden border-2 border-primary"
              style={{ boxShadow: '0 0 25px rgba(0,255,156,0.2), inset 0 0 20px rgba(0,255,156,0.05)' }}>
              <img
                src={`${import.meta.env.BASE_URL}images/profile.png`}
                alt="Sunny Prasad"
                className="w-full h-full object-cover"
              />
              {/* Scan line sweep */}
              <motion.div
                className="absolute inset-x-0 h-0.5 bg-primary/70 pointer-events-none"
                style={{ boxShadow: '0 0 12px rgba(0,255,156,0.8)' }}
                initial={{ top: '-2%' }}
                animate={{ top: '102%' }}
                transition={{ duration: 1.6, ease: 'linear', repeat: scanDone ? 0 : Infinity, repeatDelay: 0.4 }}
              />
              {/* Scan overlay gradient */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'linear-gradient(180deg, rgba(0,255,156,0.04) 0%, transparent 50%, rgba(0,255,156,0.04) 100%)' }} />
            </div>

            {/* Corner targeting brackets */}
            {['tl','tr','bl','br'].map(c => (
              <div key={c} className={`absolute w-5 h-5 pointer-events-none ${c.includes('t') ? 'top-6' : 'bottom-6'} ${c.includes('l') ? 'left-6' : 'right-6'}`}>
                <div className={`absolute w-full h-0.5 bg-primary/60 ${c.includes('t') ? 'top-0' : 'bottom-0'}`} />
                <div className={`absolute h-full w-0.5 bg-primary/60 ${c.includes('l') ? 'left-0' : 'right-0'}`} />
              </div>
            ))}
          </div>
        </motion.div>

        {/* Terminal scan readout */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}
          className="flex flex-col"
        >
          {/* Terminal header */}
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-primary/20">
            <div className="w-3 h-3 rounded-full bg-primary/80" />
            <span className="font-mono text-xs text-muted-foreground tracking-widest">IDENTITY_SCAN.exe — RUNNING</span>
          </div>

          {/* Lines */}
          <div className="font-mono text-sm leading-relaxed space-y-1 flex-1">
            {LINES.map((line, i) => (
              <AnimatePresence key={i}>
                {visibleLines > i && (
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.14 }}
                    className={`flex items-start gap-2 ${line.startsWith('─') ? 'text-primary/25' : line.includes('COMPLETE') ? 'text-primary font-bold' : line.includes('Profile') || line.includes('and ') || line.includes('between') || line.includes('responsive') ? 'text-muted-foreground' : 'text-foreground'}`}
                  >
                    {!line.startsWith('─') && !line.includes('COMPLETE') && (
                      <ChevronRight className="w-3 h-3 mt-0.5 text-primary/40 flex-shrink-0" />
                    )}
                    <span>{line}</span>
                    {i === visibleLines - 1 && visibleLines < LINES.length && (
                      <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}>▌</motion.span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            ))}
          </div>

          {/* Action buttons appear after scan */}
          <AnimatePresence>
            {scanDone && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="flex items-center gap-3 mt-8 pt-6 border-t border-border"
              >
                <button onClick={() => alert('Downloading resume...')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary/10 border border-primary text-primary font-mono text-xs tracking-wider rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200 focus:outline-none">
                  <Download className="w-4 h-4" /> RESUME.exe
                </button>
                <button onClick={() => alert('GitHub')}
                  className="p-2.5 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary transition-colors duration-200">
                  <Github className="w-5 h-5" />
                </button>
                <button onClick={() => alert('LinkedIn')}
                  className="p-2.5 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary transition-colors duration-200">
                  <Linkedin className="w-5 h-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
