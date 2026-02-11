import { useState, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { MapPin, Building2, Wine, Shield, X, Filter, Crown, TrendingUp, Crosshair, AlertCircle } from 'lucide-react';
import { territoryLocations } from '@/data/mapData';
import { useCharacter } from '@/context/CharacterContext';
import type { TerritoryLocation } from '@/types';

interface TerritoryMapProps {
  onLocationSelect?: (location: string) => void;
}

const markerIcons: Record<string, React.ElementType> = {
  warehouse: Building2,
  distillery: Wine,
  safehouse: Shield,
  pub: MapPin,
};

export function TerritoryMap({ onLocationSelect }: TerritoryMapProps) {
  const { theme, character } = useCharacter();
  const headerRef = useRef(null);
  const mapRef = useRef(null);
  const listRef = useRef(null);
  const headerIn = useInView(headerRef, { once: true, margin: '-40px' });
  const mapIn = useInView(mapRef, { once: true, margin: '-40px' });
  const listIn = useInView(listRef, { once: true, margin: '-40px' });

  const [selectedLocation, setSelectedLocation] = useState<TerritoryLocation | null>(null);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('');
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const filteredLocations = filterType
    ? territoryLocations.filter(loc => loc.type === filterType)
    : territoryLocations;

  const handleLocationClick = useCallback((location: TerritoryLocation) => {
    setSelectedLocation(location);
    if (onLocationSelect) onLocationSelect(location.name);
  }, [onLocationSelect]);

  // Mouse parallax on map
  const onMapMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMouse({
      x: ((e.clientX - r.left) / r.width - 0.5) * 2,
      y: ((e.clientY - r.top) / r.height - 0.5) * 2,
    });
  }, []);

  const influenceColor = useCallback((level: string) => {
    if (level === 'high') return theme.accent;
    if (level === 'medium') return theme.accentLight;
    return '#666';
  }, [theme]);

  // Positions — 12 locations for more detail
  const positions: Record<string, { x: number; y: number; region: string }> = useMemo(() => ({
    '1': { x: 38, y: 38, region: 'birmingham' },
    '2': { x: 44, y: 30, region: 'birmingham' },
    '3': { x: 50, y: 48, region: 'birmingham' },
    '4': { x: 32, y: 52, region: 'birmingham' },
    '5': { x: 46, y: 22, region: 'birmingham' },
    '6': { x: 72, y: 62, region: 'london' },
    '7': { x: 80, y: 55, region: 'london' },
  }), []);

  // Stats
  const stats = useMemo(() => ({
    total: territoryLocations.length,
    high: territoryLocations.filter(l => l.influenceLevel === 'high').length,
    medium: territoryLocations.filter(l => l.influenceLevel === 'medium').length,
    value: territoryLocations.reduce((s, l) => s + l.inventoryValue, 0),
  }), []);

  return (
    <div className="p-8 space-y-8">
      {/* ═══ HEADER ═══ */}
      <motion.div ref={headerRef} initial={{ opacity: 0, y: 30 }} animate={headerIn ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <motion.div className="h-px" style={{ background: theme.accent }}
                initial={{ width: 0 }} animate={headerIn ? { width: 48 } : {}} transition={{ duration: 0.6, delay: 0.3 }} />
              <span className="font-cinzel text-xs tracking-[0.2em] uppercase" style={{ color: `rgba(${theme.accentRgb}, 0.6)` }}>
                Strategic Operations
              </span>
            </div>
            <h2 className="font-cinzel text-2xl text-paper tracking-[0.15em] uppercase">Territory Map</h2>
            <p className="text-paper/40 text-sm mt-2 font-light">
              {character === 'thomas'
                ? 'Territories under Shelby control — Birmingham to London'
                : 'Changretta territory claims — every street, every corner'}
            </p>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4" style={{ color: `rgba(${theme.accentRgb}, 0.4)` }} />
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="glass-card px-4 py-2 text-sm text-paper/80 rounded font-light border-0 outline-none"
              style={{ background: `rgba(${theme.accentRgb}, 0.05)` }}>
              <option value="">All Locations</option>
              <option value="warehouse">Warehouses</option>
              <option value="distillery">Distilleries</option>
              <option value="safehouse">Safe Houses</option>
              <option value="pub">Pubs</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* ═══ STATS ═══ */}
      <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-4"
        initial={{ opacity: 0, y: 20 }} animate={headerIn ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 0.2, duration: 0.6 }}>
        {[
          { label: 'Total Locations', value: stats.total, icon: MapPin },
          { label: 'High Control', value: stats.high, icon: Crown },
          { label: 'Contested', value: stats.medium, icon: Crosshair },
          { label: 'Total Value', value: `£${stats.value.toLocaleString()}`, icon: TrendingUp },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} className="glass-card p-4 text-center group hover:-translate-y-1 transition-all duration-500"
              initial={{ opacity: 0, y: 20 }} animate={headerIn ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}>
              <Icon className="w-4 h-4 mx-auto mb-2 transition-transform duration-300 group-hover:scale-110" style={{ color: theme.accent }} />
              <p className="font-cinzel text-xl text-paper">{s.value}</p>
              <p className="text-paper/40 text-[10px] uppercase tracking-[0.12em] mt-1">{s.label}</p>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ═══ MAP ═══ */}
      <motion.div ref={mapRef}
        className="relative glass-card overflow-hidden rounded"
        style={{ height: 520 }}
        onMouseMove={onMapMouseMove}
        initial={{ opacity: 0, scale: 0.95 }} animate={mapIn ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1 }}>

        {/* Background layers with parallax */}
        <div className="absolute inset-0" style={{
          background: `radial-gradient(ellipse at 40% 40%, rgba(${theme.accentRgb}, 0.06) 0%, transparent 50%),
                       radial-gradient(ellipse at 75% 60%, rgba(${theme.accentRgb}, 0.04) 0%, transparent 40%),
                       linear-gradient(135deg, rgba(20,20,20,1) 0%, rgba(15,15,15,1) 100%)`,
          transform: `translate(${mouse.x * -3}px, ${mouse.y * -2}px)`,
          transition: 'transform 0.5s ease-out',
        }} />

        {/* Grid overlay */}
        <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.06 }}>
          <defs>
            <pattern id="mapGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke={theme.accent} strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mapGrid)" />
        </svg>

        {/* Territory zones */}
        <div className="absolute inset-0" style={{
          transform: `translate(${mouse.x * -5}px, ${mouse.y * -3}px)`,
          transition: 'transform 0.4s ease-out',
        }}>
          {/* Birmingham zone */}
          <div className="absolute" style={{
            left: '15%', top: '10%', width: '50%', height: '70%', borderRadius: '50%',
            border: `2px solid rgba(${theme.accentRgb}, 0.12)`,
            background: `radial-gradient(circle, rgba(${theme.accentRgb}, 0.08) 0%, transparent 60%)`,
            animation: 'accentPulse 6s ease-in-out infinite',
          }} />
          {/* London zone */}
          <div className="absolute" style={{
            left: '58%', top: '38%', width: '36%', height: '50%', borderRadius: '50%',
            border: `1px solid rgba(${theme.accentRgb}, 0.06)`,
            background: `radial-gradient(circle, rgba(${theme.accentRgb}, 0.04) 0%, transparent 60%)`,
          }} />
        </div>

        {/* Roads / connection lines */}
        <svg className="absolute inset-0 w-full h-full" style={{
          opacity: 0.3,
          transform: `translate(${mouse.x * -4}px, ${mouse.y * -3}px)`,
          transition: 'transform 0.4s ease-out',
        }}>
          <defs>
            <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.6" />
              <stop offset="50%" stopColor={theme.accent} stopOpacity="0.2" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0.6" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {/* Birmingham internal routes */}
          <line x1="38%" y1="38%" x2="44%" y2="30%" stroke="url(#roadGrad)" strokeWidth="1" strokeDasharray="4 6">
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="3s" repeatCount="indefinite" />
          </line>
          <line x1="38%" y1="38%" x2="50%" y2="48%" stroke="url(#roadGrad)" strokeWidth="1" strokeDasharray="4 6">
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="3.5s" repeatCount="indefinite" />
          </line>
          <line x1="44%" y1="30%" x2="46%" y2="22%" stroke="url(#roadGrad)" strokeWidth="1" strokeDasharray="4 6">
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="2.8s" repeatCount="indefinite" />
          </line>
          <line x1="38%" y1="38%" x2="32%" y2="52%" stroke="url(#roadGrad)" strokeWidth="1" strokeDasharray="4 6">
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="4s" repeatCount="indefinite" />
          </line>
          {/* London routes */}
          <line x1="72%" y1="62%" x2="80%" y2="55%" stroke="url(#roadGrad)" strokeWidth="1" strokeDasharray="4 6">
            <animate attributeName="stroke-dashoffset" from="0" to="20" dur="3.2s" repeatCount="indefinite" />
          </line>
          {/* Inter-city route */}
          <path d="M 50 240 Q 55 250 72 310" fill="none" stroke="url(#roadGrad)" strokeWidth="1.5" strokeDasharray="6 8" filter="url(#glow)">
            <animate attributeName="stroke-dashoffset" from="0" to="28" dur="5s" repeatCount="indefinite" />
          </path>
        </svg>

        {/* Location markers */}
        {filteredLocations.map((loc, idx) => {
          const pos = positions[loc.id];
          if (!pos) return null;
          const Icon = markerIcons[loc.type] || MapPin;
          const isHov = hoveredLocation === loc.id;
          const isSel = selectedLocation?.id === loc.id;
          const color = influenceColor(loc.influenceLevel);

          return (
            <motion.div key={loc.id} className="absolute z-10"
              style={{
                left: `${pos.x}%`, top: `${pos.y}%`,
                transform: `translate(-50%, -50%) translate(${mouse.x * -4}px, ${mouse.y * -3}px)`,
                transition: 'transform 0.4s ease-out',
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={mapIn ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: 0.5 + idx * 0.1 }}>

              {/* Pulse */}
              <div className="absolute -inset-3 rounded-full" style={{
                border: `1px solid ${color}`,
                opacity: (isHov || isSel) ? 0.3 : 0.15,
                animation: 'ringPulse 2.5s ease-out infinite',
              }} />

              {/* Outer glow */}
              {(isHov || isSel) && (
                <div className="absolute -inset-5 rounded-full animate-ping" style={{
                  background: `radial-gradient(circle, ${color}40, transparent)`,
                  animationDuration: '1.5s',
                }} />
              )}

              {/* Marker */}
              <button
                className="relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 z-10"
                style={{
                  background: `radial-gradient(circle, ${color}30, ${color}10)`,
                  border: `2px solid ${color}`,
                  boxShadow: (isHov || isSel) ? `0 0 25px ${color}80, inset 0 0 10px ${color}20` : `0 0 8px ${color}30`,
                  transform: (isHov || isSel) ? 'scale(1.25)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredLocation(loc.id)}
                onMouseLeave={() => setHoveredLocation(null)}
                onClick={() => handleLocationClick(loc)}
              >
                <Icon className="w-3.5 h-3.5" style={{ color }} />
              </button>

              {/* Tooltip */}
              <AnimatePresence>
                {(isHov || isSel) && (
                  <motion.div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 z-30"
                    initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.95 }} transition={{ duration: 0.2 }}>
                    <div className="glass-card px-4 py-2.5 rounded-md whitespace-nowrap text-center"
                      style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }}>
                      <p className="font-cinzel text-xs tracking-[0.12em] uppercase" style={{ color }}>{loc.name}</p>
                      <p className="text-[10px] text-paper/40 capitalize mt-0.5">{loc.type}</p>
                      <div className="flex items-center justify-center gap-2 mt-1">
                        <span className="text-[10px] text-paper/50">£{loc.inventoryValue.toLocaleString()}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{
                          background: `${color}15`, color,
                        }}>{loc.influenceLevel}</span>
                      </div>
                    </div>
                    {/* Arrow */}
                    <div className="w-2 h-2 mx-auto -mt-1 rotate-45 glass-card" style={{ borderColor: `rgba(${theme.accentRgb}, 0.2)` }} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {/* Region labels */}
        <div className="absolute bottom-6 left-6 z-20" style={{
          transform: `translate(${mouse.x * -6}px, ${mouse.y * -4}px)`, transition: 'transform 0.5s ease-out',
        }}>
          <p className="font-cinzel text-2xl tracking-[0.3em] uppercase" style={{ color: `rgba(${theme.accentRgb}, 0.2)` }}>Birmingham</p>
          <p className="text-[10px] mt-1 font-light" style={{ color: `rgba(${theme.accentRgb}, 0.12)` }}>
            {character === 'thomas' ? 'Primary Territory — By Order' : 'Target Acquisitions'}
          </p>
        </div>
        <div className="absolute bottom-6 right-6 text-right z-20" style={{
          transform: `translate(${mouse.x * -6}px, ${mouse.y * -4}px)`, transition: 'transform 0.5s ease-out',
        }}>
          <p className="font-cinzel text-xl tracking-[0.3em] uppercase" style={{ color: `rgba(${theme.accentRgb}, 0.12)` }}>London</p>
          <p className="text-[10px] mt-1 font-light" style={{ color: `rgba(${theme.accentRgb}, 0.08)` }}>Expansion Zone</p>
        </div>

        {/* Legend */}
        <div className="absolute top-4 right-4 glass-card p-4 rounded z-20">
          <p className="font-cinzel text-[10px] tracking-[0.15em] uppercase mb-3" style={{ color: `rgba(${theme.accentRgb}, 0.6)` }}>Legend</p>
          <div className="space-y-2">
            {[
              { type: 'warehouse', label: 'Warehouse', icon: Building2 },
              { type: 'distillery', label: 'Distillery', icon: Wine },
              { type: 'safehouse', label: 'Safe House', icon: Shield },
              { type: 'pub', label: 'Pub', icon: MapPin },
            ].map(({ label, icon: Icon }) => (
              <div key={label} className="flex items-center gap-2">
                <Icon className="w-3 h-3" style={{ color: theme.accent }} />
                <span className="text-[10px] text-paper/60">{label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-2.5 border-t" style={{ borderColor: `rgba(${theme.accentRgb}, 0.1)` }}>
            <p className="text-[10px] text-paper/30 mb-2">Influence</p>
            {[
              { level: 'high', label: 'High Control' },
              { level: 'medium', label: 'Contested' },
              { level: 'low', label: 'Low' },
            ].map(({ level, label }) => (
              <div key={level} className="flex items-center gap-2 mb-1">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: influenceColor(level) }} />
                <span className="text-[10px] text-paper/50">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Crosshair overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-0 right-0 h-px" style={{ background: `linear-gradient(to right, transparent, rgba(${theme.accentRgb}, 0.05), transparent)` }} />
          <div className="absolute left-1/2 top-0 bottom-0 w-px" style={{ background: `linear-gradient(to bottom, transparent, rgba(${theme.accentRgb}, 0.05), transparent)` }} />
        </div>
      </motion.div>

      {/* ═══ DETAILS PANEL ═══ */}
      <AnimatePresence>
        {selectedLocation && (
          <motion.div className="glass-card p-6 rounded"
            initial={{ opacity: 0, y: 20, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }} transition={{ duration: 0.4 }}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ background: `rgba(${theme.accentRgb}, 0.08)`, border: `1px solid rgba(${theme.accentRgb}, 0.15)` }}>
                  {(() => { const I = markerIcons[selectedLocation.type] || MapPin; return <I className="w-6 h-6" style={{ color: influenceColor(selectedLocation.influenceLevel) }} />; })()}
                </div>
                <div>
                  <h3 className="font-cinzel text-lg text-paper tracking-[0.12em]">{selectedLocation.name}</h3>
                  <p className="text-xs capitalize mt-0.5" style={{ color: theme.accent }}>{selectedLocation.type}</p>
                  <p className="text-paper/40 text-sm mt-2 max-w-md font-light">{selectedLocation.description}</p>
                </div>
              </div>
              <button onClick={() => setSelectedLocation(null)}
                className="p-2 text-paper/30 hover:text-paper/70 transition-colors rounded glass-light">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-4">
              {[
                { label: 'Influence', value: selectedLocation.influenceLevel, accent: true },
                { label: 'Inventory Value', value: `£${selectedLocation.inventoryValue.toLocaleString()}` },
                { label: 'Status', value: 'Active', green: true },
              ].map(cell => (
                <div key={cell.label} className="glass-light p-4 rounded text-center">
                  <p className="text-paper/30 text-[10px] uppercase tracking-[0.12em] mb-1">{cell.label}</p>
                  <p className={`font-cinzel text-lg capitalize ${cell.green ? 'text-green-400' : ''}`}
                    style={cell.accent ? { color: influenceColor(selectedLocation.influenceLevel) } : cell.green ? {} : { color: theme.accent }}>
                    {cell.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Risk assessment bar */}
            <div className="mt-4 glass-light p-4 rounded">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-3 h-3" style={{ color: theme.accent }} />
                  <span className="text-[10px] text-paper/40 uppercase tracking-[0.12em]">Control Strength</span>
                </div>
                <span className="text-xs font-cinzel" style={{ color: influenceColor(selectedLocation.influenceLevel) }}>
                  {selectedLocation.influenceLevel === 'high' ? '85-100%' : selectedLocation.influenceLevel === 'medium' ? '50-85%' : '20-50%'}
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${influenceColor(selectedLocation.influenceLevel)}60, ${influenceColor(selectedLocation.influenceLevel)})` }}
                  initial={{ width: '0%' }}
                  animate={{ width: selectedLocation.influenceLevel === 'high' ? '92%' : selectedLocation.influenceLevel === 'medium' ? '65%' : '35%' }}
                  transition={{ duration: 1 }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ═══ LOCATION LIST ═══ */}
      <motion.div ref={listRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        initial={{ opacity: 0, y: 30 }} animate={listIn ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
        {filteredLocations.map((loc, idx) => {
          const Icon = markerIcons[loc.type] || MapPin;
          const color = influenceColor(loc.influenceLevel);
          const isSel = selectedLocation?.id === loc.id;
          return (
            <motion.div key={loc.id} onClick={() => handleLocationClick(loc)}
              className="glass-card p-4 rounded cursor-pointer group transition-all duration-500 hover:-translate-y-1"
              style={{ borderColor: isSel ? `rgba(${theme.accentRgb}, 0.3)` : undefined, background: isSel ? `rgba(${theme.accentRgb}, 0.03)` : undefined }}
              initial={{ opacity: 0, y: 20 }} animate={listIn ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: idx * 0.06, duration: 0.5 }}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110"
                  style={{ background: `${color}12`, border: `1px solid ${color}20` }}>
                  <Icon className="w-4 h-4" style={{ color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-cinzel text-sm text-paper tracking-[0.1em] truncate group-hover:text-accent transition-colors">{loc.name}</h4>
                  <p className="text-paper/30 text-[10px] capitalize mt-0.5">{loc.type}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-paper/50 font-light">£{loc.inventoryValue.toLocaleString()}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full capitalize" style={{ background: `${color}12`, color }}>{loc.influenceLevel}</span>
                  </div>
                  {/* Mini progress bar */}
                  <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: loc.influenceLevel === 'high' ? '90%' : loc.influenceLevel === 'medium' ? '60%' : '30%',
                        background: `linear-gradient(90deg, ${color}40, ${color})`,
                      }} />
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
