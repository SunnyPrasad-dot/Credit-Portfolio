import { motion } from 'framer-motion';

const milestones = [
  { year: "2024", title: "Advanced Frontend Development", desc: "Complex applications, performance optimization, and scalable architectures (React, TypeScript, Next.js)" },
  { year: "2023", title: "Open Source Contributions", desc: "Collaborating with developer communities and contributing to major React projects (React, Git, TypeScript)" },
  { year: "2022", title: "Freelance Projects", desc: "Delivered custom websites and interactive web apps for diverse clients (React, Tailwind, Node.js)" },
  { year: "2021", title: "First React Projects", desc: "Built dynamic single-page applications and mastered component lifecycles (React, JavaScript)" },
  { year: "2020", title: "Started Learning Web Dev", desc: "Mastered the core fundamentals of the web: HTML, CSS, and vanilla JavaScript" }
];

export function Timeline() {
  return (
    <div className="relative max-w-4xl mx-auto py-12 px-4 sm:px-0">
      {/* Central Line */}
      <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-transparent via-primary/50 to-transparent transform md:-translate-x-1/2" />

      {milestones.map((item, index) => (
        <motion.div 
          key={item.year}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6, delay: index * 0.15 }}
          className={`relative flex items-center mb-16 md:justify-between ${index % 2 === 0 ? 'md:flex-row-reverse' : ''}`}
        >
          {/* Node */}
          <div className="absolute left-8 md:left-1/2 w-5 h-5 rounded-full bg-background border-2 border-primary transform -translate-x-1/2 box-glow z-10" />

          {/* Content Card */}
          <div className="ml-16 md:ml-0 md:w-[45%] w-full">
            <div className="p-6 md:p-8 bg-card border border-border rounded-xl box-glow-hover hover:border-primary/50 transition-all duration-300 group">
              <span className="inline-block px-3 py-1 bg-primary/10 border border-primary/30 text-primary font-mono text-sm font-bold rounded mb-4 shadow-[0_0_10px_rgba(0,255,156,0.2)]">
                {item.year}
              </span>
              <h4 className="text-xl font-display font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                {item.title}
              </h4>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
