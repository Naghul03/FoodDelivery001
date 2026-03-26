import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, UserPlus, FileSearch, Users, ListOrdered,
  Activity, LogOut, Stethoscope,
  CalendarCheck, FileText, MessageSquare, Star, User
} from 'lucide-react';

const doctorLinks = [
  { to: '/doctor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/doctor/new-patient', icon: UserPlus, label: 'New Patient' },
  { to: '/doctor/records', icon: Users, label: 'Patient Records' },
  { to: '/doctor/analyze', icon: FileSearch, label: 'Analyze Report' },
  { to: '/doctor/queue', icon: ListOrdered, label: 'Queue Management' },
];

const patientLinks = [
  { to: '/patient/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/patient/book', icon: CalendarCheck, label: 'Book Appointment' },
  { to: '/patient/reports', icon: FileText, label: 'My Reports' },
  { to: '/patient/assistant', icon: MessageSquare, label: 'AI Assistant' },
  { to: '/patient/review', icon: Star, label: 'Doctor Review' },
];

export default function Sidebar({ type = 'doctor' }) {
  const { doctor, patient, logoutDoctor, logoutPatient } = useAuth();
  const navigate = useNavigate();
  const links = type === 'doctor' ? doctorLinks : patientLinks;
  const user = type === 'doctor' ? doctor : patient;

  const handleLogout = () => {
    if (type === 'doctor') { logoutDoctor(); navigate('/doctor/login'); }
    else { logoutPatient(); navigate('/patient/login'); }
  };

  return (
    <motion.div
      className="sidebar w-64 flex-shrink-0"
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Logo */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #38bdf8, #818cf8)' }}>
            <Activity size={20} className="text-white" />
          </div>
          <div>
            <div className="text-sm font-bold gradient-text" style={{ fontFamily: 'Orbitron, monospace' }}>ClinervaAI</div>
            <div className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {type === 'doctor' ? '👨‍⚕️ Doctor Portal' : '👤 Patient Portal'}
            </div>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 mx-3 mt-4 glass rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: 'linear-gradient(135deg, rgba(56,189,248,0.3), rgba(129,140,248,0.3))' }}>
            {type === 'doctor' ? <Stethoscope size={16} className="text-sky-400" /> : <User size={16} className="text-sky-400" />}
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-semibold truncate">{user?.name || 'User'}</div>
            <div className="text-xs truncate" style={{ color: 'var(--color-muted)' }}>
              {type === 'doctor' ? (user?.hospital_name || 'Hospital') : (user?.phone || '')}
            </div>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 p-3 mt-4 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'text-sky-400'
                : 'hover:bg-white/5'
            }`
          } style={({ isActive }) => isActive ? { background: 'linear-gradient(135deg, rgba(56,189,248,0.15), rgba(129,140,248,0.15))', color: '#38bdf8', border: '1px solid rgba(56,189,248,0.2)' } : { color: 'var(--color-muted)' }}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/5">
        <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 hover:bg-red-500/10" style={{ color: 'var(--color-danger)' }}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </motion.div>
  );
}
