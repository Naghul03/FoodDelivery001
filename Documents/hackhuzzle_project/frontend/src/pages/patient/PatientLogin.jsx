import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Phone, User, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function PatientLogin() {
  const { loginPatient } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ phone: '', name: '', location: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.phone || !form.name) return toast.error('Phone and Name are required');
    setLoading(true);
    try {
      const res = await api.post('/auth/patient/login', form);
      loginPatient(res.data.patient);
      toast.success(`Welcome, ${res.data.patient.name}!`);
      navigate('/patient/dashboard');
    } catch { toast.error('Login failed. Try again.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(52,211,153,0.06)' }} />
      <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(56,189,248,0.06)' }} />

      <motion.div className="glass p-10 w-full max-w-md" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #34d399, #38bdf8)' }}>
            <Activity size={30} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold" style={{ fontFamily: 'Orbitron, monospace' }}>
            <span className="gradient-text-green">ClinervaAI</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Patient Portal — Access your health data</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}><Phone size={12} /> Phone Number</label>
            <input className="input" placeholder="10-digit mobile number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}><User size={12} /> Full Name</label>
            <input className="input" placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 flex items-center gap-2" style={{ color: 'var(--color-muted)' }}><MapPin size={12} /> Location</label>
            <input className="input" placeholder="City / Town" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
          </div>
          <motion.button type="submit" className="btn-success w-full mt-6" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? 'Logging in…' : '🔓 Access Patient Portal'}
          </motion.button>
        </form>

        <div className="mt-6 text-center text-sm" style={{ color: 'var(--color-muted)' }}>
          Are you a doctor?{' '}<Link to="/doctor/login" className="text-sky-400 hover:underline">Doctor Portal →</Link>
        </div>
      </motion.div>
    </div>
  );
}
