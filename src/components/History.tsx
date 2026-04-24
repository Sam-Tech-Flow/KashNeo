import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Coffee, Smartphone, CircleDollarSign,
  Laptop, Wallet, Pencil, Trash2, ChevronLeft, ChevronRight,
  Inbox, Sparkles, Package, RefreshCw, CreditCard, Wrench, Award
} from 'lucide-react';
import type { Transaction, AppSettings } from '../types';

const iconMap: Record<string, React.ElementType> = {
  ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Coffee, Smartphone, CircleDollarSign,
  Laptop, Wallet, Package, RefreshCw, CreditCard, Wrench, Award,
};

const categoryMeta: Record<string, { icon: string; color: string; label: string }> = {
  food: { icon: 'Coffee', color: '#10b981', label: 'Food' },
  groceries: { icon: 'ShoppingCart', color: '#06b6d4', label: 'Groceries' },
  rent: { icon: 'Home', color: '#8b5cf6', label: 'Rent' },
  health: { icon: 'Heart', color: '#ef4444', label: 'Health' },
  utilities: { icon: 'Zap', color: '#f59e0b', label: 'Utilities' },
  entertainment: { icon: 'Film', color: '#ec4899', label: 'Entertainment' },
  transport: { icon: 'Bus', color: '#06b6d4', label: 'Transport' },
  education: { icon: 'GraduationCap', color: '#8b5cf6', label: 'Education' },
  shopping: { icon: 'Smartphone', color: '#10b981', label: 'Shopping' },
  household: { icon: 'Package', color: '#f97316', label: 'Household' },
  recharge: { icon: 'RefreshCw', color: '#14b8a6', label: 'Recharge' },
  credit_card: { icon: 'CreditCard', color: '#f43f5e', label: 'Credit Card' },
  repair: { icon: 'Wrench', color: '#a855f7', label: 'Repair' },
  other: { icon: 'CircleDollarSign', color: '#6b7280', label: 'Other' },
  salary: { icon: 'Briefcase', color: '#10b981', label: 'Salary' },
  incentive: { icon: 'Award', color: '#22c55e', label: 'Incentive' },
  freelance: { icon: 'Laptop', color: '#06b6d4', label: 'Freelance' },
  investment: { icon: 'TrendingUp', color: '#8b5cf6', label: 'Investment' },
  gift: { icon: 'Gift', color: '#ec4899', label: 'Gift' },
  other_income: { icon: 'Wallet', color: '#6b7280', label: 'Other Income' },
};

function SwipeItem({ transaction, settings, onEdit, onDelete }: {
  transaction: Transaction; settings: AppSettings;
  onEdit: (t: Transaction) => void; onDelete: (id: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const startX = useRef(0);
  const endX = useRef(0);

  const meta = categoryMeta[transaction.category] || { icon: 'CircleDollarSign', color: '#6b7280', label: transaction.category };
  const Icon = iconMap[meta.icon] || CircleDollarSign;

  const formatDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute inset-0 flex"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <div className="flex-1" />
            <div className="flex items-center gap-1.5 pr-2">
              <motion.button
                whileTap={{ scale: 0.9 }}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.05 }}
                onClick={() => { onEdit(transaction); setIsOpen(false); }}
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'rgba(6,182,212,0.2)', border: '1px solid rgba(6,182,212,0.35)' }}
              >
                <Pencil size={18} className="text-[#06b6d4]" />
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                onClick={() => onDelete(transaction.id)}
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.35)' }}
              >
                <Trash2 size={18} className="text-[#ef4444]" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        drag="x"
        dragConstraints={{ left: -115, right: 0 }}
        dragElastic={0.1}
        onDragEnd={(_, info) => {
          if (info.offset.x < -50) setIsOpen(true);
          else if (info.offset.x > 30) setIsOpen(false);
        }}
        animate={{ x: isOpen ? -115 : 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        onTouchStart={e => { startX.current = e.touches[0].clientX; }}
        onTouchMove={e => { endX.current = e.touches[0].clientX; }}
        onTouchEnd={() => {
          const d = startX.current - endX.current;
          if (d > 60) setIsOpen(true);
          else if (d < -40) setIsOpen(false);
        }}
        className="glass-card rounded-2xl p-4 flex items-center gap-3 cursor-grab active:cursor-grabbing lift-3d"
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 icon-tile-3d relative overflow-hidden"
          style={{
            backgroundColor: meta.color,
            boxShadow: `0 4px 0 rgba(0,0,0,0.25), 0 6px 14px ${meta.color}40, inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.2)`,
          }}
        >
          <Icon size={20} className="text-white relative z-10" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{meta.label}</p>
          <p className="text-[11px] text-[#666] truncate">{formatDate(transaction.date)}{transaction.notes && ` • ${transaction.notes}`}</p>
        </div>
        <p className={`text-sm font-bold shrink-0 ${transaction.type === 'income' ? 'text-[#10b981]' : 'text-[#ef4444]'}`}>
          {transaction.type === 'income' ? '+' : '-'}{settings.currencySymbol}{transaction.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </p>
      </motion.div>
    </div>
  );
}

export default function History({ transactions, settings, onEdit, onDelete }: {
  transactions: Transaction[]; settings: AppSettings;
  onEdit: (t: Transaction) => void; onDelete: (id: string) => void;
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const perPage = 10;
  const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const totalPages = Math.ceil(sorted.length / perPage);
  const page = sorted.slice(currentPage * perPage, (currentPage + 1) * perPage);

  return (
    <div className="px-4 pt-6 pb-28">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white tracking-tight">History</h1>
        <p className="text-[#666] text-sm mt-1">Swipe left to Edit or Delete</p>
      </motion.div>

      <div className="mt-6 space-y-3">
        <AnimatePresence mode="popLayout">
          {page.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30, height: 0, marginBottom: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <SwipeItem transaction={t} settings={settings} onEdit={onEdit} onDelete={onDelete} />
            </motion.div>
          ))}
        </AnimatePresence>

        {transactions.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-center py-20 relative">
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-2 border-[#10b981]/30 pulse-ring" />
              <div className="absolute inset-0 rounded-full border-2 border-[#10b981]/30 pulse-ring" style={{ animationDelay: '1s' }} />
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-24 h-24 rounded-full flex items-center justify-center"
                style={{
                  background: 'linear-gradient(145deg, rgba(16,185,129,0.15), rgba(6,182,212,0.05))',
                  boxShadow: '0 8px 32px rgba(16,185,129,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
                  border: '1px solid rgba(16,185,129,0.2)',
                }}
              >
                <Inbox size={36} className="text-[#10b981]" style={{ filter: 'drop-shadow(0 0 12px rgba(16,185,129,0.6))' }} />
                <Sparkles size={14} className="absolute top-2 right-2 text-[#06b6d4]" />
              </motion.div>
            </div>
            <h3 className="text-lg font-bold text-white mb-1 glow-text">No Transactions Found</h3>
            <p className="text-[#666] text-sm">Your transaction log is empty</p>
            <p className="text-[#444] text-xs mt-2">Tap <span className="text-[#10b981] font-semibold">+ Add</span> to record your first entry</p>
          </motion.div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCurrentPage(p => Math.max(0, p - 1))} disabled={currentPage === 0}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center disabled:opacity-30">
            <ChevronLeft size={18} className="text-white" />
          </motion.button>
          <span className="text-sm text-[#666]">{currentPage + 1} / {totalPages}</span>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))} disabled={currentPage === totalPages - 1}
            className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center disabled:opacity-30">
            <ChevronRight size={18} className="text-white" />
          </motion.button>
        </div>
      )}
    </div>
  );
}
