import { useEffect } from 'react';
import { motion } from 'framer-motion';


export default function SplashScreen({ onFinished }: { onFinished: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFinished, 3200);
    return () => clearTimeout(t);
  }, [onFinished]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#0a0a0a] flex items-center justify-center overflow-hidden">
      {/* Cyber grid */}
      <div className="absolute inset-0 cyber-grid opacity-30" />

      {/* Pulsing glow */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div
        className="absolute w-[300px] h-[300px] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.1) 0%, transparent 70%)' }}
        animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />

      {/* Spinning ring */}
      <motion.div
        className="absolute w-[280px] h-[280px] rounded-full border border-[#10b981]/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#10b981]" style={{ boxShadow: '0 0 12px #10b981' }} />
      </motion.div>
      <motion.div
        className="absolute w-[220px] h-[220px] rounded-full border border-[#06b6d4]/10"
        animate={{ rotate: -360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#06b6d4]" style={{ boxShadow: '0 0 10px #06b6d4' }} />
      </motion.div>

      <div className="relative z-10 text-center">
        {/* 3D Icon — multi-layer with holographic shimmer */}
        <motion.div
          initial={{ scale: 0, rotateY: 180, rotateX: -30 }}
          animate={{ scale: 1, rotateY: 0, rotateX: 0 }}
          transition={{ duration: 1, type: 'spring', stiffness: 160, damping: 14 }}
          className="mx-auto mb-10 relative"
          style={{ width: 110, height: 110 }}
        >
          {/* Outer glow ring */}
          <div className="absolute inset-0 rounded-3xl" style={{ boxShadow: '0 0 80px rgba(16,185,129,0.5), 0 0 120px rgba(6,182,212,0.2)' }} />
          {/* Side / depth layers */}
          <div className="absolute inset-0 rounded-3xl" style={{ background: '#053d30', transform: 'translateY(14px) translateX(4px)', filter: 'blur(1px)', borderRadius: 24 }} />
          <div className="absolute inset-0 rounded-3xl" style={{ background: '#064e3b', transform: 'translateY(10px) translateX(3px)', borderRadius: 24 }} />
          <div className="absolute inset-0 rounded-3xl" style={{ background: '#065f46', transform: 'translateY(6px) translateX(2px)', borderRadius: 24 }} />
          {/* Main face */}
          <div className="absolute inset-0 rounded-3xl flex items-center justify-center overflow-hidden"
            style={{ background: 'linear-gradient(145deg,#12d49a,#10b981,#059669)', borderRadius: 24, border: '1px solid rgba(255,255,255,0.15)' }}>
            {/* Inner shine */}
            <div className="absolute top-0 left-0 right-0 h-1/2 rounded-t-3xl opacity-30" style={{ background: 'linear-gradient(180deg,rgba(255,255,255,0.5),transparent)' }} />
            {/* Scan shimmer */}
            <motion.div className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              animate={{ x: ['-150%', '250%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
            />
            {/* Symbol */}
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
              className="text-5xl font-black text-white relative z-10 select-none"
              style={{ filter: 'drop-shadow(0 0 14px rgba(255,255,255,0.6))', lineHeight: 1 }}
            >
              ₭
            </motion.span>
          </div>
          {/* Corner dots */}
          <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#06b6d4]" style={{ boxShadow: '0 0 14px #06b6d4, 0 0 28px rgba(6,182,212,0.5)' }} />
          <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-full bg-[#8b5cf6]" style={{ boxShadow: '0 0 12px #8b5cf6, 0 0 22px rgba(139,92,246,0.5)' }} />
          <div className="absolute top-1/2 -right-2 w-2 h-2 rounded-full bg-[#10b981]" style={{ boxShadow: '0 0 8px #10b981' }} />
        </motion.div>

        {/* Title — ultra 3D layered text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          className="relative select-none"
          style={{ perspective: 600 }}
        >
          {/* Hard drop-shadow depth layers (darkest → lightest) */}
          {['#021a12', '#032a1c', '#053d30', '#065f46'].map((color, i) => (
            <h1 key={i}
              className="text-7xl font-black tracking-tight absolute inset-0 pointer-events-none"
              style={{ color, transform: `translate(${4 - i}px, ${4 - i}px)` }}
              aria-hidden="true"
            >KashNeo</h1>
          ))}
          {/* Main gradient text */}
          <h1
            className="text-7xl font-black tracking-tight relative"
            style={{
              background: 'linear-gradient(135deg, #34d399 0%, #10b981 25%, #06b6d4 60%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 20px rgba(16,185,129,0.25))',
            }}
          >
            KashNeo
          </h1>
        </motion.div>

        {/* Glowing line */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mx-auto mt-4 h-0.5 w-44 rounded-full"
          style={{
            background: 'linear-gradient(90deg, transparent, #10b981, #06b6d4, #8b5cf6, transparent)',
            boxShadow: '0 0 20px rgba(16,185,129,0.4)',
          }}
        />

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-4 text-[11px] tracking-[0.4em] text-[#555] uppercase font-semibold"
        >
          Next-Gen Finance Tracker
        </motion.p>

        {/* Loading dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-10 flex justify-center gap-2"
        >
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-[#10b981]"
              animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
              style={{ boxShadow: '0 0 8px rgba(16,185,129,0.5)' }}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
