import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';
import { TrendingUp, Package, MapPin, Truck, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useCharacter } from '@/context/CharacterContext';
import type { InventoryStats } from '@/types';

interface LedgerDashboardProps { stats: InventoryStats; }

const chartData = [
  { month: 'Jan', value: 32000 }, { month: 'Feb', value: 35000 },
  { month: 'Mar', value: 38900 }, { month: 'Apr', value: 42000 },
  { month: 'May', value: 40500 }, { month: 'Jun', value: 42890 },
];

const recentActivity = [
  { id: 1, action: 'New shipment received', item: 'Shelby Reserve (24 bottles)', time: '2 hours ago', type: 'in' },
  { id: 2, action: 'Stock transfer', item: 'Garrison Gold to Warehouse B', time: '5 hours ago', type: 'transfer' },
  { id: 3, action: 'Low stock alert', item: 'Small Heath Rye (3 remaining)', time: '1 day ago', type: 'alert' },
  { id: 4, action: 'Sale completed', item: 'Peaky Single Malt (12 bottles)', time: '2 days ago', type: 'out' },
];

function useCounter(target: number, duration = 1500, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let c = 0; const step = target / (duration / 16);
    const t = setInterval(() => { c += step; if (c >= target) { setCount(target); clearInterval(t); } else setCount(Math.floor(c)); }, 16);
    return () => clearInterval(t);
  }, [target, duration, start]);
  return count;
}

function TiltCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tf, setTf] = useState('perspective(800px) rotateX(0) rotateY(0)');
  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top - r.height / 2) / (r.height / 2)) * -5;
    const ry = ((e.clientX - r.left - r.width / 2) / (r.width / 2)) * 5;
    setTf(`perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.01)`);
  }, []);
  const onLeave = useCallback(() => setTf('perspective(800px) rotateX(0) rotateY(0) scale(1)'), []);
  return <div ref={ref} className={className} style={{ transform: tf, transition: 'transform 0.3s ease', transformStyle: 'preserve-3d' }} onMouseMove={onMove} onMouseLeave={onLeave}>{children}</div>;
}

