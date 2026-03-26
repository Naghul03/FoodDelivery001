import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, FileText, Pill, CheckCircle } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import RiskGauge from '../../components/RiskGauge';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function DoctorReview() {
  const { patient } = useAuth();
  const [data, setData] = useState({ reports: [], prescriptions: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (patient?.id) {
      api.get(`/reports/review/${patient.id}`).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
    }
  }, [patient]);

  if (loading) return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content flex items-center justify-center">
        <div className="text-sky-400 animate-pulse">Loading doctor review…</div>
      </main>
    </div>
  );

  const hasData = data.reports?.length > 0 || data.prescriptions?.length > 0;

  return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">Doctor Review</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Approved reports and prescriptions from your doctor</p>
        </div>

        {!hasData ? (
          <div className="glass rounded-2xl p-16 text-center max-w-md" style={{ color: 'var(--color-muted)' }}>
            <Star size={48} className="mx-auto mb-4 opacity-20" />
            <p className="font-medium">No Approved Data Yet</p>
            <p className="text-sm mt-2">Your doctor hasn't approved any reports yet. Check back after your appointment.</p>
          </div>
        ) : (
          <div className="space-y-6 max-w-2xl">
            {/* Approved Reports */}
            {data.reports?.map((r, i) => (
              <motion.div key={r.id || i} className="glass rounded-2xl p-6"
                style={{ border: '1px solid rgba(52,211,153,0.2)' }}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle size={18} className="text-emerald-400" />
                  <h2 className="font-semibold text-emerald-400">Approved Report</h2>
                  <span className="badge badge-low">✓ Approved</span>
                </div>

                {r.risk_score && (
                  <div className="mb-4">
                    <RiskGauge score={Number(r.risk_score)} confidence={Number(r.confidence)} severity={r.severity} />
                  </div>
                )}

                {r.patient_summary && (
                  <div className="p-4 rounded-xl text-sm leading-relaxed" style={{ background: 'rgba(56,189,248,0.05)', border: '1px solid rgba(56,189,248,0.1)' }}>
                    <div className="text-xs font-semibold text-sky-400 mb-2">Doctor's Explanation for You</div>
                    <p>{r.patient_summary}</p>
                  </div>
                )}
              </motion.div>
            ))}

            {/* Prescriptions */}
            {data.prescriptions?.map((p, i) => (
              <motion.div key={p.id || i} className="glass rounded-2xl p-6"
                style={{ border: '1px solid rgba(129,140,248,0.2)' }}
                initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                <div className="flex items-center gap-2 mb-4">
                  <Pill size={18} className="text-purple-400" />
                  <h2 className="font-semibold text-purple-400">Prescription</h2>
                </div>
                <div className="space-y-3">
                  {p.content && (
                    <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(129,140,248,0.05)' }}>
                      <div className="text-xs font-semibold text-purple-400 mb-1">Medications</div>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{p.content}</p>
                    </div>
                  )}
                  {p.instructions && (
                    <div className="p-3 rounded-xl text-sm" style={{ background: 'rgba(251,191,36,0.05)', border: '1px solid rgba(251,191,36,0.1)' }}>
                      <div className="text-xs font-semibold text-yellow-400 mb-1">Instructions</div>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{p.instructions}</p>
                    </div>
                  )}
                  <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    Prescribed on: {new Date(p.created_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
