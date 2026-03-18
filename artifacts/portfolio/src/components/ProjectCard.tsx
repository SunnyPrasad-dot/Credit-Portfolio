import { motion } from 'framer-motion';
import { ExternalLink, Github } from 'lucide-react';

interface ProjectProps {
  title: string;
  description: string;
  image: string;
  tags: string[];
}

export function ProjectCard({ title, description, image, tags }: ProjectProps) {
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="group relative bg-card border border-border rounded-xl overflow-hidden box-glow-hover transition-all duration-300 flex flex-col h-full"
    >
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity z-10 mix-blend-overlay" />
        <img 
          src={image} 
          alt={title} 
          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" 
        />
        {/* Tech decorative overlay */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-primary/30 to-transparent pointer-events-none z-20" />
      </div>
      
      <div className="p-6 flex-1 flex flex-col relative z-20 bg-card">
        <h3 className="text-xl font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm mb-6 flex-1 leading-relaxed">
          {description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-6">
          {tags.map(tag => (
            <span key={tag} className="text-xs font-mono text-primary/90 bg-primary/10 px-2 py-1 rounded border border-primary/20">
              {tag}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <button 
            onClick={(e) => { e.preventDefault(); alert('Opening Live Demo...'); }}
            className="flex-1 flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary border border-primary/50 py-2.5 rounded-lg font-mono text-sm transition-all duration-300 box-glow-hover"
          >
            <ExternalLink className="w-4 h-4" /> LIVE_DEMO
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); alert('Opening Source Code...'); }}
            className="p-2.5 bg-background border border-border rounded-lg text-muted-foreground hover:text-primary hover:border-primary transition-all duration-300"
          >
            <Github className="w-5 h-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
