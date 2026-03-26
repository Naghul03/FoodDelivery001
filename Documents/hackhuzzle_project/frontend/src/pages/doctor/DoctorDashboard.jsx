import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, ListOrdered, FileCheck, Activity } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function DoctorDashboard() {
  const { doctor } = useAuth();
  const [stats, setStats] = useState({ total_patients: 0, today_queue: 0, pending_reports: 0, analyzed_reports: 0 });
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    api.get(`/patients/stats?doctor_id=${doctor?.id || 1}`).then(r => setStats(r.data)).catch(() => {});
    api.get(`/queue?doctor_id=${doctor?.id || 1}`).then(r => setQueue(r.data.slice(0, 5))).catch(() => {});
  }, [doctor]);

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
          <div className="mb-8">
            <h1 className="text-2xl font-bold gradient-text">Good Morning, {doctor?.name} 👋</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{doctor?.hospital_name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            <StatCard label="Total Patients" value={stats.total_patients} icon={Users} color="#38bdf8" />
            <StatCard label="Today's Queue" value={stats.today_queue} icon={ListOrdered} color="#818cf8" />
            <StatCard label="Pending Reports" value={stats.pending_reports} icon={Activity} color="#fbbf24" />
            <StatCard label="Analyzed" value={stats.analyzed_reports} icon={FileCheck} color="#34d399" />
          </div>

          {/* Today's Queue preview */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold text-base">Today's Queue</h2>
              <a href="/doctor/queue" className="text-xs text-sky-400 hover:underline">View all →</a>
            </div>
            {queue.length === 0 ? (
              <div className="text-center py-8 text-sm" style={{ color: 'var(--color-muted)' }}>No patients in queue today</div>
            ) : (
              <div className="space-y-3">
                {queue.map((q, i) => (
                  <motion.div key={q.id || i} className="flex items-center gap-4 p-3 rounded-xl glass-hover" style={{ background: 'rgba(255,255,255,0.03)' }}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm" style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(129,140,248,0.2))', color: '#38bdf8' }}>
                      #{q.token_number}
                    </div>
                    <div className="flex-1">
                      <div className="font-medium text-sm">{q.patient_name}</div>
                      <div className="text-xs" style={{ color: 'var(--color-muted)' }}>Age: {q.age}</div>
                    </div>
                    <span className={`badge ${q.status === 'completed' ? 'badge-low' : q.status === 'in-progress' ? 'badge-moderate' : 'badge-high'}`}>{q.status}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
