import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Clock, Users } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function QueueManagement() {
  const { doctor } = useAuth();
  const [queue, setQueue] = useState([]);
  const [stats, setStats] = useState({ total: 0, waiting: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  const fetchQueue = async () => {
    try {
      const [qRes, sRes] = await Promise.all([
        api.get(`/queue?doctor_id=${doctor?.id || 1}`),
        api.get(`/queue/stats?doctor_id=${doctor?.id || 1}`)
      ]);
      setQueue(qRes.data);
      setStats(sRes.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQueue(); const t = setInterval(fetchQueue, 15000); return () => clearInterval(t); }, [doctor]);

  const markComplete = async (queueId) => {
    await api.put(`/queue/${queueId}/complete`).catch(() => {});
    toast.success('Marked as completed');
    fetchQueue();
  };

  const statusColor = { waiting: '#fbbf24', 'in-progress': '#38bdf8', completed: '#34d399' };

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">Queue Management</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Today — {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })} · Auto-refreshes every 15s</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: Users, color: '#38bdf8' },
            { label: 'Waiting', value: stats.waiting, icon: Clock, color: '#fbbf24' },
            { label: 'Completed', value: stats.completed, icon: CheckCircle, color: '#34d399' },
          ].map(s => (
            <div key={s.label} className="glass rounded-2xl p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}18` }}>
                <s.icon size={20} style={{ color: s.color }} />
              </div>
              <div>
                <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Queue list */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-semibold mb-5">Token Queue — FCFS</h2>
          {loading ? (
            <div className="py-10 text-center" style={{ color: 'var(--color-muted)' }}>Loading…</div>
          ) : queue.length === 0 ? (
            <div className="py-10 text-center" style={{ color: 'var(--color-muted)' }}>No patients in queue today</div>
          ) : (
            <div className="space-y-3">
              {queue.map((q, i) => (
                <motion.div key={q.id || i} className="flex items-center gap-4 p-4 rounded-xl"
                  style={{ background: q.status === 'completed' ? 'rgba(52,211,153,0.04)' : 'rgba(255,255,255,0.03)', border: `1px solid ${q.status === 'completed' ? 'rgba(52,211,153,0.15)' : 'var(--color-border)'}` }}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  {/* Token */}
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg flex-shrink-0"
                    style={{ background: `${statusColor[q.status] || '#fbbf24'}18`, color: statusColor[q.status] || '#fbbf24', fontFamily: 'Orbitron, monospace' }}>
                    {q.token_number}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{q.patient_name || `Patient #${q.patient_id}`}</div>
                    <div className="text-xs" style={{ color: 'var(--color-muted)' }}>Age: {q.age || '—'} · Token #{q.token_number}</div>
                  </div>
                  <span className={`badge ${q.status === 'completed' ? 'badge-low' : q.status === 'in-progress' ? 'badge-moderate' : 'badge-high'}`}>{q.status}</span>
                  {q.status !== 'completed' && (
                    <button onClick={() => markComplete(q.id)} className="btn-success py-1.5 px-3 text-xs flex items-center gap-1">
                      <CheckCircle size={13} /> Done
                    </button>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
