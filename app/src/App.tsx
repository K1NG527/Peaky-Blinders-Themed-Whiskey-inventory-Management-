import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SplashScreen } from '@/components/sections/SplashScreen';
import { Homepage } from '@/components/sections/Homepage';
import { LedgerDashboard } from '@/components/sections/LedgerDashboard';
import { InventorySection } from '@/components/sections/InventorySection';
import { TerritoryMap } from '@/components/sections/TerritoryMap';
import { SuppliersSection } from '@/components/sections/SuppliersSection';
import { ReportsSection } from '@/components/sections/ReportsSection';
import { Sidebar } from '@/components/ui-custom/Sidebar';
import { Footer } from '@/components/ui-custom/Footer';
import { AudioPlayer } from '@/components/ui-custom/AudioPlayer';
import { CustomCursor } from '@/components/ui-custom/CustomCursor';
import { useCharacter } from '@/context/CharacterContext';
import { useInventory, useCinematicMode } from '@/hooks/useInventory';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import type { NavSection, WhiskeyItem } from '@/types';
import './App.css';

const THEME_SONG_URL = 'my-song.mpeg';

const sectionVariants = {
  initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
  exit: { opacity: 0, y: -15, filter: 'blur(4px)' },
};

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/* ═══════════════════════════════════════
   CLICK SPARK EFFECT
   ═══════════════════════════════════════ */
function createSparks(x: number, y: number) {
  const colors = ['#FF6600', '#FFAA00', '#FFDD44', '#c9a86c', '#FF4400'];
  const count = 8 + Math.floor(Math.random() * 6);
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('div');
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const distance = 30 + Math.random() * 50;
    const size = 2 + Math.random() * 3;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const duration = 400 + Math.random() * 300;

    spark.style.cssText = `
      position: fixed; left: ${x}px; top: ${y}px; width: ${size}px; height: ${size}px;
      background: ${color}; border-radius: 50%; pointer-events: none; z-index: 9999;
      box-shadow: 0 0 6px ${color}; transition: none;
    `;
    document.body.appendChild(spark);

    requestAnimationFrame(() => {
      spark.style.transition = `all ${duration}ms cubic-bezier(0.25, 0.8, 0.25, 1)`;
      spark.style.left = `${x + Math.cos(angle) * distance}px`;
      spark.style.top = `${y + Math.sin(angle) * distance - 20}px`;
      spark.style.opacity = '0';
      spark.style.transform = `scale(0.2)`;
    });

    setTimeout(() => spark.remove(), duration + 50);
  }

  // Central flash
  const flash = document.createElement('div');
  flash.style.cssText = `
    position: fixed; left: ${x - 8}px; top: ${y - 8}px; width: 16px; height: 16px;
    background: radial-gradient(circle, rgba(255,170,0,0.6) 0%, transparent 70%);
    border-radius: 50%; pointer-events: none; z-index: 9999;
    animation: sparkFlash 300ms ease-out forwards;
  `;
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 350);
}

