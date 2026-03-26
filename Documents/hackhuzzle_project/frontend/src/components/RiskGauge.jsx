export default function RiskGauge({ score = 0, confidence = 0, severity = 'Low' }) {
  const pct = Math.min((score / 10) * 100, 100);
  const severityColor = {
    Low: '#34d399', Moderate: '#fbbf24', High: '#f87171', Critical: '#ef4444',
  }[severity] || '#34d399';

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div>
          <div className="text-2xl font-bold" style={{ color: severityColor }}>{score.toFixed(1)}<span className="text-sm text-gray-400">/10</span></div>
          <div className="text-xs" style={{ color: 'var(--color-muted)' }}>Risk Score</div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-sky-400">{confidence}%</div>
          <div className="text-xs" style={{ color: 'var(--color-muted)' }}>Confidence</div>
        </div>
      </div>
      <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
        <div className="risk-bar absolute inset-0" />
        <div
          className="absolute top-0 h-full rounded-full transition-all duration-700"
          style={{ left: `${pct}%`, width: '3px', background: 'white', boxShadow: '0 0 8px white' }}
        />
      </div>
      <div className="flex justify-between text-xs" style={{ color: 'var(--color-muted)' }}>
        <span>0</span><span>Safe</span><span>Moderate</span><span>High</span><span>10</span>
      </div>
    </div>
  );
}
