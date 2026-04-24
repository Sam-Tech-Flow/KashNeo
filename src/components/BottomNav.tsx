import { motion } from 'framer-motion';
import { Home, PlusCircle, List, BarChart3, Settings } from 'lucide-react';
import type { Screen } from '../types';

interface BottomNavProps {
  activeScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const navItems: { screen: Screen; icon: typeof Home; label: string }[] = [
  { screen: 'home', icon: Home, label: 'Home' },
  { screen: 'add', icon: PlusCircle, label: 'Add' },
  { screen: 'history', icon: List, label: 'History' },
  { screen: 'reports', icon: BarChart3, label: 'Reports' },
  { screen: 'settings', icon: Settings, label: 'Settings' },
];

export default function BottomNav({ activeScreen, onNavigate }: BottomNavProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center">
      <div className="w-full max-w-[480px]">
        <div className="glass-card mx-3 mb-3 rounded-2xl px-2 py-2">
          <div className="flex items-center justify-around">
            {navItems.map(({ screen, icon: Icon, label }) => {
              const isActive = activeScreen === screen;
              return (
                <motion.button
                  key={screen}
                  onClick={() => onNavigate(screen)}
                  className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute inset-0 rounded-xl bg-[#10b981]/10 border border-[#10b981]/20"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon
                    size={22}
                    className={`relative z-10 transition-colors ${
                      isActive ? 'text-[#10b981]' : 'text-[#666666]'
                    }`}
                  />
                  <span
                    className={`relative z-10 text-[10px] font-medium transition-colors ${
                      isActive ? 'text-[#10b981]' : 'text-[#666666]'
                    }`}
                  >
                    {label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
