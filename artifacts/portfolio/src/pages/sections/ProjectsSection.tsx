import { motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';

const PROJECTS = [
  { title: 'TaskFlow App', description: 'Comprehensive React task management with seamless drag-and-drop workflows and real-time sync.', image: `${import.meta.env.BASE_URL}images/project1.png`, tags: ['React', 'TypeScript', 'Tailwind'], id: 'taskflow' },
  { title: 'WeatherDash', description: 'Real-time atmospheric dashboard with live APIs, charts, and responsive multi-city tracking.', image: `${import.meta.env.BASE_URL}images/project2.png`, tags: ['React', 'API', 'Chart.js'], id: 'weather' },
  { title: 'E-Commerce Interface', description: 'Full-featured shopping platform with complex state management and payment flow.', image: `${import.meta.env.BASE_URL}images/project3.png`, tags: ['React', 'Node.js', 'MongoDB'], id: 'ecom' },
  { title: 'Chat App', description: 'Real-time messaging with WebSocket rooms, typing indicators, and message history.', image: `${import.meta.env.BASE_URL}images/project1.png`, tags: ['React', 'Socket.io', 'Express'], id: 'chat' },
  { title: 'Portfolio v1', description: 'First-generation portfolio built with semantic HTML, CSS3 animations, and vanilla JavaScript.', image: `${import.meta.env.BASE_URL}images/project2.png`, tags: ['HTML', 'CSS', 'JavaScript'], id: 'port1' },
];

function HoloCard({ title, description, image, tags, index }: typeof PROJECTS[0] & { index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay: index * 0.1, ease: 'easeOut' }}
      whileHover={{ y: -8, scale: 1.02 }}
      className="group relative bg-card border border-border rounded-xl overflow-hidden flex flex-col h-full cursor-pointer"
      style={{ willChange: 'transform, opacity' }}
      onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 8px 40px rgba(0,255,156,0.12), 0 0 0 1px rgba(0,255,156,0.2)')}
      onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
    >
      {/* Holographic shimmer line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-primary/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ boxShadow: '0 0 8px rgba(0,255,156,0.6)' }} />
      {/* Corner decoration */}
      <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none">
        <div className="absolute top-0 right-0 w-full h-px bg-primary/30" />
        <div className="absolute top-0 right-0 h-full w-px bg-primary/30" />
      </div>

      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img src={image} alt={title} loading="lazy"
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, rgba(0,255,156,0.08) 0%, transparent 60%)' }} />
        {/* Scanline effect */}
        <div className="absolute inset-0 pointer-events-none opacity-20"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)' }} />
        {/* Hologram label */}
        <div className="absolute top-2 left-2 px-2 py-0.5 border border-primary/30 rounded font-mono text-xs text-primary/60"
          style={{ background: 'rgba(0,255,156,0.05)' }}>
          SYS:/DEPLOY/{index.toString().padStart(2, '0')}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-base font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors duration-200">{title}</h3>
        <p className="text-muted-foreground text-xs leading-relaxed mb-4 flex-1">{description}</p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tags.map(t => (
            <span key={t} className="text-xs font-mono text-primary/80 bg-primary/8 px-2 py-0.5 rounded border border-primary/15">{t}</span>
          ))}
        </div>
        <div className="flex gap-2 pt-3 border-t border-border">
          <button onClick={() => alert('Live demo')}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-primary/10 border border-primary/40 text-primary font-mono text-xs rounded-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-200">
            <ExternalLink className="w-3.5 h-3.5" /> LIVE
          </button>
          <button onClick={() => alert('GitHub')}
            className="p-2 border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary transition-colors duration-200">
            <Github className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ProjectsSection() {
  return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-16">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight">
          <span className="text-primary" style={{ textShadow: '0 0 12px rgba(0,255,156,0.5)' }}>&gt;</span> MODULE: DEPLOYMENTS
        </h2>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROJECTS.map((p, i) => (
          <HoloCard key={p.id} {...p} index={i} />
        ))}
      </div>
    </div>
  );
}
