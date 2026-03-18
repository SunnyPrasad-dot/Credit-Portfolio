import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Github, Linkedin, Send, Terminal } from 'lucide-react';

const CONTACTS = [
  { icon: Mail, label: 'EMAIL', value: 'sunny.prasad@dev.com', action: () => window.location.href = 'mailto:sunny.prasad@dev.com' },
  { icon: Github, label: 'GITHUB', value: 'github.com/sunnyprasad', action: () => alert('Opening GitHub...') },
  { icon: Linkedin, label: 'LINKEDIN', value: 'linkedin.com/in/sunnyprasad', action: () => alert('Opening LinkedIn...') },
];

export function ContactSection() {
  const [submitted, setSubmitted] = useState(false);
  const [typing, setTyping] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const msg = '> TRANSMISSION SUCCESSFUL\n> Connection established.\n> Response time: 24h.';
    let i = 0;
    const interval = setInterval(() => {
      setTyping(msg.slice(0, i++));
      if (i > msg.length) clearInterval(interval);
    }, 30);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3 mb-16">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-display font-bold uppercase tracking-tight">
          <span className="text-primary" style={{ textShadow: '0 0 12px rgba(0,255,156,0.5)' }}>&gt;</span> MODULE: CONNECTION
        </h2>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left — contact info */}
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }}>
          {/* Status panel */}
          <div className="mb-8 p-4 border border-primary/30 rounded-xl"
            style={{ background: 'rgba(0,255,156,0.03)' }}>
            <div className="flex items-center gap-3 mb-2">
              <motion.div className="w-3 h-3 rounded-full bg-primary"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }} />
              <span className="font-mono text-sm text-primary font-bold tracking-widest">COMM-LINK: ONLINE</span>
            </div>
            <p className="font-mono text-xs text-muted-foreground">SIGNAL STRENGTH: ████████░░ 82%</p>
            <p className="font-mono text-xs text-muted-foreground mt-1">ENCRYPTION: AES-256 · SECURE CHANNEL</p>
          </div>

          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            Open for new missions — projects, proposals, or networking. Initialize a connection and I'll respond within 24h.
          </p>

          <div className="space-y-3">
            {CONTACTS.map(({ icon: Icon, label, value, action }, i) => (
              <motion.button
                key={label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 + 0.2, duration: 0.35 }}
                onClick={action}
                className="w-full flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary group transition-colors duration-200 text-left focus:outline-none"
                onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 16px rgba(0,255,156,0.07)')}
                onMouseLeave={e => (e.currentTarget.style.boxShadow = '')}
              >
                <div className="p-2.5 bg-background border border-border rounded-lg group-hover:border-primary group-hover:text-primary transition-colors duration-200">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-mono text-xs font-bold text-muted-foreground tracking-widest mb-0.5">{label}_</p>
                  <p className="font-mono text-sm text-foreground group-hover:text-primary transition-colors duration-200">{value}</p>
                </div>
                <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-primary font-mono text-xs">→</span>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Right — terminal form */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.15 }}>
          <div className="border border-primary/25 rounded-xl overflow-hidden"
            style={{ background: 'rgba(1,12,6,0.95)', boxShadow: '0 0 30px rgba(0,0,0,0.4)' }}>
            {/* Terminal titlebar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-primary/15"
              style={{ background: 'rgba(0,255,156,0.04)' }}>
              <Terminal className="w-3.5 h-3.5 text-primary/60" />
              <span className="font-mono text-xs text-muted-foreground tracking-widest">TRANSMISSION_PANEL.sh</span>
              <div className="ml-auto flex gap-1.5">
                {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-primary/20" />)}
              </div>
            </div>

            {submitted ? (
              <div className="p-8">
                <pre className="font-mono text-sm text-primary leading-relaxed whitespace-pre-wrap">{typing}
                  {typing.length < 80 && <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}>▌</motion.span>}
                </pre>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {[
                  { name: 'name', label: 'IDENTITY', type: 'text', ph: 'Enter your name...' },
                  { name: 'email', label: 'RETURN_ADDR', type: 'email', ph: 'Enter email address...' },
                ].map((field, i) => (
                  <motion.div key={field.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 + 0.3 }}
                  >
                    <label className="block font-mono text-xs text-primary/50 mb-2 tracking-widest">
                      <span className="text-primary/30">$</span> {field.label}:
                    </label>
                    <input required type={field.type} placeholder={field.ph}
                      className="w-full bg-transparent border border-primary/20 rounded px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted-foreground/40 focus:outline-none focus:border-primary transition-colors duration-200"
                      style={{ caretColor: '#00ff9c' }}
                    />
                  </motion.div>
                ))}

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                  <label className="block font-mono text-xs text-primary/50 mb-2 tracking-widest">
                    <span className="text-primary/30">$</span> MESSAGE_PAYLOAD:
                  </label>
                  <textarea required rows={4} placeholder="Compose your message..."
                    className="w-full bg-transparent border border-primary/20 rounded px-4 py-2.5 font-mono text-sm text-foreground placeholder-muted-foreground/40 focus:outline-none focus:border-primary transition-colors duration-200 resize-none"
                    style={{ caretColor: '#00ff9c' }}
                  />
                </motion.div>

                <motion.button type="submit"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="w-full py-3.5 border border-primary text-primary font-mono text-sm font-bold tracking-widest rounded hover:bg-primary hover:text-primary-foreground transition-colors duration-200 flex items-center justify-center gap-2 focus:outline-none"
                  style={{ boxShadow: '0 0 15px rgba(0,255,156,0.1)' }}
                >
                  <Send className="w-4 h-4" /> TRANSMIT_DATA
                </motion.button>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
