import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RadialInterfaceProps {
  onNavigate: (id: string) => void;
}

export function RadialInterface({ onNavigate }: RadialInterfaceProps) {
  const [expanded, setExpanded] = useState(false);

  const menuItems = [
    { label: 'About', id: 'about' },
    { label: 'Skills', id: 'skills' },
    { label: 'Projects', id: 'projects' },
    { label: 'Experience', id: 'experience' },
    { label: 'Contact', id: 'contact' },
  ];

  return (
    <div className="relative flex items-center justify-center w-64 h-64 sm:w-80 sm:h-80 my-8">
      {/* Outer rotating ring */}
      <div className="absolute inset-0 rounded-full border border-dashed border-primary/30 animate-spin-slow pointer-events-none" />
      
      {/* Inner reverse rotating ring */}
      <div className="absolute inset-6 rounded-full border-2 border-dotted border-primary/20 animate-spin-reverse-slow pointer-events-none" />
      
      {/* Core Button */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="relative z-30 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-background border-2 border-primary box-glow box-glow-hover flex items-center justify-center transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-primary/20"
      >
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/10 flex items-center justify-center">
          <div className="w-8 h-8 sm:w-12 sm:h-12 rounded-full bg-primary box-glow animate-pulse" />
        </div>
      </button>

      {/* Radial Menu Items */}
      <AnimatePresence>
        {expanded && menuItems.map((item, index) => {
          const angle = (index * 360) / menuItems.length - 90; // -90 to start at top
          const radius = 130; // Distance from center
          const x = Math.cos((angle * Math.PI) / 180) * radius;
          const y = Math.sin((angle * Math.PI) / 180) * radius;

          return (
            <motion.button
              key={item.id}
              onClick={() => {
                setExpanded(false);
                onNavigate(item.id);
              }}
              initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
              animate={{ opacity: 1, x, y, scale: 1 }}
              exit={{ opacity: 0, x: 0, y: 0, scale: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20, delay: index * 0.05 }}
              className="absolute z-20 px-5 py-2 rounded-full bg-card border border-primary text-primary font-mono text-sm font-bold tracking-wider hover:bg-primary hover:text-primary-foreground transition-colors box-glow-hover focus:outline-none"
            >
              {item.label}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
