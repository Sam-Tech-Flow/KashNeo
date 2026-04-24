import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Flag, X } from 'lucide-react';
import type { Transaction, AppSettings, DateFlag } from '../types';

interface Props {
  transactions: Transaction[];
  settings: AppSettings;
  dateFlags: DateFlag[];
  onUpdateFlags: (flags: DateFlag[]) => void;
  onBack: () => void;
}

export default function NoSpendCalendar({ transactions, settings, dateFlags, onUpdateFlags, onBack }: Props) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [flagReason, setFlagReason] = useState('');
  const [longTimer, setLongTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const monthName = new Date(viewYear, viewMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1; // Monday first
  const isCurrentMonth = viewMonth === today.getMonth() && viewYear === today.getFullYear();
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getDateStr = (day: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const expenseDays = useMemo(() => {
    const set = new Set<number>();
    transactions.forEach(t => {
      if (t.type === 'expense') {
        const d = new Date(t.date);
        if (d.getMonth() === viewMonth && d.getFullYear() === viewYear) set.add(d.getDate());
      }
    });
    return set;
  }, [transactions, viewMonth, viewYear]);

  const getDayTotal = (day: number) =>
    transactions.filter(t => t.type === 'expense' && t.date === getDateStr(day)).reduce((s, t) => s + t.amount, 0);

  const getFlag = (day: number) => dateFlags.find(f => f.date === getDateStr(day));
  const isFuture = (day: number) => {
    if (viewYear > today.getFullYear()) return true;
    if (viewYear === today.getFullYear() && viewMonth > today.getMonth()) return true;
    return isCurrentMonth && day > today.getDate();
  };

  const noSpendCount = useMemo(() => {
    const max = isCurrentMonth ? today.getDate() : daysInMonth;
    let c = 0;
    for (let d = 1; d <= max; d++) if (!expenseDays.has(d)) c++;
    return c;
  }, [expenseDays, isCurrentMonth, daysInMonth]);

  const spendCount = (isCurrentMonth ? today.getDate() : daysInMonth) - noSpendCount;

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const openFlag = (day: number) => {
    const ds = getDateStr(day);
    setSelectedDate(ds);
    const existing = dateFlags.find(f => f.date === ds);
    setFlagReason(existing?.reason || '');
    setShowFlagModal(true);
  };

  const handleLongStart = (day: number) => {
    const t = setTimeout(() => openFlag(day), 500);
    setLongTimer(t);
  };
  const handleLongEnd = () => {
    if (longTimer) { clearTimeout(longTimer); setLongTimer(null); }
  };

  const saveFlag = () => {
    if (!selectedDate) return;
    const updated = dateFlags.filter(f => f.date !== selectedDate);
    if (flagReason.trim()) updated.push({ date: selectedDate, reason: flagReason.trim() });
    onUpdateFlags(updated);
    setShowFlagModal(false);
  };

  const removeFlag = () => {
    if (!selectedDate) return;
    onUpdateFlags(dateFlags.filter(f => f.date !== selectedDate));
    setShowFlagModal(false);
  };

  const monthFlags = dateFlags.filter(f => f.date.startsWith(`${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`));

  return (
    <div className="px-4 pt-6 pb-28">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-6">
        <motion.button whileTap={{ scale: 0.9 }} onClick={onBack}
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(145deg, #161618, #0e0e10)',
            boxShadow: '0 4px 0 #080808, 0 6px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <ArrowLeft size={20} className="text-white" />
        </motion.button>
        <div>
          <h1 className="text-2xl font-bold text-white">No-Spend Tracker</h1>
          <p className="text-[#555] text-[11px]">Long-press a date to add a flag</p>
        </div>
      </motion.div>

      {/* Month nav */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between mb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={prevMonth} className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
            <ChevronLeft size={18} className="text-white" />
          </motion.button>
          <h3 className="text-lg font-bold text-white">{monthName}</h3>
          <motion.button whileTap={{ scale: 0.9 }} onClick={nextMonth} className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center">
            <ChevronRight size={18} className="text-white" />
          </motion.button>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {dayLabels.map(d => <div key={d} className="text-center text-[9px] font-bold text-[#555] tracking-wider">{d}</div>)}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const fut = isFuture(day);
            const hasExp = expenseDays.has(day);
            const flag = getFlag(day);
            const isToday = isCurrentMonth && day === today.getDate();
            const total = getDayTotal(day);

            let bg = 'transparent';
            let border = '1px solid transparent';
            if (!fut) {
              if (flag) {
                bg = 'linear-gradient(145deg, rgba(234,179,8,0.35), rgba(234,179,8,0.12))';
                border = '1px solid rgba(234,179,8,0.5)';
              } else if (hasExp) {
                bg = 'linear-gradient(145deg, rgba(239,68,68,0.3), rgba(239,68,68,0.08))';
                border = '1px solid rgba(239,68,68,0.3)';
              } else {
                bg = 'linear-gradient(145deg, rgba(16,185,129,0.3), rgba(16,185,129,0.08))';
                border = '1px solid rgba(16,185,129,0.3)';
              }
            }

            return (
              <motion.button
                key={day}
                whileTap={!fut ? { scale: 0.85 } : undefined}
                onMouseDown={() => !fut && handleLongStart(day)}
                onMouseUp={handleLongEnd}
                onMouseLeave={handleLongEnd}
                onTouchStart={() => !fut && handleLongStart(day)}
                onTouchEnd={handleLongEnd}
                disabled={fut}
                className={`relative aspect-square rounded-xl flex flex-col items-center justify-center ${fut ? 'opacity-20' : ''} ${isToday ? 'ring-2 ring-[#10b981]/60' : ''}`}
                style={{ background: bg, border }}
              >
                {flag && <Flag size={7} className="absolute top-0.5 right-0.5 text-[#eab308]" style={{ filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.9))' }} />}
                <span className={`text-[11px] font-bold ${flag ? 'text-[#eab308]' : hasExp ? 'text-[#ef4444]' : fut ? 'text-[#333]' : 'text-[#10b981]'}`}>{day}</span>
                {!fut && hasExp && (
                  <span className="text-[5px] font-semibold text-[#ef4444]/80 truncate max-w-full px-0.5">
                    {settings.currencySymbol}{total > 999 ? `${(total / 1000).toFixed(1)}k` : total}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="grid grid-cols-2 gap-3 mb-4">
        <div className="glass-card rounded-2xl p-3 flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-[#10b981]" style={{ boxShadow: '0 0 10px rgba(16,185,129,0.5)' }} />
          <div>
            <span className="text-xs font-bold text-white">{noSpendCount} Days</span>
            <p className="text-[9px] text-[#555]">No Spending</p>
          </div>
        </div>
        <div className="glass-card rounded-2xl p-3 flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-[#ef4444]" style={{ boxShadow: '0 0 10px rgba(239,68,68,0.5)' }} />
          <div>
            <span className="text-xs font-bold text-white">{spendCount} Days</span>
            <p className="text-[9px] text-[#555]">Had Expenses</p>
          </div>
        </div>
      </motion.div>

      {/* Flagged days list */}
      {monthFlags.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-2xl p-4">
          <h4 className="text-[10px] font-bold text-[#eab308] tracking-[0.15em] mb-3 uppercase">🚩 Flagged Days</h4>
          <div className="space-y-2">
            {monthFlags.sort((a, b) => a.date.localeCompare(b.date)).map(f => (
              <div key={f.date} className="flex items-center gap-2 p-2.5 rounded-xl" style={{ background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.2)' }}>
                <Flag size={14} className="text-[#eab308] shrink-0" style={{ filter: 'drop-shadow(0 0 4px rgba(234,179,8,0.7))' }} />
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-bold text-[#eab308]">{new Date(f.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                  <p className="text-[11px] text-[#999] truncate">{f.reason}</p>
                </div>
                <span className="text-[10px] text-[#ef4444] font-semibold shrink-0">
                  {(() => {
                    const t = transactions.filter(t2 => t2.type === 'expense' && t2.date === f.date).reduce((s, t2) => s + t2.amount, 0);
                    return t > 0 ? `-${settings.currencySymbol}${t.toLocaleString('en-IN')}` : '';
                  })()}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Flag Modal */}
      <AnimatePresence>
        {showFlagModal && selectedDate && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowFlagModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="glass-card rounded-3xl p-6 max-w-sm w-full"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flag size={18} className="text-[#eab308]" />
                  <h3 className="text-lg font-bold text-white">Add Flag</h3>
                </div>
                <button onClick={() => setShowFlagModal(false)} className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <X size={16} className="text-[#666]" />
                </button>
              </div>

              <p className="text-xs text-[#888] mb-3">
                {new Date(selectedDate).toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
              </p>

              {(() => {
                const total = transactions.filter(t => t.type === 'expense' && t.date === selectedDate).reduce((s, t) => s + t.amount, 0);
                return total > 0 ? (
                  <div className="p-2.5 rounded-xl mb-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                    <span className="text-xs text-[#ef4444] font-semibold">Spent: {settings.currencySymbol}{total.toLocaleString('en-IN')} this day</span>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl mb-3" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                    <span className="text-xs text-[#10b981] font-semibold">🎉 Zero expenses this day!</span>
                  </div>
                );
              })()}

              <label className="text-[10px] text-[#666] uppercase tracking-wider mb-2 block font-medium">Reason / Note</label>
              <textarea
                value={flagReason}
                onChange={e => setFlagReason(e.target.value)}
                placeholder="Why did you spend on this day?"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm outline-none resize-none h-24 focus:border-[#eab308]/40 transition-colors"
              />

              <div className="flex gap-3 mt-4">
                {dateFlags.find(f => f.date === selectedDate) && (
                  <motion.button whileTap={{ scale: 0.95 }} onClick={removeFlag}
                    className="py-3 px-4 rounded-xl text-sm font-semibold text-[#ef4444] hover:bg-[#ef4444]/10 transition-colors"
                    style={{ border: '1px solid rgba(239,68,68,0.3)' }}
                  >
                    Remove
                  </motion.button>
                )}
                <motion.button whileTap={{ scale: 0.95 }} onClick={saveFlag}
                  className="flex-1 py-3 rounded-xl text-white text-sm font-bold tracking-wide"
                  style={{
                    background: 'linear-gradient(145deg, #eab308, #ca8a04)',
                    boxShadow: '0 4px 0 #92400e, 0 6px 20px rgba(234,179,8,0.3), inset 0 1px 0 rgba(255,255,255,0.3)',
                  }}
                >
                  Save Flag
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
