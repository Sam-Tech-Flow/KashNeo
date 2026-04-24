import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Coffee, Smartphone, CircleDollarSign,
  Laptop, Wallet, ArrowUpRight, ArrowDownRight, CalendarCheck,
  Pencil, Check, Package, RefreshCw, CreditCard, Wrench, Award
} from 'lucide-react';
import type { Transaction, AppSettings } from '../types';

interface ReportsProps {
  transactions: Transaction[];
  settings: AppSettings;
  onUpdateSettings: (s: AppSettings) => void;
  onNavigateNoSpend: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Coffee, Smartphone, CircleDollarSign,
  Laptop, Wallet, Package, RefreshCw, CreditCard, Wrench, Award,
};

const categoryMeta: Record<string, { icon: string; color: string }> = {
  food: { icon: 'Coffee', color: '#10b981' },
  groceries: { icon: 'ShoppingCart', color: '#06b6d4' },
  rent: { icon: 'Home', color: '#8b5cf6' },
  health: { icon: 'Heart', color: '#ef4444' },
  utilities: { icon: 'Zap', color: '#f59e0b' },
  entertainment: { icon: 'Film', color: '#ec4899' },
  transport: { icon: 'Bus', color: '#06b6d4' },
  education: { icon: 'GraduationCap', color: '#8b5cf6' },
  shopping: { icon: 'Smartphone', color: '#10b981' },
  household: { icon: 'Package', color: '#f97316' },
  recharge: { icon: 'RefreshCw', color: '#14b8a6' },
  credit_card: { icon: 'CreditCard', color: '#f43f5e' },
  repair: { icon: 'Wrench', color: '#a855f7' },
  other: { icon: 'CircleDollarSign', color: '#6b7280' },
  salary: { icon: 'Briefcase', color: '#10b981' },
  incentive: { icon: 'Award', color: '#22c55e' },
  freelance: { icon: 'Laptop', color: '#06b6d4' },
  investment: { icon: 'TrendingUp', color: '#8b5cf6' },
  gift: { icon: 'Gift', color: '#ec4899' },
  other_income: { icon: 'Wallet', color: '#6b7280' },
};

