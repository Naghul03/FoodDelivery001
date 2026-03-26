import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, FileText, MessageSquare, Star, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const quickLinks = [
  { to: '/patient/book', icon: CalendarCheck, label: 'Book Appointment', color: '#38bdf8', desc: 'Find doctors & get token' },
  { to: '/patient/reports', icon: FileText, label: 'My Reports', color: '#818cf8', desc: 'Upload & understand reports' },
  { to: '/patient/assistant', icon: MessageSquare, label: 'AI Assistant', color: '#34d399', desc: 'Chat with health AI' },
  { to: '/patient/review', icon: Star, label: 'Doctor Review', color: '#fbbf24', desc: 'View approved prescriptions' },
];

export default function PatientHome() {
  const { patient } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    if (patient?.id) {
      api.get(`/appointments/patient/${patient.id}`).then(r => setAppointments(r.data.slice(0, 3))).catch(() => {});
    }
  }, [patient]);

  return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold gradient-text-green">Welcome, {patient?.name} 👋</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            {quickLinks.map(({ to, icon: Icon, label, color, desc }, i) => (
              <motion.div key={to} className="glass glass-hover rounded-2xl p-6 cursor-pointer"
                onClick={() => navigate(to)}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: `${color}18` }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <div className="font-semibold text-sm">{label}</div>
                <div className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>{desc}</div>
              </motion.div>
            ))}
          </div>

          {/* Recent Appointments */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-semibold">Recent Appointments</h2>
              <button onClick={() => navigate('/patient/book')} className="text-xs text-sky-400 hover:underline">Book new →</button>
            </div>
            {appointments.length === 0 ? (
              <div className="text-center py-8" style={{ color: 'var(--color-muted)' }}>
                <CalendarCheck size={36} className="mx-auto mb-3 opacity-30" />
                <p className="text-sm">No appointments yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((a, i) => (
                  <div key={a.id || i} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold" style={{ background: 'rgba(56,189,248,0.15)', color: '#38bdf8', fontFamily: 'Orbitron, monospace', fontSize: '1rem' }}>
                      {a.token_number}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{a.doctor_name || 'Doctor'}</div>
                      <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{a.hospital_name} · {a.appointment_date}</div>
                    </div>
                    <span className={`badge ${a.status === 'completed' ? 'badge-low' : 'badge-moderate'}`}>{a.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
