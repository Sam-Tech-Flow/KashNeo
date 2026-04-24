import { useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Fingerprint } from 'lucide-react';

export default function LockScreen({ correctPin, onUnlock }: { correctPin: string; onUnlock: () => void }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      if (next === correctPin) {
        setTimeout(onUnlock, 300);
      } else {
        setError(true);
        setTimeout(() => { setPin(''); setError(false); }, 800);
      }
    }
  };

  const keys = ['1','2','3','4','5','6','7','8','9','','0','del'] as const;

  return (
    <div className="fixed inset-0 z-[90] bg-[#0a0a0a] flex flex-col items-center justify-center">
      <div className="absolute inset-0 cyber-grid opacity-20" />

      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-30 blur-3xl" style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.3), transparent)' }} />

      <div className="relative z-10 flex flex-col items-center w-full max-w-[320px] px-4">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="mb-6 w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(145deg, #10b981, #059669)',
            boxShadow: '0 0 40px rgba(16,185,129,0.4), 0 6px 0 #064e3b, 0 10px 0 #053d30, inset 0 2px 0 rgba(255,255,255,0.3)',
          }}
        >
          <Fingerprint size={36} className="text-white" style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.4))' }} />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-2xl font-black text-white mb-1 tracking-tight"
        >
          Unlock KashNeo
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-xs text-[#666] mb-8"
        >
          Enter your 4-digit PIN
        </motion.p>

        {/* PIN dots */}
        <motion.div
          animate={error ? { x: [-12, 12, -12, 12, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="flex gap-5 mb-10"
        >
          {[0, 1, 2, 3].map(i => (
            <motion.div
              key={i}
              className="w-4 h-4 rounded-full transition-all"
              animate={pin.length > i ? { scale: [1, 1.4, 1] } : { scale: 1 }}
              transition={{ duration: 0.15 }}
              style={{
                background: pin.length > i
                  ? error ? '#ef4444' : '#10b981'
                  : 'transparent',
                border: pin.length > i
                  ? 'none'
                  : '2px solid rgba(255,255,255,0.15)',
                boxShadow: pin.length > i
                  ? error ? '0 0 14px rgba(239,68,68,0.6)' : '0 0 14px rgba(16,185,129,0.6)'
                  : 'none',
              }}
            />
          ))}
        </motion.div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[#ef4444] text-xs mb-4 -mt-6 font-medium"
          >
            Incorrect PIN. Try again.
          </motion.p>
        )}

        {/* Number pad */}
        <div className="grid grid-cols-3 gap-3">
          {keys.map((key, idx) => (
            key === '' ? <div key={idx} /> :
            key === 'del' ? (
              <motion.button
                key="del"
                whileTap={{ scale: 0.85 }}
                onClick={() => { setPin(p => p.slice(0, -1)); setError(false); }}
                className="w-[72px] h-[72px] rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center active:bg-white/10 transition-colors"
              >
                <Delete size={22} className="text-[#888]" />
              </motion.button>
            ) : (
              <motion.button
                key={key}
                whileTap={{ scale: 0.85 }}
                whileHover={{ scale: 1.05 }}
                onClick={() => handleDigit(key)}
                className="w-[72px] h-[72px] rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
                style={{
                  background: 'linear-gradient(145deg, #161618, #0e0e10)',
                  boxShadow: '0 4px 0 #080808, 0 6px 14px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {key}
              </motion.button>
            )
          ))}
        </div>
      </div>
    </div>
  );
}