export function LedgerDashboard({ stats }: LedgerDashboardProps) {
  const { theme } = useCharacter();
  const headerRef = useRef(null);
  const statsRef = useRef(null);
  const chartRef = useRef(null);
  const activityRef = useRef(null);
  const territoryRef = useRef(null);
  const headerIn = useInView(headerRef, { once: true, margin: '-50px' });
  const statsIn = useInView(statsRef, { once: true, margin: '-50px' });
  const chartIn = useInView(chartRef, { once: true, margin: '-50px' });
  const activityIn = useInView(activityRef, { once: true, margin: '-50px' });
  const territoryIn = useInView(territoryRef, { once: true, margin: '-50px' });

  const cV = useCounter(stats.totalValue, 2000, statsIn);
  const cB = useCounter(stats.totalBottles, 1500, statsIn);

  const statCards = [
    { label: 'Total Inventory Value', value: `£${cV.toLocaleString()}`, icon: TrendingUp, change: '+12.5%', up: true },
    { label: 'Bottles in Stock', value: cB.toLocaleString(), icon: Package, change: '+8.2%', up: true },
    { label: 'Territories Controlled', value: stats.territories.toString(), icon: MapPin, change: '0%', up: null },
    { label: 'Active Shipments', value: stats.activeShipments.toString(), icon: Truck, change: '-2', up: false },
  ];

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <motion.div ref={headerRef} initial={{ opacity: 0, y: 30 }} animate={headerIn ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
        <div className="flex items-center gap-4 mb-2">
          <motion.div className="h-px" style={{ background: theme.accent }} initial={{ width: 0 }} animate={headerIn ? { width: 48 } : {}} transition={{ duration: 0.6, delay: 0.3 }} />
          <span className="font-cinzel text-xs tracking-[0.2em] uppercase" style={{ color: `rgba(${theme.accentRgb}, 0.6)` }}>Dashboard</span>
        </div>
        <h2 className="font-cinzel text-2xl text-paper tracking-[0.15em] uppercase">The Ledger</h2>
        <p className="text-paper/40 text-sm mt-2 font-light">Overview of operations</p>
      </motion.div>

      {/* Stats */}
      <div ref={statsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} initial={{ opacity: 0, y: 40, rotateY: -15 }} animate={statsIn ? { opacity: 1, y: 0, rotateY: 0 } : {}} transition={{ duration: 0.7, delay: i * 0.1 }}>
              <TiltCard className="glass-card p-6 rounded group cursor-default">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-full glass flex items-center justify-center group-hover:shadow-accent transition-shadow duration-500">
                    <Icon className="w-4 h-4" style={{ color: theme.accent }} />
                  </div>
                  <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full glass-light
                    ${card.up === true ? 'text-green-400' : card.up === false ? 'text-red-400' : 'text-paper/50'}`}>
                    {card.up === true && <ArrowUpRight className="w-3 h-3" />}
                    {card.up === false && <ArrowDownRight className="w-3 h-3" />}
                    <span>{card.change}</span>
                  </div>
                </div>
                <p className="text-paper/40 text-xs uppercase tracking-[0.12em] mb-1.5 font-light">{card.label}</p>
                <p className="font-cinzel text-2xl text-paper">{card.value}</p>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div ref={chartRef} className="glass-card p-6 rounded lg:col-span-2" initial={{ opacity: 0, x: -60 }} animate={chartIn ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8 }}>
          <h3 className="font-cinzel text-sm text-paper tracking-[0.15em] uppercase mb-6">Inventory Value Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.accent} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={theme.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,45,45,0.5)" />
                <XAxis dataKey="month" stroke="#555" fontSize={11} tickLine={false} fontFamily="Outfit" />
                <YAxis stroke="#555" fontSize={11} tickLine={false} tickFormatter={v => `£${v / 1000}k`} fontFamily="Outfit" />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(26,26,26,0.9)', backdropFilter: 'blur(12px)', border: `1px solid rgba(${theme.accentRgb}, 0.15)`, borderRadius: 4, fontFamily: 'Outfit' }}
                  labelStyle={{ color: theme.accent, fontFamily: 'Cinzel', fontSize: 12 }}
                  itemStyle={{ color: '#e5e5e5', fontSize: 12 }}
                  formatter={(v: number) => [`£${v.toLocaleString()}`, 'Value']} />
                <Area type="monotone" dataKey="value" stroke={theme.accent} strokeWidth={2} fillOpacity={1} fill="url(#chartGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div ref={activityRef} className="glass-card p-6 rounded" initial={{ opacity: 0, x: 60 }} animate={activityIn ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8 }}>
          <h3 className="font-cinzel text-sm text-paper tracking-[0.15em] uppercase mb-6">Recent Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((a, i) => (
              <motion.div key={a.id} className="pb-4 border-b border-white/5 last:border-0 last:pb-0"
                initial={{ opacity: 0, x: -20 }} animate={activityIn ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.5, delay: 0.2 + i * 0.1 }}>
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 mt-1.5 rounded-full flex-shrink-0
                    ${a.type === 'in' ? 'bg-green-400' : a.type === 'out' ? 'bg-red-400' : a.type === 'alert' ? 'bg-amber-400' : ''}`}
                    style={a.type === 'transfer' ? { backgroundColor: theme.accent } : undefined} />
                  <div>
                    <p className="text-paper/80 text-sm">{a.action}</p>
                    <p className="text-paper/40 text-xs mt-0.5 font-light">{a.item}</p>
                    <p className="text-paper/25 text-xs mt-1">{a.time}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Territories */}
      <motion.div ref={territoryRef} className="glass-card p-6 rounded" initial={{ opacity: 0, y: 40 }} animate={territoryIn ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8 }}>
        <h3 className="font-cinzel text-sm text-paper tracking-[0.15em] uppercase mb-6">Territory Overview</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { name: 'Small Heath', control: 95, value: 18500 },
            { name: 'Birmingham Central', control: 80, value: 12400 },
            { name: 'London Camden', control: 65, value: 9800 },
            { name: 'London Docks', control: 45, value: 4200 },
          ].map((t, i) => (
            <motion.div key={t.name} className="glass-light p-4 rounded hover:-translate-y-1 transition-all duration-500"
              initial={{ opacity: 0, y: 20 }} animate={territoryIn ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.2 + i * 0.1 }}>
              <p className="text-paper/80 text-sm font-medium">{t.name}</p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: `linear-gradient(90deg, ${theme.accent}80, ${theme.accent})` }}
                    initial={{ width: '0%' }} animate={territoryIn ? { width: `${t.control}%` } : {}} transition={{ duration: 1.2, delay: 0.5 + i * 0.15 }} />
                </div>
                <span className="text-xs text-paper/40 font-light">{t.control}%</span>
              </div>
              <p className="text-paper/25 text-xs mt-2 font-light">£{t.value.toLocaleString()}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
