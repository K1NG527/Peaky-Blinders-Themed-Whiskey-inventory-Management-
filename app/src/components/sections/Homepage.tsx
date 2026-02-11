import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { ChevronRight, Crown, MapPin, Wine, TrendingUp, Repeat } from 'lucide-react';
import { useCharacter } from '@/context/CharacterContext';
import type { InventoryStats, NavSection } from '@/types';

interface HomepageProps {
  stats: InventoryStats;
  onNavigate: (section: NavSection) => void;
}

// Animated counter
function useCounter(target: number, duration = 2000, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let current = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, start]);
  return count;
}

// 3D Tilt
function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tf, setTf] = useState('perspective(1000px) rotateX(0) rotateY(0)');
  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -8;
    const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 8;
    setTf(`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`);
  }, []);
  const onLeave = useCallback(() => setTf('perspective(1000px) rotateX(0) rotateY(0) scale(1)'), []);
  return (
    <div ref={ref} className={`tilt-card ${className}`} style={{ transform: tf, transition: 'transform 0.3s ease' }}
      onMouseMove={onMove} onMouseLeave={onLeave}>{children}</div>
  );
}

// Iconic quotes
const thomasQuotes = [
  "I don't pay for suits. My suits are on the house or the house burns down.",
  "Everyone's a whore, Grace. We just sell different parts of ourselves.",
  "I have no limitations. I am whatever I need to be.",
  "Big fucks small.",
  "In the bleak midwinter...",
];

const lucaQuotes = [
  "Vendetta. It's the only thing I understand.",
  "My father told me... never forget.",
  "The Changretta name means something in this country.",
  "First I will kill the brothers. Then I will kill Tommy Shelby.",
  "Arrivederci.",
];

