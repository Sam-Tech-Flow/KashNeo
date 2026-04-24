import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Transaction, AppSettings, Screen, Mood, DateFlag } from './types';
import BottomNav from './components/BottomNav';
import Dashboard from './components/Dashboard';
import AddTransaction from './components/AddTransaction';
import History from './components/History';
import Reports from './components/Reports';
import Settings from './components/Settings';
import SplashScreen from './components/SplashScreen';
import LockScreen from './components/LockScreen';
import NoSpendCalendar from './components/NoSpendCalendar';

const defaultSettings: AppSettings = {
  currency: 'INR',
  currencySymbol: '₹',
  dailyLimit: 5000,
  monthlyLimit: 15000,
  biometricLock: false,
  spendingMood: 'neutral' as Mood,
  openingBalance: 0,
  lockPin: '',
};

const screenVariants = {
  initial: { opacity: 0, x: 30 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -30 },
};

export default function App() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('kashneo-transactions', []);
  const [settings, setSettings] = useLocalStorage<AppSettings>('kashneo-settings', defaultSettings);
  const [dateFlags, setDateFlags] = useLocalStorage<DateFlag[]>('kashneo-flags', []);
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Splash screen — shows on every refresh
  const [showSplash, setShowSplash] = useState(true);

  // Lock screen — shows if biometric lock is enabled and PIN is set
  const [isLocked, setIsLocked] = useState(() => {
    try {
      const stored = localStorage.getItem('kashneo-settings');
      if (stored) {
        const s = JSON.parse(stored);
        return !!(s.biometricLock && s.lockPin);
      }
    } catch { /* ignore */ }
    return false;
  });

  const handleSaveTransaction = useCallback((transaction: Transaction) => {
    setTransactions(prev => {
      const exists = prev.find(t => t.id === transaction.id);
      if (exists) return prev.map(t => t.id === transaction.id ? transaction : t);
      return [transaction, ...prev];
    });
  }, [setTransactions]);

  const handleDeleteTransaction = useCallback((id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  }, [setTransactions]);

  const handleEditTransaction = useCallback((transaction: Transaction) => {
    setEditingTransaction(transaction);
    setActiveScreen('add');
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const handleMoodChange = useCallback((mood: Mood) => {
    setSettings(prev => ({ ...prev, spendingMood: mood }));
  }, [setSettings]);

  const handleWipeData = useCallback(() => {
    setTransactions([]);
    setSettings(defaultSettings);
    setDateFlags([]);
    // Also clear old keys if any
    localStorage.removeItem('neo-finance-transactions');
    localStorage.removeItem('neo-finance-settings');
  }, [setTransactions, setSettings, setDateFlags]);

  // Show splash on every refresh
  if (showSplash) {
    return <SplashScreen onFinished={() => setShowSplash(false)} />;
  }

  // Show lock screen if locked
  if (isLocked && settings.biometricLock && settings.lockPin) {
    return <LockScreen correctPin={settings.lockPin} onUnlock={() => setIsLocked(false)} />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <Dashboard transactions={transactions} settings={settings} onMoodChange={handleMoodChange} />;
      case 'add':
        return (
          <AddTransaction
            settings={settings}
            onSave={handleSaveTransaction}
            editingTransaction={editingTransaction}
            onCancelEdit={editingTransaction ? handleCancelEdit : undefined}
          />
        );
      case 'history':
        return <History transactions={transactions} settings={settings} onEdit={handleEditTransaction} onDelete={handleDeleteTransaction} />;
      case 'reports':
        return (
          <Reports
            transactions={transactions}
            settings={settings}
            onUpdateSettings={setSettings}
            onNavigateNoSpend={() => setActiveScreen('nospend')}
          />
        );
      case 'settings':
        return <Settings settings={settings} transactions={transactions} dateFlags={dateFlags} onUpdateSettings={setSettings} onWipeData={handleWipeData} />;
      case 'nospend':
        return (
          <NoSpendCalendar
            transactions={transactions}
            settings={settings}
            dateFlags={dateFlags}
            onUpdateFlags={setDateFlags}
            onBack={() => setActiveScreen('reports')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full flex justify-center bg-[#050505]">
      <div className="w-full max-w-[480px] h-full relative bg-[#0a0a0a] overflow-hidden shadow-2xl">
        {/* Cyber grid backdrop */}
        <div className="absolute inset-0 cyber-grid opacity-50 pointer-events-none" />

        {/* Ambient background effects */}
        <div className="absolute top-0 left-0 w-full h-96 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-[#10b981]/8 blur-3xl shimmer-bg" />
          <div className="absolute -top-10 right-0 w-56 h-56 rounded-full bg-[#06b6d4]/8 blur-3xl shimmer-bg" style={{ animationDelay: '1.5s' }} />
          <div className="absolute top-40 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full bg-[#8b5cf6]/5 blur-3xl shimmer-bg" style={{ animationDelay: '0.8s' }} />
        </div>

        {/* Screen content */}
        <div className="h-full overflow-y-auto relative z-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen + (editingTransaction?.id || '')}
              variants={screenVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation — hide on nospend screen */}
        {activeScreen !== 'nospend' && (
          <BottomNav
            activeScreen={activeScreen}
            onNavigate={(screen) => {
              if (screen !== 'add') setEditingTransaction(null);
              setActiveScreen(screen);
            }}
          />
        )}
      </div>
    </div>
  );
}
