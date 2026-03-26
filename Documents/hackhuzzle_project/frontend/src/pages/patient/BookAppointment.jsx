import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Search, MapPin, Hospital, Clock, Hash } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function BookAppointment() {
  const { patient } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [filter, setFilter] = useState({ hospital_name: '', location: '' });
  const [selected, setSelected] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/appointments/doctors').then(r => setDoctors(r.data)).catch(() => {});
  }, []);

  const filtered = doctors.filter(d =>
    d.hospital_name?.toLowerCase().includes(filter.hospital_name.toLowerCase()) &&
    d.location?.toLowerCase().includes(filter.location.toLowerCase())
  );

  const handleBook = async () => {
    if (!selected) return toast.error('Select a doctor first');
    setLoading(true);
    try {
      const res = await api.post('/appointments/book', {
        patient_id: patient?.id || 1,
        doctor_id: selected.id,
        hospital_name: selected.hospital_name,
        location: selected.location,
      });
      setToken(res.data);
      toast.success('Appointment booked!');
    } catch { toast.error('Booking failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="portal-layout">
      <Sidebar type="patient" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">Book Appointment</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>Find a doctor near you and get your queue token</p>
        </div>

        {/* Token shown after booking */}
        {token && (
          <motion.div className="token-card mb-6 max-w-sm" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: 'var(--color-muted)' }}>Your Token</div>
            <div className="token-number">{String(token.token_number).padStart(2, '0')}</div>
            <div className="mt-4 text-sm" style={{ color: 'var(--color-muted)' }}>
              <div>Patients ahead: <strong className="text-yellow-400">{token.patients_ahead}</strong></div>
              <div>Est. wait: <strong className="text-sky-400">~{token.estimated_wait_minutes} mins</strong></div>
            </div>
            <button className="btn-secondary mt-5 w-full" onClick={() => setToken(null)}>Book Another</button>
          </motion.div>
        )}

        {!token && (
          <>
            {/* Filters */}
            <div className="grid grid-cols-2 gap-4 mb-6 max-w-2xl">
              <div className="relative">
                <Hospital size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-400" />
                <input className="input pl-9" placeholder="Filter by hospital" value={filter.hospital_name} onChange={e => setFilter({ ...filter, hospital_name: e.target.value })} />
              </div>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-400" />
                <input className="input pl-9" placeholder="Filter by location" value={filter.location} onChange={e => setFilter({ ...filter, location: e.target.value })} />
              </div>
            </div>

            {/* Doctors list */}
            <div className="space-y-3 mb-6 max-w-2xl">
              {filtered.map((d, i) => (
                <motion.div key={d.id || i}
                  className={`glass glass-hover rounded-xl p-4 cursor-pointer transition-all`}
                  style={selected?.id === d.id ? { borderColor: 'rgba(56,189,248,0.5)', background: 'rgba(56,189,248,0.05)' } : {}}
                  onClick={() => setSelected(d)}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold" style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(129,140,248,0.2))', color: '#38bdf8' }}>
                      {d.name?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{d.name}</div>
                      <div className="text-xs" style={{ color: 'var(--color-muted)' }}>{d.specialization} · {d.hospital_name} · {d.location}</div>
                    </div>
                    {selected?.id === d.id && <div className="w-3 h-3 rounded-full bg-sky-400" />}
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button onClick={handleBook} disabled={loading || !selected} className="btn-primary flex items-center gap-2"
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <CalendarCheck size={16} /> {loading ? 'Booking…' : 'Confirm Appointment'}
            </motion.button>
          </>
        )}
      </main>
    </div>
  );
}
