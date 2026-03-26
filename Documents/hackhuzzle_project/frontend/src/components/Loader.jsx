import { motion } from 'framer-motion';

export default function Loader({ message = 'Analyzing report...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-16">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-2 border-sky-500/20 flex items-center justify-center">
          <motion.div
            className="w-14 h-14 rounded-full border-2 border-transparent border-t-sky-400 border-r-purple-400"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
        </div>
        <motion.div
          className="absolute inset-0 rounded-full pulse-ring border border-sky-400/30"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
      <div className="text-center">
        <div className="text-sky-400 font-semibold text-sm mb-2">{message}</div>
        <div className="flex gap-1 justify-center">
          <div className="w-2 h-2 rounded-full bg-sky-400 dot-1" />
          <div className="w-2 h-2 rounded-full bg-purple-400 dot-2" />
          <div className="w-2 h-2 rounded-full bg-emerald-400 dot-3" />
        </div>
      </div>
    </div>
  );
}