function App() {
  const { theme, character } = useCharacter();
  const [showSplash, setShowSplash] = useState(true);
  const [currentSection, setCurrentSection] = useState<NavSection>('home');
  const [shaking, setShaking] = useState(false);
  const [arthurFlash, setArthurFlash] = useState(false);
  const prevCharacter = useRef(character);

  const { cinematicMode, toggleCinematicMode } = useCinematicMode();
  const { inventory, isLoaded, addItem, updateItem, deleteItem, getStats } = useInventory();

  // Click sparks
  useEffect(() => {
    const h = (e: MouseEvent) => createSparks(e.clientX, e.clientY);
    addEventListener('click', h);
    return () => removeEventListener('click', h);
  }, []);

  // Konami code Easter egg
  useEffect(() => {
    let seq: string[] = [];
    const h = (e: KeyboardEvent) => {
      seq.push(e.key);
      seq = seq.slice(-KONAMI.length);
      if (seq.join(',') === KONAMI.join(',')) {
        setArthurFlash(true);
        setShaking(true);
        setTimeout(() => { setArthurFlash(false); setShaking(false); }, 2000);
        seq = [];
      }
    };
    addEventListener('keydown', h);
    return () => removeEventListener('keydown', h);
  }, []);

  // "alfie" Easter egg
  useEffect(() => {
    const h = (e: Event) => {
      const target = e.target as HTMLInputElement;
      if (target.tagName === 'INPUT' && target.value.toLowerCase() === 'alfie') {
        toast.info("Big fucks small. And the big, it doesn't even know the small's name.", {
          description: '— Alfie Solomons',
          duration: 4000,
        });
      }
    };
    addEventListener('input', h);
    return () => removeEventListener('input', h);
  }, []);

  // ═══ REPLAY SPLASH ON CHARACTER SWITCH ═══
  useEffect(() => {
    if (prevCharacter.current !== character && !showSplash) {
      setShowSplash(true);
    }
    prevCharacter.current = character;
  }, [character, showSplash]);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleNavigate = useCallback((s: NavSection) => setCurrentSection(s), []);

  const handleAddItem = useCallback((item: Omit<WhiskeyItem, 'id' | 'dateAdded'>) => {
    addItem(item);
    toast.success('Entry added to ledger', { description: `${item.name} has been recorded.` });
  }, [addItem]);

  const handleUpdateItem = useCallback((id: string, updates: Partial<WhiskeyItem>) => {
    updateItem(id, updates);
    toast.success('Entry updated', { description: 'The ledger has been amended.' });
  }, [updateItem]);

  const handleDeleteItem = useCallback((id: string) => {
    deleteItem(id);
    toast.success('Entry removed', { description: 'The record has been struck from the ledger.' });
  }, [deleteItem]);

  const handleLocationSelect = useCallback((location: string) => {
    setCurrentSection('inventory');
    toast.info(`Filtering by ${location}`, { description: 'Showing inventory for selected territory.' });
  }, []);

  // Particles
  const particles = useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      duration: `${10 + Math.random() * 18}s`,
      delay: `${Math.random() * 10}s`,
      size: 1 + Math.random() * 3,
    })), []);

  const renderContent = () => {
    switch (currentSection) {
      case 'home': return <Homepage stats={getStats()} onNavigate={handleNavigate} />;
      case 'ledger': return <LedgerDashboard stats={getStats()} />;
      case 'inventory': return <InventorySection inventory={inventory} onAdd={handleAddItem} onUpdate={handleUpdateItem} onDelete={handleDeleteItem} />;
      case 'map': return <TerritoryMap onLocationSelect={handleLocationSelect} />;
      case 'suppliers': return <SuppliersSection />;
      case 'reports': return <ReportsSection inventory={inventory} />;
      default: return <Homepage stats={getStats()} onNavigate={handleNavigate} />;
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.bg }}>
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full animate-spin" style={{ border: `1px solid rgba(${theme.accentRgb}, 0.3)`, borderTopColor: theme.accent }} />
            <div className="absolute inset-2 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s', border: `1px solid rgba(${theme.accentRgb}, 0.15)`, borderTopColor: theme.accentLight }} />
          </div>
          <p className="font-cinzel tracking-[0.2em] text-sm" style={{ color: `rgba(${theme.accentRgb}, 0.6)` }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${shaking ? 'screen-shake' : ''}`}
      style={{
        backgroundColor: theme.bg,
        transition: 'background-color 0.8s ease',
        cursor: 'none', // Hide default cursor here too
      }}
    >
      {/* Animated Custom Cursor */}
      {!showSplash && <CustomCursor />}

      {/* Splash Screen — plays on load AND on character switch */}
      {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

      {/* Main App */}
      {!showSplash && (
        <div className="flex">
          <Sidebar currentSection={currentSection} onNavigate={handleNavigate}
            cinematicMode={cinematicMode} onToggleCinematic={toggleCinematicMode} />
          <main className="flex-1 ml-[72px] min-h-screen relative overflow-y-auto transition-[margin] duration-300">
            <div className="relative z-10 pb-20">
              <AnimatePresence mode="wait">
                <motion.div key={currentSection} variants={sectionVariants}
                  initial="initial" animate="animate" exit="exit"
                  transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}>
                  {renderContent()}
                </motion.div>
              </AnimatePresence>
            </div>
            <Footer />
          </main>
        </div>
      )}

      {/* ===== AMBIENT EFFECTS ===== */}

      {/* Smoke wisps */}
      {!showSplash && (
        <div className="ambient-smoke">
          <div className="smoke-wisp" />
          <div className="smoke-wisp" />
          <div className="smoke-wisp" />
        </div>
      )}

      {/* Floating particles */}
      {!showSplash && (
        <div className="particles-layer">
          {particles.map(p => (
            <div key={p.id}
              className={character === 'thomas' ? 'gold-particle' : 'ember-particle'}
              style={{ left: p.left, bottom: -10, width: p.size, height: p.size, animationDuration: p.duration, animationDelay: p.delay }} />
          ))}
        </div>
      )}

      {/* Cinematic overlays */}
      {cinematicMode && (
        <>
          <div className="grain-overlay" />
          <div className="vignette-overlay" />
          <div className="scratch-overlay" />
        </>
      )}

      {/* Arthur Flash */}
      <AnimatePresence>
        {arthurFlash && (
          <motion.div className="easter-egg-flash"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <h1 className="font-cinzel text-6xl md:text-8xl text-white tracking-[0.3em] uppercase"
              style={{ textShadow: `0 0 80px rgba(${theme.accentRgb}, 0.8)` }}>
              ARTHUR!
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Player */}
      <AudioPlayer audioUrl={THEME_SONG_URL} />

      {/* Toasts */}
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: 'rgba(26, 26, 26, 0.9)',
          backdropFilter: 'blur(12px)',
          border: `1px solid rgba(${theme.accentRgb}, 0.15)`,
          color: '#e5e5e5',
          fontFamily: 'Outfit, Inter, sans-serif',
        },
      }} />
    </div>
  );
}

export default App;
