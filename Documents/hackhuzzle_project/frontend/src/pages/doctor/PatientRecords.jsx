import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, User, ChevronRight } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function PatientRecords() {
  const { doctor } = useAuth();
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/patients?doctor_id=${doctor?.id || 1}`).then(r => setPatients(r.data)).catch(() => {});
  }, [doctor]);

  const filtered = patients.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.phone?.includes(search)
  );

  return (
    <div className="portal-layout">
      <Sidebar type="doctor" />
      <main className="main-content">
        <div className="mb-8">
          <h1 className="text-2xl font-bold gradient-text">Patient Records</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{patients.length} patients registered</p>
        </div>

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-sky-400" />
          <input className="input pl-10" placeholder="Search by name or phone…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="space-y-3 max-w-2xl">
          {filtered.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center" style={{ color: 'var(--color-muted)' }}>
              <User size={40} className="mx-auto mb-3 opacity-30" />
              <p>No patients found</p>
            </div>
          ) : filtered.map((p, i) => (
            <motion.div key={p.id} className="glass glass-hover rounded-xl p-4 flex items-center gap-4 cursor-pointer"
              onClick={() => navigate(`/doctor/patient/${p.id}`)}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-base flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.2), rgba(129,140,248,0.2))', color: '#38bdf8' }}>
                {p.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs mt-0.5 flex gap-3" style={{ color: 'var(--color-muted)' }}>
                  <span>Age: {p.age}</span>
                  {p.gender && <span>· {p.gender}</span>}
                  {p.blood_group && <span>· {p.blood_group}</span>}
                  {p.phone && <span>· {p.phone}</span>}
                </div>
              </div>
              <ChevronRight size={16} style={{ color: 'var(--color-muted)' }} />
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
