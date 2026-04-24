import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, Smile, Meh, Frown } from 'lucide-react';
import type { Transaction, Mood, AppSettings } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  settings: AppSettings;
  onMoodChange: (mood: Mood) => void;
}

function CircularProgress({ percentage, size = 140 }: { percentage: number; size?: number }) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;
  const isOverLimit = percentage > 100;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90 ring-pulse">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={8}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={isOverLimit ? '#ef4444' : '#10b981'}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
          style={{
            filter: isOverLimit
              ? 'drop-shadow(0 0 8px rgba(239,68,68,0.6))'
              : 'drop-shadow(0 0 8px rgba(16,185,129,0.6))',
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-white">{Math.round(percentage)}%</span>
        <span className="text-[10px] text-[#666666]">used</span>
      </div>
    </div>
  );
}

export default function Dashboard({ transactions, settings, onMoodChange }: DashboardProps) {
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const todaySpending = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense' && t.date === today)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, today]);

  const yesterdaySpending = useMemo(() => {
    return transactions
      .filter(t => t.type === 'expense' && t.date === yesterday)
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, yesterday]);

  const dailyPercentage = settings.dailyLimit > 0 ? (todaySpending / settings.dailyLimit) * 100 : 0;

  const comparison = useMemo(() => {
    if (yesterdaySpending === 0) return { text: 'No data yesterday', icon: Minus, color: 'text-[#666666]' };
    const diff = todaySpending - yesterdaySpending;
    const pct = ((diff / yesterdaySpending) * 100).toFixed(0);
    if (diff > 0) return { text: `${pct}% more than yesterday`, icon: TrendingUp, color: 'text-[#ef4444]' };
    if (diff < 0) return { text: `${Math.abs(Number(pct))}% less than yesterday`, icon: TrendingDown, color: 'text-[#10b981]' };
    return { text: 'Same as yesterday', icon: Minus, color: 'text-[#06b6d4]' };
  }, [todaySpending, yesterdaySpending]);

  const moods: { value: Mood; label: string; icon: typeof Smile; color: string }[] = [
    { value: 'worth', label: 'WORTH', icon: Smile, color: '#10b981' },
    { value: 'neutral', label: 'NEUTRAL', icon: Meh, color: '#06b6d4' },
    { value: 'regret', label: 'REGRET', icon: Frown, color: '#ef4444' },
  ];

  const ComparisonIcon = comparison.icon;

  return (
    <div className="pb-28 space-y-5">
      {/* Simple 3D top panel */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden px-5 pt-5 pb-4"
        style={{
          background: 'linear-gradient(160deg,#0e1d17 0%,#0a1712 100%)',
          borderBottom: '1px solid rgba(16,185,129,0.14)',
        }}
      >
        <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
        <div
          className="absolute -top-8 -left-8 w-44 h-44 rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle,rgba(16,185,129,0.16),transparent 70%)' }}
        />

        <div className="relative z-10 flex items-center gap-3">
          {/* Small 3D icon */}
          <div className="relative" style={{ width: 42, height: 42 }}>
            <div className="absolute inset-0 rounded-xl" style={{ background: '#053b2b', transform: 'translateY(4px) translateX(1px)' }} />
            <div
              className="absolute inset-0 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(145deg,#10b981,#059669)',
                border: '1px solid rgba(255,255,255,0.18)',
                boxShadow: '0 8px 18px rgba(16,185,129,0.2), inset 0 1px 0 rgba(255,255,255,0.28)',
              }}
            >
              <span className="text-lg font-black text-white">₭</span>
            </div>
          </div>

          {/* Clean 3D text */}
          <div className="relative select-none" style={{ lineHeight: 1 }}>
            <span
              className="text-[32px] font-black tracking-tight absolute inset-0 whitespace-nowrap pointer-events-none"
              style={{ color: '#063e2f', transform: 'translate(2px,2px)' }}
              aria-hidden="true"
            >
              KashNeo
            </span>
            <span
              className="text-[32px] font-black tracking-tight relative whitespace-nowrap"
              style={{
                background: 'linear-gradient(135deg,#6ee7b7,#10b981,#06b6d4)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 10px rgba(16,185,129,0.28))',
              }}
            >
              KashNeo
            </span>
          </div>
        </div>

        <p className="relative z-10 text-[11px] text-[#4f5d58] mt-2">Welcome back, track your flow</p>
      </motion.div>

      {/* Rest of dashboard with padding */}
      <div className="px-4 space-y-5">

      {/* Today's Spending Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-card rounded-3xl p-6 relative overflow-hidden"
      >
        {/* Background glow */}
        <div
          className="absolute top-0 right-0 w-40 h-40 rounded-full opacity-20 blur-3xl"
          style={{ background: dailyPercentage > 100 ? '#ef4444' : '#10b981' }}
        />
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex-1">
            <p className="text-[11px] font-semibold tracking-widest text-[#666666] uppercase mb-2">
              Today&apos;s Spending
            </p>
            <p className="text-4xl font-bold text-white tracking-tight">
              {settings.currencySymbol}{todaySpending.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: dailyPercentage > 100
                      ? 'linear-gradient(90deg, #ef4444, #f87171)'
                      : 'linear-gradient(90deg, #10b981, #06b6d4)',
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(dailyPercentage, 100)}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                />
              </div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-xs text-[#666666]">Daily Limit: {settings.currencySymbol}{settings.dailyLimit.toLocaleString()}</span>
              <span className={`text-xs font-semibold ${dailyPercentage > 100 ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                {dailyPercentage.toFixed(0)}% Used
              </span>
            </div>
          </div>
          <div className="ml-4">
            <CircularProgress percentage={dailyPercentage} size={120} />
          </div>
        </div>
      </motion.div>

      {/* Comparison Pill */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-card rounded-2xl px-5 py-4 flex items-center gap-4"
      >
        <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center ${comparison.color}`}>
          <ComparisonIcon size={20} />
        </div>
        <div>
          <p className="text-xs text-[#666666]">Compared to yesterday</p>
          <p className={`text-sm font-semibold ${comparison.color}`}>{comparison.text}</p>
        </div>
      </motion.div>

      {/* Spending Mood */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-card rounded-3xl p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Smile size={18} className="text-[#10b981]" />
          <h3 className="text-sm font-semibold text-white">Daily Spending Mood</h3>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {moods.map((m) => {
            const Icon = m.icon;
            const isSelected = settings.spendingMood === m.value;
            return (
              <motion.button
                key={m.value}
                onClick={() => onMoodChange(m.value)}
                className={`relative flex flex-col items-center gap-2 py-4 rounded-2xl transition-all overflow-hidden ${
                  isSelected ? 'cyber-btn-primary' : 'cyber-btn'
                }`}
                whileTap={{ scale: 0.94 }}
                whileHover={{ y: -2 }}
                style={isSelected ? {
                  background: `linear-gradient(145deg, ${m.color}, ${m.color}cc)`,
                  borderColor: `${m.color}90`,
                  boxShadow: `0 6px 0 ${m.color}40, 0 10px 30px ${m.color}50, inset 0 1px 0 rgba(255,255,255,0.3)`,
                } : undefined}
              >
                <motion.div
                  animate={isSelected ? { rotate: [0, -10, 10, 0] } : {}}
                  transition={{ duration: 0.5 }}
                  className="relative z-10"
                >
                  <Icon
                    size={30}
                    style={{
                      color: isSelected ? '#fff' : '#666666',
                      filter: isSelected ? `drop-shadow(0 0 10px rgba(255,255,255,0.6))` : 'none',
                    }}
                  />
                </motion.div>
                <span
                  className={`text-[10px] font-bold tracking-[0.15em] relative z-10 ${
                    isSelected ? 'text-white' : 'text-[#666666]'
                  }`}
                >
                  {m.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="grid grid-cols-2 gap-3"
      >
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[10px] text-[#666666] uppercase tracking-wider mb-1">This Month</p>
          <p className="text-lg font-bold text-[#10b981]">
            {settings.currencySymbol}
            {transactions
              .filter(t => t.type === 'income' && t.date.startsWith(today.slice(0, 7)))
              .reduce((s, t) => s + t.amount, 0)
              .toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-[#666666]">Total Income</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[10px] text-[#666666] uppercase tracking-wider mb-1">This Month</p>
          <p className="text-lg font-bold text-[#ef4444]">
            {settings.currencySymbol}
            {transactions
              .filter(t => t.type === 'expense' && t.date.startsWith(today.slice(0, 7)))
              .reduce((s, t) => s + t.amount, 0)
              .toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-[#666666]">Total Spent</p>
        </div>
      </motion.div>
      </div>{/* end px-4 wrapper */}
    </div>
  );
}