export default function Reports({ transactions, settings, onUpdateSettings, onNavigateNoSpend }: ReportsProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthName = new Date().toLocaleDateString('en-US', { month: 'long' });

  const [editingOpening, setEditingOpening] = useState(false);
  const [openingVal, setOpeningVal] = useState(settings.openingBalance.toString());
  const [editingLimit, setEditingLimit] = useState(false);
  const [limitVal, setLimitVal] = useState(settings.monthlyLimit.toString());
  const [editingDaily, setEditingDaily] = useState(false);
  const [dailyVal, setDailyVal] = useState(settings.dailyLimit.toString());

  const monthTx = useMemo(() => transactions.filter(t => t.date.startsWith(currentMonth)), [transactions, currentMonth]);
  const monthIncome = useMemo(() => monthTx.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0), [monthTx]);
  const monthExpense = useMemo(() => monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), [monthTx]);

  const remainingBalance = settings.openingBalance + monthIncome - monthExpense;
  const consumedPct = settings.monthlyLimit > 0 ? (monthExpense / settings.monthlyLimit) * 100 : 0;
  const isNegative = remainingBalance < 0;

  const noSpendDays = useMemo(() => {
    const today = new Date();
    let c = 0;
    for (let d = 1; d <= today.getDate(); d++) {
      const ds = `${currentMonth}-${String(d).padStart(2, '0')}`;
      if (!transactions.some(t => t.type === 'expense' && t.date === ds)) c++;
    }
    return c;
  }, [transactions, currentMonth]);

  const breakdown = useMemo(() => {
    const expenses = monthTx.filter(t => t.type === 'expense');
    const byCat: Record<string, number> = {};
    expenses.forEach(t => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const total = Object.values(byCat).reduce((s, v) => s + v, 0);
    return Object.entries(byCat)
      .map(([cat, amount]) => ({ category: cat, amount, percentage: total > 0 ? (amount / total) * 100 : 0, meta: categoryMeta[cat] || { icon: 'CircleDollarSign', color: '#6b7280' } }))
      .sort((a, b) => b.amount - a.amount);
  }, [monthTx]);

  const maxBreak = breakdown.length > 0 ? breakdown[0].amount : 0;

  const saveOpening = () => {
    const v = Number(openingVal) || 0;
    onUpdateSettings({ ...settings, openingBalance: v });
    setEditingOpening(false);
  };

  const saveLimit = () => {
    const v = Number(limitVal) || 0;
    onUpdateSettings({ ...settings, monthlyLimit: v });
    setEditingLimit(false);
  };

  const saveDaily = () => {
    const v = Number(dailyVal) || 0;
    onUpdateSettings({ ...settings, dailyLimit: v });
    setEditingDaily(false);
  };

  return (
    <div className="px-4 pt-6 pb-28 space-y-5">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white tracking-tight">Financial Reports</h1>
        <p className="text-[#666] text-sm mt-1">Monthly Performance: {monthName}</p>
      </motion.div>

      {/* Balance Card */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
        className="glass-card rounded-3xl p-6 relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-48 h-48 rounded-full opacity-15 blur-3xl ${isNegative ? 'bg-[#ef4444]' : 'bg-[#10b981]'}`} />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[11px] font-semibold tracking-widest text-[#666] uppercase">Remaining Balance</p>
            {/* Opening Balance Edit */}
            {editingOpening ? (
              <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/10 border border-[#10b981]/30">
                <span className="text-[10px] text-[#10b981] font-bold">{settings.currencySymbol}</span>
                <input
                  type="number"
                  value={openingVal}
                  onChange={e => setOpeningVal(e.target.value)}
                  className="w-16 bg-transparent text-[10px] text-white font-semibold outline-none"
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && saveOpening()}
                />
                <button onClick={saveOpening} className="w-5 h-5 rounded-md bg-[#10b981]/20 flex items-center justify-center">
                  <Check size={10} className="text-[#10b981]" />
                </button>
              </div>
            ) : (
              <button onClick={() => { setOpeningVal(settings.openingBalance.toString()); setEditingOpening(true); }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 hover:border-[#10b981]/30 transition-colors group">
                <span className="text-[10px] text-[#a0a0a0]">Opening: {settings.currencySymbol}{settings.openingBalance.toLocaleString()}</span>
                <Pencil size={10} className="text-[#666] group-hover:text-[#10b981] transition-colors" />
              </button>
            )}
          </div>
          <p className={`text-4xl font-bold tracking-tight ${isNegative ? 'text-[#ef4444]' : 'text-white'}`}
            style={isNegative ? { textShadow: '0 0 20px rgba(239,68,68,0.4)' } : {}}>
            {isNegative ? '-' : ''}{settings.currencySymbol}{Math.abs(remainingBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>

          {/* Monthly limit bar + edit */}
          <div className="mt-4">
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full"
                style={{ background: isNegative ? 'linear-gradient(90deg,#ef4444,#f87171)' : consumedPct > 80 ? 'linear-gradient(90deg,#f59e0b,#ef4444)' : 'linear-gradient(90deg,#10b981,#06b6d4)' }}
                initial={{ width: 0 }} animate={{ width: `${Math.min(consumedPct, 100)}%` }} transition={{ duration: 1.2 }} />
            </div>
            <div className="flex justify-between mt-2 items-center">
              {editingLimit ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#666]">Limit: {settings.currencySymbol}</span>
                  <input type="number" value={limitVal} onChange={e => setLimitVal(e.target.value)}
                    className="w-16 bg-white/5 border border-white/20 rounded-md px-1.5 py-0.5 text-[10px] text-white font-semibold outline-none"
                    autoFocus onKeyDown={e => e.key === 'Enter' && saveLimit()} />
                  <button onClick={saveLimit} className="w-5 h-5 rounded-md bg-[#10b981]/20 flex items-center justify-center">
                    <Check size={10} className="text-[#10b981]" />
                  </button>
                </div>
              ) : (
                <button onClick={() => { setLimitVal(settings.monthlyLimit.toString()); setEditingLimit(true); }}
                  className="flex items-center gap-1 group">
                  <span className="text-xs text-[#666]">Monthly Limit: {settings.currencySymbol}{settings.monthlyLimit.toLocaleString()}</span>
                  <Pencil size={10} className="text-[#555] group-hover:text-[#10b981] transition-colors" />
                </button>
              )}
              <span className={`text-xs font-semibold ${isNegative ? 'text-[#ef4444]' : consumedPct > 80 ? 'text-[#f59e0b]' : 'text-[#10b981]'}`}>
                {consumedPct.toFixed(1)}% Consumed
              </span>
            </div>
          </div>

          {/* Daily Limit inline edit */}
          <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
            {editingDaily ? (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-[#666]">Daily: {settings.currencySymbol}</span>
                <input
                  type="number"
                  value={dailyVal}
                  onChange={e => setDailyVal(e.target.value)}
                  className="w-16 bg-white/5 border border-white/20 rounded-md px-1.5 py-0.5 text-[10px] text-white font-semibold outline-none"
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && saveDaily()}
                />
                <button onClick={saveDaily} className="w-5 h-5 rounded-md bg-[#10b981]/20 flex items-center justify-center">
                  <Check size={10} className="text-[#10b981]" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setDailyVal(settings.dailyLimit.toString()); setEditingDaily(true); }}
                className="flex items-center gap-1 group"
              >
                <span className="text-[11px] text-[#666]">Daily Limit: {settings.currencySymbol}{settings.dailyLimit.toLocaleString()}</span>
                <Pencil size={10} className="text-[#555] group-hover:text-[#10b981] transition-colors" />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Income vs Expense */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-2 gap-3">
        <div className="glass-card rounded-2xl p-4 border-l-2 border-l-[#10b981]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#10b981]/10 flex items-center justify-center"><ArrowUpRight size={16} className="text-[#10b981]" /></div>
            <span className="text-[10px] text-[#666] uppercase tracking-wider">Month Income</span>
          </div>
          <p className="text-xl font-bold text-[#10b981]">{settings.currencySymbol}{monthIncome.toLocaleString('en-IN')}</p>
        </div>
        <div className="glass-card rounded-2xl p-4 border-l-2 border-l-[#ef4444]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[#ef4444]/10 flex items-center justify-center"><ArrowDownRight size={16} className="text-[#ef4444]" /></div>
            <span className="text-[10px] text-[#666] uppercase tracking-wider">Month Spent</span>
          </div>
          <p className="text-xl font-bold text-[#ef4444]">{settings.currencySymbol}{monthExpense.toLocaleString('en-IN')}</p>
        </div>
      </motion.div>

      {/* No-Spend Tracker — clickable */}
      <motion.button
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        onClick={onNavigateNoSpend}
        whileTap={{ scale: 0.98 }}
        className="w-full glass-card rounded-2xl p-4 flex items-center justify-between hover:border-[#8b5cf6]/30 transition-all text-left"
        style={{ border: '1px solid rgba(255,255,255,0.08)' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
            style={{ backgroundColor: '#8b5cf6', boxShadow: '0 4px 0 rgba(0,0,0,0.25), 0 6px 14px rgba(139,92,246,0.4), inset 0 2px 0 rgba(255,255,255,0.3)' }}>
            <CalendarCheck size={20} className="text-white relative z-10" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">No-Spend Tracker</p>
            <p className="text-[11px] text-[#666]">View zero-expense days →</p>
          </div>
        </div>
        <div className="px-4 py-2 rounded-xl" style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.35)' }}>
          <span className="text-sm font-bold text-[#8b5cf6]">{noSpendDays} Days</span>
        </div>
      </motion.button>

      {/* Spending Breakdown */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h3 className="text-sm font-semibold text-white mb-4">Spending Breakdown</h3>
        <div className="space-y-3">
          {breakdown.map((item, index) => {
            const Icon = iconMap[item.meta.icon] || CircleDollarSign;
            const barW = maxBreak > 0 ? (item.amount / maxBreak) * 100 : 0;
            return (
              <motion.div key={item.category} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.35 + index * 0.05 }}
                className="glass-card rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
                      style={{ backgroundColor: item.meta.color, boxShadow: `0 4px 0 rgba(0,0,0,0.25), 0 6px 14px ${item.meta.color}40, inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.2)` }}>
                      <Icon size={18} className="text-white relative z-10" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
                    </div>
                    <span className="text-sm font-semibold text-white capitalize">{item.category.replace('_', ' ')}</span>
                  </div>
                  <span className="text-sm font-bold text-white">{settings.currencySymbol}{item.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: item.meta.color }}
                    initial={{ width: 0 }} animate={{ width: `${barW}%` }} transition={{ duration: 0.8, delay: 0.4 + index * 0.05 }} />
                </div>
                <p className="text-[10px] text-[#666] mt-1.5 text-right">{item.percentage.toFixed(1)}% of total</p>
              </motion.div>
            );
          })}
          {breakdown.length === 0 && <div className="text-center py-8"><p className="text-[#666] text-sm">No expenses this month</p></div>}
        </div>
      </motion.div>
    </div>
  );
}
