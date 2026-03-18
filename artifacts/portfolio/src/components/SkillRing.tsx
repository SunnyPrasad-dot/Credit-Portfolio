import { motion } from 'framer-motion';

export function SkillRing({ label, percentage, level }: { label: string; percentage: number; level: string }) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-4 group">
      <div className="relative w-32 h-32 flex items-center justify-center mb-3">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="64" cy="64" r={radius}
            className="stroke-muted fill-none"
            strokeWidth="6"
          />
          <motion.circle
            cx="64" cy="64" r={radius}
            className="stroke-primary fill-none"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            style={{ willChange: 'stroke-dashoffset' }}
          />
        </svg>
        <div className="absolute flex items-center justify-center">
          <span className="text-xs font-bold font-mono tracking-wider text-primary text-center uppercase px-1 leading-tight">
            {level}
          </span>
        </div>
      </div>
      <h3 className="text-sm font-display font-semibold text-foreground tracking-wide group-hover:text-primary transition-colors duration-200">
        {label}
      </h3>
    </div>
  );
}
