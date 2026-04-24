import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Coffee, Smartphone, ChevronDown,
  Wallet, CircleDollarSign, Laptop, Package, RefreshCw, CreditCard, Wrench, Award
} from 'lucide-react';
import type { Transaction, TransactionType, AppSettings, Category } from '../types';

interface AddTransactionProps {
  settings: AppSettings;
  onSave: (transaction: Transaction) => void;
  editingTransaction?: Transaction | null;
  onCancelEdit?: () => void;
}

const expenseCategories: Category[] = [
  { id: 'food', name: 'Food', icon: 'Coffee', color: '#10b981' },
  { id: 'groceries', name: 'Groceries', icon: 'ShoppingCart', color: '#06b6d4' },
  { id: 'rent', name: 'Rent', icon: 'Home', color: '#8b5cf6' },
  { id: 'health', name: 'Health', icon: 'Heart', color: '#ef4444' },
  { id: 'utilities', name: 'Utilities', icon: 'Zap', color: '#f59e0b' },
  { id: 'entertainment', name: 'Entertainment', icon: 'Film', color: '#ec4899' },
  { id: 'transport', name: 'Transport', icon: 'Bus', color: '#06b6d4' },
  { id: 'education', name: 'Education', icon: 'GraduationCap', color: '#8b5cf6' },
  { id: 'shopping', name: 'Shopping', icon: 'Smartphone', color: '#10b981' },
  { id: 'household', name: 'Household', icon: 'Package', color: '#f97316' },
  { id: 'recharge', name: 'Recharge', icon: 'RefreshCw', color: '#14b8a6' },
  { id: 'credit_card', name: 'Credit Card / Loans', icon: 'CreditCard', color: '#f43f5e' },
  { id: 'repair', name: 'Repair', icon: 'Wrench', color: '#a855f7' },
  { id: 'other', name: 'Other', icon: 'CircleDollarSign', color: '#6b7280' },
];

const incomeCategories: Category[] = [
  { id: 'salary', name: 'Salary', icon: 'Briefcase', color: '#10b981' },
  { id: 'incentive', name: 'Incentive', icon: 'Award', color: '#22c55e' },
  { id: 'freelance', name: 'Freelance', icon: 'Laptop', color: '#06b6d4' },
  { id: 'investment', name: 'Investment', icon: 'TrendingUp', color: '#8b5cf6' },
  { id: 'gift', name: 'Gift', icon: 'Gift', color: '#ec4899' },
  { id: 'other_income', name: 'Other', icon: 'Wallet', color: '#6b7280' },
];

const iconMap: Record<string, React.ElementType> = {
  Coffee, ShoppingCart, Home, Heart, Zap, Film, Bus, GraduationCap,
  Gift, Briefcase, TrendingUp, Smartphone, ChevronDown, Wallet,
  CircleDollarSign, Laptop, Package, RefreshCw, CreditCard, Wrench, Award,
};