export function Homepage({ stats, onNavigate }: HomepageProps) {
  const { theme, character, toggleCharacter } = useCharacter();

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  // Mouse parallax
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const h = (e: MouseEvent) => setMouse({ x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2 });
    addEventListener('mousemove', h, { passive: true });
    return () => removeEventListener('mousemove', h);
  }, []);

  // Quote carousel
  const quotes = character === 'thomas' ? thomasQuotes : lucaQuotes;
  const [quoteIdx, setQuoteIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % quotes.length), 5000);
    return () => clearInterval(t);
  }, [quotes.length]);

  // Refs
  const aboutRef = useRef(null);
  const statsRef = useRef(null);
  const familyRef = useRef(null);
  const quoteRef = useRef(null);
  const aboutIn = useInView(aboutRef, { once: true, margin: '-80px' });
  const statsIn = useInView(statsRef, { once: true, margin: '-80px' });
  const familyIn = useInView(familyRef, { once: true, margin: '-80px' });
  const quoteIn = useInView(quoteRef, { once: true, margin: '-80px' });

  const cV = useCounter(stats.totalValue, 2000, statsIn);
  const cB = useCounter(stats.totalBottles, 1500, statsIn);
  const cT = useCounter(stats.territories, 1000, statsIn);

  const quickStats = [
    { label: 'Inventory Value', value: `£${cV.toLocaleString()}`, icon: TrendingUp },
    { label: 'Bottles in Stock', value: cB.toString(), icon: Wine },
    { label: 'Territories', value: cT.toString(), icon: MapPin },
  ];

  const thomasFamily = [
    { name: 'Thomas Shelby', role: 'Leader', desc: 'The mastermind behind Shelby Company', init: 'TS', back: '"I already know what I\'m going to do."' },
    { name: 'Arthur Shelby', role: 'Enforcer', desc: 'The eldest brother, keeper of order', init: 'AS', back: '"BY ORDER OF THE PEAKY BLINDERS!"' },
    { name: 'John Shelby', role: 'Operator', desc: 'The third brother, man of action', init: 'JS', back: '"Who the hell are you?"' },
    { name: 'Polly Gray', role: 'Treasurer', desc: 'The matriarch, keeper of accounts', init: 'PG', back: '"When you\'re dead already, you\'re free."' },
  ];

  const lucaFamily = [
    { name: 'Luca Changretta', role: 'Don', desc: 'Head of the Changretta Famiglia', init: 'LC', back: '"Vendetta."' },
    { name: 'Angel Changretta', role: 'Soldier', desc: 'Loyal brother and enforcer', init: 'AC', back: '"For the family."' },
    { name: 'Vicente Changretta', role: 'Patriarch', desc: 'The man who started it all', init: 'VC', back: '"An eye for an eye."' },
    { name: 'Audrey Changretta', role: 'Matriarch', desc: 'Mother and avenger', init: 'MC', back: '"Never forgive. Never forget."' },
  ];

  const family = character === 'thomas' ? thomasFamily : lucaFamily;

  // 3D flip state for family cards
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  return (
    <div className="space-y-0">
      {/* ========== HERO ========== */}
      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <motion.div className="absolute inset-0" style={{
          y: bgY,
          backgroundImage: `linear-gradient(to bottom, rgba(${character === 'luca' ? '13,5,5' : '10,10,10'},0.6), rgba(${character === 'luca' ? '13,5,5' : '10,10,10'},0.85)), url(${character === 'luca' ? '/luca_bg_texture.jpg' : '/bg_texture.jpg'})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          transition: 'background-image 0.8s ease',
        }} />

        {/* Fog wisps */}
        {[0, 1, 2].map(i => (
          <div key={i} className="absolute pointer-events-none" style={{
            width: 800, height: 600, borderRadius: '50%',
            background: `radial-gradient(ellipse, rgba(${theme.accentRgb}, 0.04) 0%, transparent 70%)`,
            filter: 'blur(60px)', left: `${i * 30 - 10}%`, top: `${20 + i * 15}%`,
            animation: `smokeDrift ${18 + i * 5}s ease-in-out infinite`, animationDelay: `${i * 3}s`,
          }} />
        ))}

        {/* Silhouette — swap in /public: thomas_silhouette.png or luca_silhouette.png */}
        <motion.div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] pointer-events-none"
          style={{
            opacity: 0.15, x: mouse.x * -15, y: mouse.y * -8,
            maskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, black 40%, transparent 100%)',
            transition: 'transform 0.3s ease-out',
          }}
        >
          <img src={character === 'thomas' ? '/thomas_silhouette.png' : '/luca_silhouette.png'} alt="" className="w-full h-auto" />
        </motion.div>

        {/* Hero content */}
        <motion.div className="relative z-10 text-center px-8 max-w-5xl" style={{ y: heroY, opacity: heroOpacity }}>
          {/* Crown with glow */}
          <motion.div className="flex justify-center mb-10"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}>
            <div className="relative">
              <Crown className="w-14 h-14" style={{
                color: theme.accent, filter: `drop-shadow(0 0 25px rgba(${theme.accentRgb}, 0.5))`,
                animation: 'gentleFloat 4s ease-in-out infinite',
              }} />
              <div className="absolute inset-0 -m-4 rounded-full" style={{
                background: `radial-gradient(circle, rgba(${theme.accentRgb}, 0.15) 0%, transparent 70%)`,
                animation: 'heartbeatPulse 3s ease-in-out infinite',
              }} />
            </div>
          </motion.div>

          {/* Title */}
          <motion.h1 className="font-cinzel text-5xl sm:text-6xl md:text-7xl lg:text-8xl text-white tracking-[0.12em] uppercase mb-6"
            style={{ transform: `translate(${mouse.x * 5}px, ${mouse.y * 3}px)`, transition: 'transform 0.3s ease-out' }}
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
            <span className="shimmer-text">{theme.title}</span>
          </motion.h1>

          {/* Divider */}
          <motion.div className="flex items-center justify-center gap-4 mb-8"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            <motion.div className="h-px" style={{ background: `linear-gradient(to right, transparent, ${theme.accent})` }}
              initial={{ width: 0 }} animate={{ width: 64 }} transition={{ delay: 1, duration: 0.8 }} />
            <span className="font-cinzel text-xl tracking-[0.3em]" style={{ color: theme.accent }}>
              {character === 'thomas' ? 'Est. 1919' : 'Famiglia'}
            </span>
            <motion.div className="h-px" style={{ background: `linear-gradient(to left, transparent, ${theme.accent})` }}
              initial={{ width: 0 }} animate={{ width: 64 }} transition={{ delay: 1, duration: 0.8 }} />
          </motion.div>

          {/* Subtitle */}
          <motion.p className="text-paper/60 text-lg max-w-2xl mx-auto leading-relaxed mb-10 font-light"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
            {character === 'thomas'
              ? 'Purveyors of fine spirits and controllers of territory. By order of the Peaky Blinders.'
              : 'The Changretta family always collects what is owed. Always.'}
          </motion.p>

          {/* Character Switch + CTA */}
          <motion.div className="flex flex-wrap justify-center gap-5"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5 }}>
            <motion.button onClick={() => onNavigate('ledger')}
              className="group flex items-center gap-3 btn-accent-filled px-10 py-4 rounded text-sm"
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              Enter the Ledger
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </motion.button>

            <motion.button onClick={toggleCharacter}
              className="character-switch flex items-center gap-3 btn-accent px-8 py-4 rounded text-sm"
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Repeat className="w-4 h-4" />
              Switch to {character === 'thomas' ? 'Luca' : 'Thomas'}
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
          <span className="text-paper/30 text-xs font-cinzel tracking-[0.2em]">Scroll</span>
          <motion.div className="w-px h-10" style={{ background: `linear-gradient(to bottom, rgba(${theme.accentRgb}, 0.5), transparent)` }}
            animate={{ scaleY: [1, 0.5, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        </motion.div>

        {/* Corners */}
        {[
          'top-8 left-8 border-l border-t',
          'top-8 right-8 border-r border-t',
          'bottom-8 left-8 border-l border-b',
          'bottom-8 right-8 border-r border-b',
        ].map((c, i) => (
          <div key={i} className={`absolute w-16 h-16 pointer-events-none ${c}`}
            style={{ borderColor: `rgba(${theme.accentRgb}, 0.12)` }} />
        ))}
      </div>

      {/* ========== QUOTE CAROUSEL ========== */}
      <div className="py-20 px-8 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-80 h-80 rounded-full" style={{
            background: `radial-gradient(circle, rgba(${theme.accentRgb}, 0.04) 0%, transparent 70%)`,
            filter: 'blur(30px)',
          }} />
        </div>
        <div className="max-w-3xl mx-auto text-center relative z-10">
          <div className="text-6xl font-serif mb-2" style={{ color: `rgba(${theme.accentRgb}, 0.12)` }}>"</div>
          <div className="h-24 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={quoteIdx}
                className="font-cinzel text-xl md:text-2xl italic leading-relaxed"
                style={{ color: `rgba(229, 229, 229, 0.7)` }}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.5 }}
              >
                {quotes[quoteIdx]}
              </motion.blockquote>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-center gap-3 mt-4">
            {quotes.map((_, i) => (
              <button key={i} onClick={() => setQuoteIdx(i)}
                className="w-1.5 h-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: i === quoteIdx ? theme.accent : `rgba(${theme.accentRgb}, 0.2)`,
                  transform: i === quoteIdx ? 'scale(1.5)' : 'scale(1)',
                }} />
            ))}
          </div>
        </div>
      </div>

      {/* ========== ABOUT ========== */}
      <div ref={aboutRef} className="py-24 px-8">
        <motion.div className="max-w-4xl mx-auto"
          initial={{ opacity: 0, y: 60 }} animate={aboutIn ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}>
          <div className="flex items-center gap-4 mb-8">
            <motion.div className="h-px" style={{ background: theme.accent }}
              initial={{ width: 0 }} animate={aboutIn ? { width: 48 } : {}} transition={{ duration: 0.6, delay: 0.2 }} />
            <span className="font-cinzel text-sm tracking-[0.2em] uppercase" style={{ color: theme.accent }}>About</span>
          </div>
          <h2 className="font-cinzel text-3xl md:text-4xl text-paper tracking-wide mb-10">
            {character === 'thomas' ? 'Order in a World of Chaos' : 'Blood Demands Blood'}
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div className="glass-card p-8 rounded"
              initial={{ opacity: 0, x: -40 }} animate={aboutIn ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.3 }}>
              <p className="text-paper/70 leading-relaxed font-light">
                {character === 'thomas'
                  ? 'The Shelby Company Limited was founded in the aftermath of the Great War by Thomas Shelby and his brothers. What began as a small-time betting operation in Small Heath, Birmingham, has grown into an empire.'
                  : 'The Changretta family has deep roots in both New York and Birmingham. When honour is at stake, there is only one path — the old way. Vendetta.'}
              </p>
            </motion.div>
            <motion.div className="glass-card p-8 rounded"
              initial={{ opacity: 0, x: 40 }} animate={aboutIn ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.5 }}>
              <p className="text-paper/70 leading-relaxed font-light">
                {character === 'thomas'
                  ? 'Our whiskey import business serves as the legitimate face. Our influence extends through every pub, warehouse, and street corner in the Midlands.'
                  : 'From the streets of New York to the factories of Birmingham, the Changretta name demands respect. Cross us, and discover why they call it a blood feud.'}
              </p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* ========== STATS ========== */}
      <div ref={statsRef} className="py-20 px-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {quickStats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label}
                initial={{ opacity: 0, y: 40, rotateX: 15 }}
                animate={statsIn ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                transition={{ duration: 0.7, delay: i * 0.15 }}>
                <TiltCard className="glass-card text-center p-10 rounded group cursor-default">
                  <div className="w-14 h-14 mx-auto mb-5 rounded-full glass flex items-center justify-center group-hover:shadow-accent transition-shadow duration-500">
                    <Icon className="w-6 h-6" style={{ color: theme.accent }} />
                  </div>
                  <p className="font-cinzel text-4xl text-paper mb-3">{s.value}</p>
                  <p className="text-paper/40 text-sm uppercase tracking-[0.15em] font-light">{s.label}</p>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ========== FAMILY — 3D Flip Cards ========== */}
      <div ref={familyRef} className="py-24 px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div className="flex items-center gap-4 mb-12"
            initial={{ opacity: 0 }} animate={familyIn ? { opacity: 1 } : {}}>
            <motion.div className="h-px" style={{ background: theme.accent }}
              initial={{ width: 0 }} animate={familyIn ? { width: 48 } : {}} transition={{ duration: 0.6, delay: 0.2 }} />
            <span className="font-cinzel text-sm tracking-[0.2em] uppercase" style={{ color: theme.accent }}>
              {character === 'thomas' ? 'The Family' : 'La Famiglia'}
            </span>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {family.map((m, i) => (
              <motion.div key={m.name}
                initial={{ opacity: 0, y: 50, rotateY: -15 }}
                animate={familyIn ? { opacity: 1, y: 0, rotateY: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.12 }}
                className="perspective-container cursor-pointer"
                onClick={() => setFlippedCard(flippedCard === i ? null : i)}>
                <div className="relative w-full h-56" style={{
                  transformStyle: 'preserve-3d',
                  transform: flippedCard === i ? 'rotateY(180deg)' : 'rotateY(0)',
                  transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                }}>
                  {/* Front */}
                  <div className="absolute inset-0 glass-card p-7 rounded" style={{ backfaceVisibility: 'hidden' }}>
                    <div className="w-14 h-14 rounded-full glass flex items-center justify-center mb-5">
                      <span className="font-cinzel text-sm font-semibold" style={{ color: theme.accent }}>{m.init}</span>
                    </div>
                    <h3 className="font-cinzel text-paper text-lg mb-1.5">{m.name}</h3>
                    <p className="text-sm mb-3 tracking-wider" style={{ color: theme.accent }}>{m.role}</p>
                    <p className="text-paper/40 text-sm font-light">{m.desc}</p>
                  </div>
                  {/* Back */}
                  <div className="absolute inset-0 glass-card p-7 rounded flex items-center justify-center"
                    style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <p className="font-cinzel text-sm italic text-center leading-relaxed" style={{ color: `rgba(${theme.accentRgb}, 0.7)` }}>
                      {m.back}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          {/* Hidden hint */}
          <p className="text-center mt-8 text-paper/15 text-xs font-light">Click a card to reveal their words</p>
        </div>
      </div>

      {/* ========== HIDDEN BOTTOM REFERENCE ========== */}
      <div ref={quoteRef} className="py-6 text-center">
        <motion.p className="font-cinzel text-[9px] tracking-[0.3em] uppercase"
          style={{ color: `rgba(${theme.accentRgb}, 0.08)` }}
          initial={{ opacity: 0 }} animate={quoteIn ? { opacity: 1 } : {}} transition={{ duration: 1 }}>
          No fighting. No fighting. No fucking fighting!
        </motion.p>
      </div>
    </div>
  );
}
