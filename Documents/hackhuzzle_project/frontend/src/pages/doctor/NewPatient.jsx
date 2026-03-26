import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, User, Calendar, FileText, CheckCircle } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function NewPatient() {
  const { doctor } = useAuth();
  const [form, setForm] = useState({ name: '', age: '', gender: 'Male', blood_group: '', location: '', medical_history: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.age) return toast.error('Name and age are required');
    setLoading(true);
    try {
      const res = await api.post('/patients', { ...form, assigned_doctor_id: doctor?.id || 1 });
      const patient = res.data.patient;
      if (file) {
        const fd = new FormData();
        fd.append('report', file);
        fd.append('patient_id', patient.id);
        fd.append('doctor_id', doctor?.id || 1);
        await api.post('/reports/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setCreated(patient);
      toast.success('Patient registered successfully!');
    } catch (err) {
      toast.error('Failed to register patient');
    } finally { setLoading(false); }
  };

  if (created) return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content flex items-center justify-center">
        <motion.div className="glass p-10 text-center max-w-md" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <CheckCircle size={56} className="mx-auto mb-4 text-emerald-400" />
          <h2 className="text-xl font-bold mb-2 gradient-text-green">Patient Registered!</h2>
          <p className="text-sm mb-1" style={{ color: 'var(--color-muted)' }}>{created.name} has been added to your records.</p>
          <div className="flex gap-3 mt-6 justify-center">
            <button className="btn-primary" onClick={() => setCreated(null)}>Add Another</button>
            <a href="/doctor/records" className="btn-secondary">View Records</a>
          </div>
        </motion.div>
      </main>
    </div>
  );

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">New Patient Registration</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Add a new patient and optionally upload their report</p>
        </div>
        <motion.form onSubmit={handleSubmit} className="glass rounded-2xl p-8 max-w-2xl space-y-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Patient Name *</label>
              <input className="input" placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Age *</label>
              <input className="input" type="number" placeholder="35" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Gender</label>
              <select className="input" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Blood Group</label>
              <select className="input" value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })}>
                <option value="">Select</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Location</label>
              <input className="input" placeholder="City / Town" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: 'var(--color-muted)' }}>Medical History</label>
              <textarea className="input" rows={3} placeholder="Any known conditions, medications, allergies…" value={form.medical_history} onChange={e => setForm({ ...form, medical_history: e.target.value })} />
            </div>
          </div>

          {/* File upload */}
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider mb-2 block flex items-center gap-2" style={{ color: 'var(--color-muted)' }}>
              <Upload size={12} /> Upload Report (Optional)
            </label>
            <label className="flex flex-col items-center justify-center p-8 rounded-xl cursor-pointer transition-all duration-200 hover:border-sky-400/50"
              style={{ border: '2px dashed rgba(99,179,237,0.2)', background: 'rgba(56,189,248,0.03)' }}>
              <Upload size={28} className="mb-2 text-sky-400" />
              <span className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>{file ? file.name : 'Drop PDF or image here, or click to browse'}</span>
              <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp" onChange={e => setFile(e.target.files[0])} />
            </label>
          </div>

          <motion.button type="submit" className="btn-primary w-full" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {loading ? '⏳ Registering…' : '✅ Register Patient'}
          </motion.button>
        </motion.form>
      </main>
    </div>
  );
}
