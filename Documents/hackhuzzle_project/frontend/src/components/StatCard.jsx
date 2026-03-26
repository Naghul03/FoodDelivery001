import { motion } from 'framer-motion';

export default function StatCard({ label, value, icon: Icon, color = '#38bdf8', glowColor, suffix = '' }) {
  return (
    <motion.div
      className="glass stat-card glass-hover rounded-2xl"
      style={{ '--card-glow': glowColor || `${color}18` }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs font-medium uppercase tracking-widest" style={{ color: 'var(--color-muted)' }}>{label}</div>
        {Icon && (
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
            <Icon size={18} style={{ color }} />
          </div>
        )}
      </div>
      <div className="text-3xl font-bold" style={{ color }}>
        {value}<span className="text-lg">{suffix}</span>
      </div>
    </motion.div>
  );
}
