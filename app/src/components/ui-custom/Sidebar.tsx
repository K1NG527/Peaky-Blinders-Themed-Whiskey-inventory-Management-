import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, Package, Map, Users, FileText, Film, LogOut, Home,
  Repeat,
} from 'lucide-react';
import { useCharacter } from '@/context/CharacterContext';
import type { NavSection } from '@/types';

interface SidebarProps {
  currentSection: NavSection;
  onNavigate: (section: NavSection) => void;
  cinematicMode: boolean;
  onToggleCinematic: () => void;
}

const navItems: { id: NavSection; label: string; icon: React.ElementType }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'ledger', label: 'The Ledger', icon: BookOpen },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'map', label: 'Territory Map', icon: Map },
  { id: 'suppliers', label: 'Suppliers', icon: Users },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export function Sidebar({ currentSection, onNavigate, cinematicMode, onToggleCinematic }: SidebarProps) {
  const { theme, character, toggleCharacter } = useCharacter();
  const [hovered, setHovered] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hover to expand, auto-close on leave
  const handleMouseEnter = useCallback(() => {
    if (leaveTimer.current) clearTimeout(leaveTimer.current);
    setHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    leaveTimer.current = setTimeout(() => setHovered(false), 400);
  }, []);

  const expanded = hovered;

  // Easter egg: triple-click logo
  const [clickCount, setClickCount] = useState(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleLogoClick = useCallback(() => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    if (clickTimer.current) clearTimeout(clickTimer.current);
    if (newCount >= 3) {
      setShowEasterEgg(true);
      setTimeout(() => setShowEasterEgg(false), 3000);
      setClickCount(0);
    } else {
      clickTimer.current = setTimeout(() => setClickCount(0), 800);
    }
  }, [clickCount]);

  return (
    <motion.aside
      className="h-screen flex flex-col fixed left-0 top-0 z-40 glass-heavy"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      initial={false}
      animate={{ width: expanded ? 256 : 72 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      style={{ borderRight: `1px solid rgba(${theme.accentRgb}, 0.08)` }}
    >
      {/* Logo */}
      <div className="p-5 border-b" style={{ borderColor: `rgba(${theme.accentRgb}, 0.08)` }}>
        <div className="flex items-center gap-3 cursor-pointer" onClick={handleLogoClick}>
          <div className="relative flex-shrink-0">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center"
              style={{ animation: 'accentPulse 4s ease-in-out infinite' }}>
              <span className="font-cinzel text-lg font-bold" style={{ color: theme.accent }}>
                {character === 'thomas' ? 'S' : 'C'}
              </span>
            </div>
          </div>
          <AnimatePresence mode="wait">
            {expanded && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                <h1 className="font-cinzel text-paper text-sm tracking-[0.15em] uppercase whitespace-nowrap">
                  {character === 'thomas' ? 'Shelby Co.' : 'Changretta'}
                </h1>
                <p className="text-[10px] text-paper/40 tracking-wider">
                  {character === 'thomas' ? 'Est. 1919' : 'Famiglia'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Easter egg tooltip */}
        <AnimatePresence>
          {showEasterEgg && (
            <motion.div
              className="mt-2 px-3 py-1.5 rounded text-xs font-cinzel glass-light"
              style={{ color: theme.accent }}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {character === 'thomas'
                ? '"Already broken, mate."'
                : '"Luca Changretta sends his regards."'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Character Switch (mini) */}
      <div className="px-3 py-3">
        <motion.button onClick={toggleCharacter}
          className={`w-full flex items-center gap-3 rounded-md transition-all duration-300 ${expanded ? 'px-4 py-2' : 'px-0 py-2 justify-center'}`}
          style={{ color: theme.accent, background: `rgba(${theme.accentRgb}, 0.05)`, border: `1px solid rgba(${theme.accentRgb}, 0.1)` }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
          <Repeat className="w-3.5 h-3.5 flex-shrink-0" />
          <AnimatePresence mode="wait">
            {expanded && (
              <motion.span className="font-cinzel text-[10px] tracking-[0.1em] uppercase whitespace-nowrap"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {character === 'thomas' ? 'Switch to Luca' : 'Switch to Thomas'}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
        <AnimatePresence mode="wait">
          {expanded && (
            <motion.div className="px-5 mb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span className="text-[10px] text-paper/25 uppercase tracking-[0.2em] font-cinzel">Navigation</span>
            </motion.div>
          )}
        </AnimatePresence>
        <ul className="space-y-1 px-3">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <li key={item.id}>
                <motion.button
                  onClick={() => onNavigate(item.id)}
                  onMouseEnter={() => setHoveredItem(item.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`w-full flex items-center gap-3 rounded-md relative overflow-hidden transition-colors duration-300
                    ${expanded ? 'px-4 py-3' : 'px-0 py-3 justify-center'}
                    ${isActive ? '' : 'text-paper/50 hover:text-paper/80'}`}
                  style={isActive ? { color: theme.accent } : undefined}
                  whileHover={{ x: expanded ? 4 : 0 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {isActive && (
                    <motion.div className="absolute inset-0 rounded-md" layoutId="activeNav"
                      style={{ background: `rgba(${theme.accentRgb}, 0.08)`, border: `1px solid rgba(${theme.accentRgb}, 0.1)` }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                  )}
                  {hoveredItem === item.id && !isActive && (
                    <motion.div className="absolute inset-0 rounded-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      style={{ background: `rgba(${theme.accentRgb}, 0.03)` }} />
                  )}
                  {isActive && (
                    <motion.div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full"
                      style={{ backgroundColor: theme.accent }}
                      layoutId="activeBar" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                  )}
                  <Icon className="w-4 h-4 relative z-10 flex-shrink-0" />
                  <AnimatePresence mode="wait">
                    {expanded && (
                      <motion.span className="font-cinzel text-xs tracking-[0.12em] uppercase relative z-10 whitespace-nowrap"
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                        transition={{ duration: 0.15 }}>
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Divider */}
      <div className="mx-4 h-px" style={{ background: `linear-gradient(to right, transparent, rgba(${theme.accentRgb}, 0.15), transparent)` }} />

      {/* Bottom Actions */}
      <div className="p-3 space-y-1">
        <motion.button onClick={onToggleCinematic}
          className={`w-full flex items-center gap-3 rounded-md transition-colors duration-300 ${expanded ? 'px-4 py-3' : 'px-0 py-3 justify-center'}`}
          style={{ color: cinematicMode ? theme.accent : 'rgba(229,229,229,0.4)' }}
          whileHover={{ x: expanded ? 3 : 0 }} whileTap={{ scale: 0.97 }}>
          <Film className="w-4 h-4 flex-shrink-0" />
          <AnimatePresence mode="wait">
            {expanded && (
              <motion.span className="font-cinzel text-[10px] tracking-[0.12em] uppercase whitespace-nowrap"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {cinematicMode ? 'Cinematic: On' : 'Cinematic: Off'}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <motion.button className={`w-full flex items-center gap-3 text-paper/30 hover:text-red-500 transition-colors rounded-md ${expanded ? 'px-4 py-3' : 'px-0 py-3 justify-center'}`}
          whileHover={{ x: expanded ? 3 : 0 }} whileTap={{ scale: 0.97 }}>
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <AnimatePresence mode="wait">
            {expanded && (
              <motion.span className="font-cinzel text-[10px] tracking-[0.12em] uppercase"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Exit</motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Date */}
      <div className="p-3 border-t text-center" style={{ borderColor: `rgba(${theme.accentRgb}, 0.06)` }}>
        <AnimatePresence mode="wait">
          {expanded ? (
            <motion.p className="font-cinzel text-[10px] text-paper/20 tracking-wider"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </motion.p>
          ) : (
            <motion.p className="font-cinzel text-[10px] text-paper/20"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {new Date().getDate()}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