export default function AddTransaction({ settings, onSave, editingTransaction, onCancelEdit }: AddTransactionProps) {
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setNotes(editingTransaction.notes);
    } else {
      resetForm();
    }
  }, [editingTransaction]);

  const resetForm = () => {
    setType('expense');
    setAmount('');
    setCategory('food');
    setDate(new Date().toISOString().split('T')[0]);
    setNotes('');
  };

  const categories = type === 'expense' ? expenseCategories : incomeCategories;
  const selectedCategory = categories.find(c => c.id === category) || categories[0];
  const isExpense = type === 'expense';
  const accentColor = isExpense ? '#ef4444' : '#10b981';

  const handleSave = () => {
    if (!amount || Number(amount) <= 0) return;
    const transaction: Transaction = {
      id: editingTransaction?.id || crypto.randomUUID(),
      type,
      amount: Number(amount),
      category: selectedCategory.id,
      date,
      notes,
    };
    onSave(transaction);
    if (!editingTransaction) resetForm();
    if (onCancelEdit) onCancelEdit();
  };

  const SelectedIcon = iconMap[selectedCategory.icon] || CircleDollarSign;

  return (
    <div className="px-4 pt-6 pb-28">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          {editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
        </h1>
        <p className="text-[#666] text-sm mt-1">
          {editingTransaction ? 'Update your entry' : 'Record a new entry'}
        </p>
      </motion.div>

      {/* Type Toggle — red for expense, green for income */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-6 glass-card rounded-2xl p-1.5 flex relative"
      >
        <motion.div
          className="absolute top-1.5 bottom-1.5 rounded-xl"
          style={{
            background: isExpense ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)',
            border: isExpense ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(16,185,129,0.35)',
          }}
          animate={{ left: isExpense ? '6px' : '50%', width: 'calc(50% - 6px)' }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        />
        <button
          onClick={() => { setType('expense'); setCategory('food'); }}
          className={`flex-1 py-3 text-sm font-bold tracking-wider rounded-xl relative z-10 transition-colors ${isExpense ? 'text-[#ef4444]' : 'text-[#666]'}`}
        >
          EXPENSE
        </button>
        <button
          onClick={() => { setType('income'); setCategory('salary'); }}
          className={`flex-1 py-3 text-sm font-bold tracking-wider rounded-xl relative z-10 transition-colors ${!isExpense ? 'text-[#10b981]' : 'text-[#666]'}`}
        >
          INCOME
        </button>
      </motion.div>

      {/* Form */}
      <div className="mt-6 space-y-5">
        {/* Date */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
          <label className="text-[10px] text-[#666] uppercase tracking-wider font-medium mb-2 block">Date</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            onFocus={() => setFocusedField('date')}
            onBlur={() => setFocusedField(null)}
            className={`w-full bg-white/5 border rounded-2xl px-4 py-3.5 text-white text-sm outline-none transition-all ${focusedField === 'date' ? 'border-[#10b981]/50 input-glow' : 'border-white/10'}`}
          />
        </motion.div>

        {/* Amount */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
          <label className="text-[10px] text-[#666] uppercase tracking-wider font-medium mb-2 block">Amount</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-lg" style={{ color: accentColor }}>{settings.currencySymbol}</span>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              onFocus={() => setFocusedField('amount')}
              onBlur={() => setFocusedField(null)}
              placeholder="0.00"
              className={`w-full bg-white/5 border rounded-2xl pl-10 pr-4 py-3.5 text-white text-lg font-bold outline-none transition-all placeholder:text-[#333] ${focusedField === 'amount' ? 'input-glow' : ''}`}
              style={{ borderColor: focusedField === 'amount' ? `${accentColor}50` : 'rgba(255,255,255,0.1)' }}
            />
          </div>
        </motion.div>

        {/* Category */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="relative">
          <label className="text-[10px] text-[#666] uppercase tracking-wider font-medium mb-2 block">Category</label>
          <button
            onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center justify-between hover:border-[#10b981]/30 transition-all"
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center icon-tile-3d relative overflow-hidden"
                style={{
                  backgroundColor: selectedCategory.color,
                  boxShadow: `0 4px 0 rgba(0,0,0,0.25), 0 6px 16px ${selectedCategory.color}50, inset 0 2px 0 rgba(255,255,255,0.3), inset 0 -2px 0 rgba(0,0,0,0.2)`,
                }}
              >
                <SelectedIcon size={20} className="text-white relative z-10" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
              </div>
              <span className="text-white text-sm font-semibold">{selectedCategory.name}</span>
            </div>
            <ChevronDown size={18} className={`text-[#10b981] transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {showCategoryDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute top-full left-0 right-0 mt-2 glass-card rounded-2xl p-2 z-20 max-h-72 overflow-y-auto"
              >
                {categories.map((cat, idx) => {
                  const CatIcon = iconMap[cat.icon] || CircleDollarSign;
                  const isSel = category === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.025 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => { setCategory(cat.id); setShowCategoryDropdown(false); }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${isSel ? 'bg-gradient-to-r from-white/10 to-transparent border border-[#10b981]/30' : 'border border-transparent hover:bg-white/5 hover:border-white/10'}`}
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center icon-tile-3d relative overflow-hidden"
                        style={{
                          backgroundColor: cat.color,
                          boxShadow: `0 3px 0 rgba(0,0,0,0.25), 0 5px 12px ${cat.color}40, inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.2)`,
                        }}
                      >
                        <CatIcon size={16} className="text-white relative z-10" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
                      </div>
                      <span className={`text-sm flex-1 text-left ${isSel ? 'text-white font-semibold' : 'text-[#a0a0a0]'}`}>{cat.name}</span>
                      {isSel && <div className="w-2 h-2 rounded-full bg-[#10b981]" style={{ boxShadow: '0 0 8px #10b981' }} />}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Notes */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <label className="text-[10px] text-[#666] uppercase tracking-wider font-medium mb-2 block">Notes</label>
          <input
            type="text"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onFocus={() => setFocusedField('notes')}
            onBlur={() => setFocusedField(null)}
            placeholder="Add a note..."
            className={`w-full bg-white/5 border rounded-2xl px-4 py-3.5 text-white text-sm outline-none transition-all placeholder:text-[#333] ${focusedField === 'notes' ? 'border-[#10b981]/50 input-glow' : 'border-white/10'}`}
          />
        </motion.div>
      </div>

      {/* Save Button — color matches type */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        onClick={handleSave}
        disabled={!amount || Number(amount) <= 0}
        className="mt-8 w-full py-4 rounded-2xl text-white font-bold text-sm tracking-[0.2em] disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden"
        style={{
          background: isExpense
            ? 'linear-gradient(145deg, #ef4444, #dc2626)'
            : 'linear-gradient(145deg, #10b981, #059669)',
          boxShadow: isExpense
            ? '0 6px 0 #991b1b, 0 10px 30px rgba(239,68,68,0.35), inset 0 1px 0 rgba(255,255,255,0.3)'
            : '0 6px 0 #064e3b, 0 10px 30px rgba(16,185,129,0.35), inset 0 1px 0 rgba(255,255,255,0.3)',
          border: isExpense ? '1px solid rgba(239,68,68,0.6)' : '1px solid rgba(16,185,129,0.6)',
        }}
      >
        <div className="absolute inset-0 overflow-hidden rounded-2xl">
          <motion.div
            className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ['-150%', '350%'] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
        <span className="relative z-10 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          {editingTransaction ? 'UPDATE TRANSACTION' : 'SAVE TRANSACTION'}
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
        </span>
      </motion.button>

      {editingTransaction && onCancelEdit && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={onCancelEdit}
          className="mt-3 w-full py-3 rounded-2xl border border-white/10 text-[#666] text-sm font-medium hover:bg-white/5 transition-colors"
          whileTap={{ scale: 0.98 }}
        >
          CANCEL
        </motion.button>
      )}
    </div>
  );
}
