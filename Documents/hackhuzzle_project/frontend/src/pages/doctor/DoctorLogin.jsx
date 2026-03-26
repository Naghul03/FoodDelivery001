import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Stethoscope, Hospital, MapPin, Hash } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function DoctorLogin() {
  const { loginDoctor } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', hospital_name: '', location: '', doctor_id: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.doctor_id || !form.name) return toast.error('Doctor ID and Name are required');
    setLoading(true);
    try {
      const res = await api.post('/auth/doctor/login', form);
      loginDoctor(res.data.doctor);
      toast.success(`Welcome, ${res.data.doctor.name}!`);
      navigate('/doctor/dashboard');
    } catch {
      toast.error('Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(56,189,248,0.06)' }} />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(129,140,248,0.06)' }} />

      <motion.div
        className="glass p-10 w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)' }}>
            <Activity size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Orbitron, monospace' }}>
            <span className="gradient-text">ClinervaAI</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Doctor Portal — Secure Login</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}>
              <Hash size={12} /> Doctor ID
            </label>
            <input className="input" placeholder="e.g. DOC001" value={form.doctor_id} onChange={e => setForm({ ...form, doctor_id: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}>
              <Stethoscope size={12} /> Full Name
            </label>
            <input className="input" placeholder="Dr. John Doe" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}>
              <Hospital size={12} /> Hospital Name
            </label>
            <input className="input" placeholder="Apollo Hospital" value={form.hospital_name} onChange={e => setForm({ ...form, hospital_name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}>
              <MapPin size={12} /> Location
            </label>
            <input className="input" placeholder="Chennai" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
          </div>
          <motion.button
            type="submit"
            className="btn-primary w-full mt-6"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? 'Logging in…' : '🔐 Login to Doctor Portal'}
          </motion.button>
        </form>

        <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-muted)' }}>
          Are you a patient?{' '}
          <Link to="/patient/login" className="text-sky-400 hover:underline">Patient Portal →</Link>
        </div>
      </motion.div>
    </div>
  );
}
